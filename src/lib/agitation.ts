import type { AgitationScheme } from '../data/types';

export type AgitationPhase = 'agitate' | 'still' | 'none';

export function phaseAt(agitation: AgitationScheme, elapsedSeconds: number): AgitationPhase {
  switch (agitation.kind) {
    case 'continuous':
      return 'agitate';
    case 'none':
      return 'none';
    case 'fill-wash':
      return 'none';
    case 'cycle': {
      const { initialSeconds, cycleSeconds, agitateSeconds } = agitation;
      if (elapsedSeconds < initialSeconds) return 'agitate';
      const t = elapsedSeconds - initialSeconds;
      const posInCycle = cycleSeconds > 0 ? t % cycleSeconds : 0;
      return posInCycle < agitateSeconds ? 'agitate' : 'still';
    }
    default:
      return 'none';
  }
}

/** Seconds from `elapsedSeconds` until the agitation phase next flips. Capped at `cap`. */
export function secondsUntilNextPhase(agitation: AgitationScheme, elapsedSeconds: number, cap: number): number {
  if (agitation.kind === 'continuous' || agitation.kind === 'none' || agitation.kind === 'fill-wash') {
    return cap;
  }
  const current = phaseAt(agitation, elapsedSeconds);
  for (let delta = 1; delta <= cap; delta += 1) {
    if (phaseAt(agitation, elapsedSeconds + delta) !== current) {
      return delta;
    }
  }
  return cap;
}
