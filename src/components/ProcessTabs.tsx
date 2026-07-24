import type { ProcessType } from '../data/types';

interface Props {
  value: ProcessType;
  onChange: (value: ProcessType) => void;
}

export function ProcessTabs({ value, onChange }: Props) {
  return (
    <div className="process-tabs" role="tablist" aria-label="Film process">
      <button
        type="button"
        role="tab"
        aria-selected={value === 'C41'}
        className={`process-tab ${value === 'C41' ? 'is-active' : ''}`}
        onClick={() => onChange('C41')}
      >
        C-41 Color
      </button>
      <button
        type="button"
        role="tab"
        aria-selected={value === 'BW'}
        className={`process-tab ${value === 'BW' ? 'is-active' : ''}`}
        onClick={() => onChange('BW')}
      >
        Black &amp; White
      </button>
    </div>
  );
}
