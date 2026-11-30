import type { DevStep } from '../data/types';

interface Props {
  steps: DevStep[];
  currentIndex: number;
  status: string;
}

/** The process as an ácida Índice: numbered notes in each step's palette color, hairline rows. */
export function StepList({ steps, currentIndex, status }: Props) {
  return (
    <ol className="step-list">
      {steps.map((step, i) => {
        const stateClass =
          status === 'done' || i < currentIndex ? 'is-done' : i === currentIndex ? 'is-current' : 'is-upcoming';
        return (
          <li key={step.id} className={`step-list__item ${stateClass}`} aria-current={stateClass === 'is-current' ? 'step' : undefined}>
            <span className="step-num" style={{ background: `var(${step.colorVar})` }}>
              {String(i + 1).padStart(2, '0')}
            </span>
            <span className="step-list__label">{step.label}</span>
            {stateClass === 'is-done' && (
              <span className="step-list__check" aria-label="done">
                ✓
              </span>
            )}
          </li>
        );
      })}
    </ol>
  );
}
