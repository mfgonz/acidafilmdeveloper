import { useEffect, useRef } from 'react';
import type { DevStep } from '../data/types';
import { useDevelopmentTimer } from '../hooks/useDevelopmentTimer';
import { beepAgitateStart, beepAgitateStop, beepComplete, beepStepStart, beepWarning, primeAudio } from '../lib/audio';
import { formatTime } from '../lib/time';
import { AgitationBanner } from './AgitationBanner';
import { StepList } from './StepList';
import { FillWashPanel } from './FillWashPanel';

interface Props {
  steps: DevStep[];
  recipeName: string;
  onExit: () => void;
}

export function ActiveTimer({ steps, recipeName, onExit }: Props) {
  const timer = useDevelopmentTimer(steps, {
    onStepStart: () => beepStepStart(),
    onAgitatePhase: (phase) => {
      if (phase === 'agitate') beepAgitateStart();
      else if (phase === 'still') beepAgitateStop();
    },
    onWarning: () => beepWarning(),
    onComplete: () => beepComplete(),
  });

  const startedRef = useRef(false);
  useEffect(() => {
    if (!startedRef.current) {
      startedRef.current = true;
      primeAudio();
      timer.start();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const { status, currentStep, stepIndex, remaining, agitationPhase, secondsUntilPhaseChange, fillWashRound } = timer;

  if (status === 'done') {
    return (
      <div className="timer-view timer-view--done">
        <h2 className="timer-view__done-title">Development complete</h2>
        <p className="timer-view__done-sub">{recipeName}</p>
        <button type="button" className="btn btn--primary btn--big" onClick={onExit}>
          Start Another Roll
        </button>
      </div>
    );
  }

  if (!currentStep) return null;

  return (
    <div className="timer-view">
      <div className="timer-view__header">
        <span className="timer-view__recipe">{recipeName}</span>
        <button type="button" className="link-back" onClick={onExit}>
          Cancel
        </button>
      </div>

      <div className="timer-view__main">
        <span className="timer-view__step-tag" style={{ background: `var(${currentStep.colorVar})` }}>
          {currentStep.label}
        </span>

        {currentStep.agitation.kind === 'fill-wash' ? (
          <FillWashPanel
            rounds={currentStep.agitation.rounds}
            currentRound={fillWashRound}
            onRoundDone={timer.advanceFillWashRound}
          />
        ) : (
          <>
            <div className="timer-view__clock" aria-live="off">
              {formatTime(remaining)}
            </div>
            <AgitationBanner
              agitation={currentStep.agitation}
              phase={agitationPhase}
              secondsUntilNext={secondsUntilPhaseChange}
            />
          </>
        )}

        {currentStep.note && <p className="timer-view__note">{currentStep.note}</p>}

        <div className="timer-view__controls">
          {currentStep.agitation.kind !== 'fill-wash' &&
            (status === 'running' ? (
              <button type="button" className="btn btn--secondary" onClick={timer.pause}>
                Pause
              </button>
            ) : (
              <button type="button" className="btn btn--secondary" onClick={timer.resume}>
                Resume
              </button>
            ))}
          <button type="button" className="btn btn--ghost" onClick={timer.skipToNextStep}>
            Skip Step
          </button>
        </div>
      </div>

      <StepList steps={timer.steps} currentIndex={stepIndex} status={status} />
    </div>
  );
}
