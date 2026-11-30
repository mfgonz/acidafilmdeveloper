import { useState } from 'react';
import type { DevStep, Recipe } from '../data/types';
import { formatTime } from '../lib/time';
import { BrandMark } from './BrandMark';
import { primeAudio } from '../lib/audio';

interface Props {
  recipe: Recipe;
  onBack: () => void;
  onStart: (steps: DevStep[]) => void;
}

export function PreStartPanel({ recipe, onBack, onStart }: Props) {
  const [steps, setSteps] = useState<DevStep[]>(() => recipe.steps.map((s) => ({ ...s })));

  function updateSeconds(id: string, seconds: number) {
    setSteps((prev) => prev.map((s) => (s.id === id ? { ...s, seconds: Math.max(1, seconds) } : s)));
  }

  const totalSeconds = steps.reduce((sum, s) => sum + s.seconds, 0);
  const dev = steps.find((s) => /develop/i.test(s.label));
  // Short source for the tile: the part before the details (full text stays in the tooltip).
  const sourceShort = recipe.source.split(/ — |: |; /)[0];

  return (
    <div className="pre-start">
      <button type="button" className="link-back" onClick={onBack}>
        ← Back to recipes
      </button>

      <div className="pre-start__layout">
        <header className="pre-start__head">
          <div className="pre-start__brand">
            <BrandMark brand={recipe.brand} size="lg" withName />
          </div>
          <h2 className="pre-start__title">{recipe.name}</h2>
        </header>

        <aside className="pre-start__facts" aria-label="Recipe facts">
          {dev && (
            <div className="fact fact--dev">
              <span className="fact__label ac-label">Developer</span>
              <span className="fact__value">{formatTime(dev.seconds)}</span>
            </div>
          )}
          <div className="fact">
            <span className="fact__label ac-label">Temp</span>
            <span className="fact__value">{recipe.tempF}°F</span>
            <span className="fact__sub ac-label">{recipe.tempC}°C</span>
          </div>
          <div className="fact">
            <span className="fact__label ac-label">Total</span>
            <span className="fact__value">{formatTime(totalSeconds)}</span>
          </div>
          <div className="fact">
            <span className="fact__label ac-label">Steps</span>
            <span className="fact__value">{steps.length}</span>
          </div>
          <div className="fact fact--wide" title={recipe.source}>
            <span className="fact__label ac-label">Source</span>
            <span className="fact__text">{sourceShort}</span>
          </div>
        </aside>

        <div className="pre-start__body">
      <ol className="pre-start__steps">
        {steps.map((step, i) => (
          <li key={step.id} className="pre-start__step">
            <span className="step-num" style={{ background: `var(${step.colorVar})` }}>
              {String(i + 1).padStart(2, '0')}
            </span>
            <div className="pre-start__step-body">
              <div className="pre-start__step-row">
                <span className="pre-start__step-label">{step.label}</span>
                {step.editable ? (
                  <label className="pre-start__time-edit ac-label">
                    <input
                      type="number"
                      min={1}
                      aria-label={`${step.label} minutes`}
                      value={Math.floor(step.seconds / 60)}
                      onChange={(e) => {
                        const min = Number(e.target.value) || 0;
                        updateSeconds(step.id, min * 60 + (step.seconds % 60));
                      }}
                    />
                    m
                    <input
                      type="number"
                      min={0}
                      max={59}
                      aria-label={`${step.label} seconds`}
                      value={step.seconds % 60}
                      onChange={(e) => {
                        const sec = Number(e.target.value) || 0;
                        updateSeconds(step.id, Math.floor(step.seconds / 60) * 60 + sec);
                      }}
                    />
                    s
                  </label>
                ) : step.agitation.kind === 'fill-wash' ? (
                  <span className="pre-start__time">{step.agitation.rounds.length} rounds</span>
                ) : (
                  <span className="pre-start__time">{formatTime(step.seconds)}</span>
                )}
              </div>
              {step.note && <p className="pre-start__note">{step.note}</p>}
            </div>
          </li>
        ))}
      </ol>

      <button
        type="button"
        className="btn btn--primary btn--big"
        onClick={() => {
          // Unlock sound inside the tap itself — phones only allow it during a user gesture.
          primeAudio();
          onStart(steps);
        }}
      >
        Start development
      </button>
        </div>
      </div>
    </div>
  );
}
