import { useState } from 'react';
import type { DevStep, Recipe } from '../data/types';
import { formatTime } from '../lib/time';
import { BrandBadge } from './BrandBadge';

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

  return (
    <div className="pre-start">
      <button type="button" className="link-back" onClick={onBack}>
        ← Choose a different recipe
      </button>

      <h2 className="pre-start__title">
        <BrandBadge brand={recipe.brand} size="md" />
        {recipe.name}
      </h2>
      <p className="pre-start__meta">
        {recipe.tempF}°F / {recipe.tempC}°C · {recipe.source}
      </p>
      {recipe.filmNotes && <p className="pre-start__film-notes">{recipe.filmNotes}</p>}

      <ol className="pre-start__steps">
        {steps.map((step) => (
          <li key={step.id} className="pre-start__step">
            <span className="pre-start__swatch" style={{ background: `var(${step.colorVar})` }} />
            <div className="pre-start__step-body">
              <div className="pre-start__step-row">
                <strong>{step.label}</strong>
                {step.editable ? (
                  <label className="pre-start__time-edit">
                    <input
                      type="number"
                      min={1}
                      value={Math.floor(step.seconds / 60)}
                      onChange={(e) => {
                        const min = Number(e.target.value) || 0;
                        updateSeconds(step.id, min * 60 + (step.seconds % 60));
                      }}
                    />
                    min
                    <input
                      type="number"
                      min={0}
                      max={59}
                      value={step.seconds % 60}
                      onChange={(e) => {
                        const sec = Number(e.target.value) || 0;
                        updateSeconds(step.id, Math.floor(step.seconds / 60) * 60 + sec);
                      }}
                    />
                    sec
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

      <button type="button" className="btn btn--primary btn--big" onClick={() => onStart(steps)}>
        Start Development
      </button>
    </div>
  );
}
