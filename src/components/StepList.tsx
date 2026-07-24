import type { DevStep } from '../data/types';

interface Props {
  steps: DevStep[];
  currentIndex: number;
  status: string;
}

export function StepList({ steps, currentIndex, status }: Props) {
  return (
    <ol className="step-list">
      {steps.map((step, i) => {
        const stateClass =
          status === 'done' || i < currentIndex ? 'is-done' : i === currentIndex ? 'is-current' : 'is-upcoming';
        return (
          <li key={step.id} className={`step-list__item ${stateClass}`}>
            <span className="step-list__swatch" style={{ background: `var(${step.colorVar})` }} />
            <span className="step-list__label">{step.label}</span>
            {stateClass === 'is-done' && <span className="step-list__check">✓</span>}
          </li>
        );
      })}
    </ol>
  );
}
