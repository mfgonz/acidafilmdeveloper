import { useEffect, useRef, type CSSProperties } from 'react';
import artUrl from '../assets/brand/ilustracion-abanico.png';
import type { DevStep } from '../data/types';
import { useDevelopmentTimer } from '../hooks/useDevelopmentTimer';
import { beepAgitateStart, beepAgitateStop, beepComplete, beepStepStart, beepWarning, buzz, primeAudio } from '../lib/audio';
import { useWakeLock } from '../lib/wakeLock';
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
    onStepStart: () => {
      beepStepStart();
      buzz([200, 100, 200]);
    },
    onAgitatePhase: (phase) => {
      if (phase === 'agitate') {
        beepAgitateStart();
        buzz(160);
      } else if (phase === 'still') {
        beepAgitateStop();
        buzz([70, 70, 70]);
      }
    },
    onWarning: () => {
      beepWarning();
      buzz([60, 60, 60, 60, 60]);
    },
    onComplete: () => {
      beepComplete();
      buzz([300, 120, 300, 120, 500]);
    },
  });

  // Keep the phone awake for the whole run: hands are in chemistry, not on the screen.
  const wake = useWakeLock(timer.status === 'running' || timer.status === 'paused');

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
        <span className="timer-view__done-art" style={{ '--art-src': `url("${artUrl}")` } as CSSProperties} aria-hidden="true" />
        <p className="ac-label timer-view__done-sub">[ {recipeName} ]</p>
        <h2 className="timer-view__done-title">Development complete</h2>
        <button type="button" className="btn btn--primary btn--big" onClick={onExit}>
          Start another roll
        </button>
      </div>
    );
  }

  if (!currentStep) return null;

  return (
    <div className="timer-view">
      <div className="timer-view__header ac-label">
        <span className="timer-view__recipe">[ {recipeName} ]</span>
        <span className={`timer-view__wake timer-view__wake--${wake}`}>
          {wake === 'on' ? 'Screen stays on' : wake === 'idle' ? '' : 'Set auto-lock to never'}
        </span>
        <button type="button" className="link-back" onClick={onExit}>
          Cancel
        </button>
      </div>

      <div className="timer-view__main">
        <div className="timer-view__step">
          <span className="step-num" style={{ background: `var(${currentStep.colorVar})` }}>
            {String(stepIndex + 1).padStart(2, '0')}
          </span>
          <h2 className="timer-view__step-name">{currentStep.label}</h2>
        </div>

        {currentStep.agitation.kind === 'fill-wash' ? (
          <FillWashPanel
            rounds={currentStep.agitation.rounds}
            currentRound={fillWashRound}
            onRoundDone={timer.advanceFillWashRound}
          />
        ) : (
          <>
            <div className="viewfinder">
              <span className="viewfinder__label ac-label">{status === 'paused' ? 'Paused' : 'Remaining'}</span>
              <span className="viewfinder__crosshair" aria-hidden="true" />
              <div className="timer-view__clock" aria-live="off">
                {formatTime(remaining)}
              </div>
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
