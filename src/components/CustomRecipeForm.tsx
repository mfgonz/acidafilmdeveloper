import { useState } from 'react';
import type { AgitationScheme, DevStep, ProcessType, Recipe } from '../data/types';

interface Props {
  process: ProcessType;
  onCancel: () => void;
  onSave: (recipe: Recipe) => void;
}

const SWATCHES = ['--color-peach', '--color-lime', '--color-sky', '--color-lavender', '--color-peach-pale', '--color-rust'];

type DraftStep = {
  id: string;
  label: string;
  minutes: number;
  seconds: number;
  agitationKind: 'continuous' | 'none' | 'cycle';
  initialSeconds: number;
  agitateSeconds: number;
  cycleSeconds: number;
};

let draftId = 0;
function newDraftStep(): DraftStep {
  draftId += 1;
  return {
    id: `draft-${draftId}`,
    label: '',
    minutes: 3,
    seconds: 0,
    agitationKind: 'cycle',
    initialSeconds: 30,
    agitateSeconds: 5,
    cycleSeconds: 30,
  };
}

export function CustomRecipeForm({ process, onCancel, onSave }: Props) {
  const [name, setName] = useState('');
  const [tempUnit, setTempUnit] = useState<'F' | 'C'>('F');
  const [tempValue, setTempValue] = useState(process === 'C41' ? 102 : 68);
  const [source, setSource] = useState('');
  const [steps, setSteps] = useState<DraftStep[]>([newDraftStep()]);

  function handleUnitChange(nextUnit: 'F' | 'C') {
    if (nextUnit === tempUnit) return;
    const converted = tempUnit === 'F' ? ((tempValue - 32) * 5) / 9 : (tempValue * 9) / 5 + 32;
    setTempValue(Math.round(converted * 10) / 10);
    setTempUnit(nextUnit);
  }

  function updateStep(id: string, patch: Partial<DraftStep>) {
    setSteps((prev) => prev.map((s) => (s.id === id ? { ...s, ...patch } : s)));
  }

  function addStep() {
    setSteps((prev) => [...prev, newDraftStep()]);
  }

  function removeStep(id: string) {
    setSteps((prev) => prev.filter((s) => s.id !== id));
  }

  function handleSave() {
    if (!name.trim() || steps.length === 0) return;

    const devSteps: DevStep[] = steps.map((s, i) => {
      let agitation: AgitationScheme;
      if (s.agitationKind === 'continuous') agitation = { kind: 'continuous' };
      else if (s.agitationKind === 'none') agitation = { kind: 'none' };
      else agitation = { kind: 'cycle', initialSeconds: s.initialSeconds, agitateSeconds: s.agitateSeconds, cycleSeconds: s.cycleSeconds };

      return {
        id: `custom-step-${Date.now()}-${i}`,
        label: s.label.trim() || `Step ${i + 1}`,
        seconds: Math.max(1, s.minutes * 60 + s.seconds),
        agitation,
        colorVar: SWATCHES[i % SWATCHES.length],
      };
    });

    const tempF = tempUnit === 'F' ? tempValue : (tempValue * 9) / 5 + 32;
    const tempC = tempUnit === 'C' ? tempValue : ((tempValue - 32) * 5) / 9;

    const recipe: Recipe = {
      id: `custom-${Date.now()}`,
      process,
      brand: 'Custom',
      name: name.trim(),
      tempF: Math.round(tempF * 10) / 10,
      tempC: Math.round(tempC * 10) / 10,
      source: source.trim() || 'Custom recipe',
      steps: devSteps,
      custom: true,
    };

    onSave(recipe);
  }

  return (
    <div className="custom-form">
      <button type="button" className="link-back" onClick={onCancel}>
        ← Cancel
      </button>
      <h2 className="pre-start__title">New Custom Recipe</h2>

      <label className="field">
        <span>Recipe name</span>
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Rodinal 1+50 @ Tri-X 400" />
      </label>

      <label className="field">
        <span>Temperature</span>
        <div className="temp-input">
          <input
            type="number"
            step="0.1"
            value={tempValue}
            onChange={(e) => setTempValue(Number(e.target.value) || 0)}
          />
          <div className="temp-unit-toggle">
            <button
              type="button"
              className={tempUnit === 'F' ? 'is-active' : ''}
              onClick={() => handleUnitChange('F')}
            >
              °F
            </button>
            <button
              type="button"
              className={tempUnit === 'C' ? 'is-active' : ''}
              onClick={() => handleUnitChange('C')}
            >
              °C
            </button>
          </div>
        </div>
      </label>

      <label className="field">
        <span>Source / notes (optional)</span>
        <input value={source} onChange={(e) => setSource(e.target.value)} placeholder="Where these times came from" />
      </label>

      <div className="custom-form__steps">
        {steps.map((s, i) => (
          <div key={s.id} className="custom-form__step">
            <div className="custom-form__step-header">
              <strong>Step {i + 1}</strong>
              {steps.length > 1 && (
                <button type="button" className="link-back" onClick={() => removeStep(s.id)}>
                  Remove
                </button>
              )}
            </div>

            <label className="field">
              <span>Label</span>
              <input value={s.label} onChange={(e) => updateStep(s.id, { label: e.target.value })} placeholder="Developer, Stop, Fix..." />
            </label>

            <div className="field-row">
              <label className="field">
                <span>Minutes</span>
                <input type="number" min={0} value={s.minutes} onChange={(e) => updateStep(s.id, { minutes: Number(e.target.value) || 0 })} />
              </label>
              <label className="field">
                <span>Seconds</span>
                <input type="number" min={0} max={59} value={s.seconds} onChange={(e) => updateStep(s.id, { seconds: Number(e.target.value) || 0 })} />
              </label>
            </div>

            <label className="field">
              <span>Agitation</span>
              <select value={s.agitationKind} onChange={(e) => updateStep(s.id, { agitationKind: e.target.value as DraftStep['agitationKind'] })}>
                <option value="cycle">Cycle (initial, then repeating)</option>
                <option value="continuous">Continuous</option>
                <option value="none">None (e.g. wash)</option>
              </select>
            </label>

            {s.agitationKind === 'cycle' && (
              <div className="field-row">
                <label className="field">
                  <span>Initial (s)</span>
                  <input type="number" min={0} value={s.initialSeconds} onChange={(e) => updateStep(s.id, { initialSeconds: Number(e.target.value) || 0 })} />
                </label>
                <label className="field">
                  <span>Agitate (s)</span>
                  <input type="number" min={0} value={s.agitateSeconds} onChange={(e) => updateStep(s.id, { agitateSeconds: Number(e.target.value) || 0 })} />
                </label>
                <label className="field">
                  <span>Every (s)</span>
                  <input type="number" min={1} value={s.cycleSeconds} onChange={(e) => updateStep(s.id, { cycleSeconds: Number(e.target.value) || 0 })} />
                </label>
              </div>
            )}
          </div>
        ))}
      </div>

      <button type="button" className="btn btn--ghost" onClick={addStep}>
        + Add Step
      </button>

      <button type="button" className="btn btn--primary btn--big" onClick={handleSave} disabled={!name.trim()}>
        Save Recipe
      </button>
    </div>
  );
}
