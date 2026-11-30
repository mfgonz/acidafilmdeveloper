import type { AgitationPhase } from '../lib/agitation';
import type { AgitationScheme } from '../data/types';

interface Props {
  agitation: AgitationScheme;
  phase: AgitationPhase;
  secondsUntilNext: number;
}

/** The agitation state as a full palette field: naranja = agitate, agua = still, azul = no agitation. */
export function AgitationBanner({ agitation, phase, secondsUntilNext }: Props) {
  if (agitation.kind === 'none') {
    return (
      <div className="agitation-banner agitation-banner--idle" role="status">
        <span className="agitation-banner__label">Let it sit</span>
        <span className="agitation-banner__sub">No agitation</span>
      </div>
    );
  }

  if (agitation.kind === 'continuous') {
    return (
      <div className="agitation-banner agitation-banner--agitate" role="status">
        <span className="agitation-banner__label">
          <span className="rec-dot" aria-hidden="true" />
          Agitate
        </span>
        <span className="agitation-banner__sub">Continuously</span>
      </div>
    );
  }

  const isAgitate = phase === 'agitate';

  return (
    <div className={`agitation-banner ${isAgitate ? 'agitation-banner--agitate' : 'agitation-banner--still'}`} role="status">
      <span className="agitation-banner__label">
        {isAgitate && <span className="rec-dot" aria-hidden="true" />}
        {isAgitate ? 'Agitate now' : 'Let it sit'}
      </span>
      <span className="agitation-banner__sub">
        {isAgitate ? 'Stop' : 'Next agitation'} in {secondsUntilNext}s
      </span>
    </div>
  );
}
