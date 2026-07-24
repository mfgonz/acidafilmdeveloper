import type { AgitationPhase } from '../lib/agitation';
import type { AgitationScheme } from '../data/types';

interface Props {
  agitation: AgitationScheme;
  phase: AgitationPhase;
  secondsUntilNext: number;
}

export function AgitationBanner({ agitation, phase, secondsUntilNext }: Props) {
  if (agitation.kind === 'none') {
    return (
      <div className="agitation-banner agitation-banner--idle">
        <span className="agitation-banner__label">No agitation — let it sit</span>
      </div>
    );
  }

  if (agitation.kind === 'continuous') {
    return (
      <div className="agitation-banner agitation-banner--agitate is-pulsing">
        <span className="agitation-banner__label">Agitate continuously</span>
      </div>
    );
  }

  const isAgitate = phase === 'agitate';

  return (
    <div className={`agitation-banner ${isAgitate ? 'agitation-banner--agitate is-pulsing' : 'agitation-banner--still'}`}>
      <span className="agitation-banner__label">{isAgitate ? 'Agitate now' : 'Let it sit'}</span>
      <span className="agitation-banner__sub">
        {isAgitate ? 'Stop' : 'Next agitation'} in {secondsUntilNext}s
      </span>
    </div>
  );
}
