import { useCallback, useEffect, useRef, useState } from 'react';
import type { DevStep } from '../data/types';
import { phaseAt, secondsUntilNextPhase, type AgitationPhase } from '../lib/agitation';

export type TimerStatus = 'idle' | 'running' | 'paused' | 'done';

export interface TimerCallbacks {
  onStepStart?: (step: DevStep, index: number) => void;
  onAgitatePhase?: (phase: AgitationPhase) => void;
  onWarning?: () => void;
  onComplete?: () => void;
}

const WARNING_SECONDS = 10;

export function useDevelopmentTimer(initialSteps: DevStep[], callbacks: TimerCallbacks = {}) {
  const [steps, setSteps] = useState<DevStep[]>(initialSteps);
  const [status, setStatus] = useState<TimerStatus>('idle');
  const [stepIndex, setStepIndex] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const [fillWashRound, setFillWashRound] = useState(0);

  const startTimestampRef = useRef<number | null>(null);
  const lastPhaseRef = useRef<AgitationPhase>('none');
  const warnedRef = useRef(false);
  const callbacksRef = useRef(callbacks);
  callbacksRef.current = callbacks;

  const currentStep = steps[stepIndex] as DevStep | undefined;

  const goToStep = useCallback((index: number) => {
    setStepIndex(index);
    setElapsed(0);
    setFillWashRound(0);
    warnedRef.current = false;
    startTimestampRef.current = Date.now();
    const next = steps[index];
    // Seed with the step's actual starting phase so the phase-change effect
    // doesn't fire a redundant beep on top of the step-start chime.
    lastPhaseRef.current = next ? phaseAt(next.agitation, 0) : 'none';
    if (next) callbacksRef.current.onStepStart?.(next, index);
  }, [steps]);

  const completeCurrentStep = useCallback(() => {
    const nextIndex = stepIndex + 1;
    if (nextIndex >= steps.length) {
      setStatus('done');
      callbacksRef.current.onComplete?.();
      return;
    }
    goToStep(nextIndex);
  }, [stepIndex, steps.length, goToStep]);

  const start = useCallback(() => {
    if (steps.length === 0) return;
    startTimestampRef.current = Date.now();
    setStepIndex(0);
    setElapsed(0);
    setFillWashRound(0);
    warnedRef.current = false;
    setStatus('running');
    const first = steps[0];
    // Seed with the step's actual starting phase so the phase-change effect
    // doesn't fire a redundant beep on top of the step-start chime.
    lastPhaseRef.current = first ? phaseAt(first.agitation, 0) : 'none';
    if (first) callbacksRef.current.onStepStart?.(first, 0);
  }, [steps]);

  const pause = useCallback(() => {
    setStatus((s) => (s === 'running' ? 'paused' : s));
  }, []);

  const resume = useCallback(() => {
    setStatus((s) => {
      if (s !== 'paused') return s;
      startTimestampRef.current = Date.now() - elapsed * 1000;
      return 'running';
    });
  }, [elapsed]);

  const reset = useCallback(() => {
    setStatus('idle');
    setStepIndex(0);
    setElapsed(0);
    setFillWashRound(0);
    startTimestampRef.current = null;
    warnedRef.current = false;
    lastPhaseRef.current = 'none';
  }, []);

  const skipToNextStep = useCallback(() => {
    if (status === 'idle' || status === 'done') return;
    completeCurrentStep();
  }, [status, completeCurrentStep]);

  const advanceFillWashRound = useCallback(() => {
    if (!currentStep || currentStep.agitation.kind !== 'fill-wash') return;
    const total = currentStep.agitation.rounds.length;
    const next = fillWashRound + 1;
    if (next >= total) {
      completeCurrentStep();
    } else {
      setFillWashRound(next);
    }
  }, [currentStep, fillWashRound, completeCurrentStep]);

  const setStepSeconds = useCallback((stepId: string, seconds: number) => {
    setSteps((prev) => prev.map((s) => (s.id === stepId ? { ...s, seconds } : s)));
  }, []);

  // Ticking loop, runs only while a timed (non fill-wash) step is active and running.
  useEffect(() => {
    if (status !== 'running' || !currentStep || currentStep.agitation.kind === 'fill-wash') {
      return;
    }
    const id = window.setInterval(() => {
      const startedAt = startTimestampRef.current ?? Date.now();
      const nowElapsed = Math.floor((Date.now() - startedAt) / 1000);
      setElapsed(nowElapsed);
    }, 250);
    return () => window.clearInterval(id);
  }, [status, currentStep]);

  // React to elapsed changes: fire audio callbacks, warnings, and step completion.
  useEffect(() => {
    if (status !== 'running' || !currentStep || currentStep.agitation.kind === 'fill-wash') return;

    const duration = currentStep.seconds;
    const remaining = duration - elapsed;

    const phase = phaseAt(currentStep.agitation, elapsed);
    if (phase !== lastPhaseRef.current) {
      lastPhaseRef.current = phase;
      callbacksRef.current.onAgitatePhase?.(phase);
    }

    if (!warnedRef.current && duration > 15 && remaining <= WARNING_SECONDS && remaining > 0) {
      warnedRef.current = true;
      callbacksRef.current.onWarning?.();
    }

    if (elapsed >= duration) {
      completeCurrentStep();
    }
  }, [elapsed, status, currentStep, completeCurrentStep]);

  const agitationPhase: AgitationPhase = currentStep
    ? currentStep.agitation.kind === 'fill-wash'
      ? 'none'
      : phaseAt(currentStep.agitation, elapsed)
    : 'none';

  const secondsUntilPhaseChange = currentStep
    ? secondsUntilNextPhase(currentStep.agitation, elapsed, Math.max(1, currentStep.seconds - elapsed))
    : 0;

  return {
    steps,
    status,
    stepIndex,
    currentStep,
    elapsed,
    remaining: currentStep ? Math.max(0, currentStep.seconds - elapsed) : 0,
    fillWashRound,
    agitationPhase,
    secondsUntilPhaseChange,
    start,
    pause,
    resume,
    reset,
    skipToNextStep,
    advanceFillWashRound,
    setStepSeconds,
  };
}
