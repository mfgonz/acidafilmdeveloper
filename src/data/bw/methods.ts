import type { AgitationScheme, DevStep } from '../types';
import type { Method } from './types';

/*
 * The full process each maker's times assume, from their sheets:
 * Kodak F-4017 / F-4016 / F-4043 ("Small-tank processing" + "Final steps") and
 * Ilford's technical information ("Manual processing: spiral tanks" + "Stop, fix, wash and rinse").
 */

/** Kodak small tank: 5–7 inversions in 5 s, repeated every 30 s. */
export const KODAK_AGITATION: AgitationScheme = { kind: 'cycle', initialSeconds: 5, agitateSeconds: 5, cycleSeconds: 30 };
/** Ilford spiral tank: 4 inversions in the first 10 s, then in the first 10 s of every minute. */
export const ILFORD_AGITATION: AgitationScheme = { kind: 'cycle', initialSeconds: 10, agitateSeconds: 10, cycleSeconds: 60 };

export const AGITATION_TEXT: Record<Method, string> = {
  kodak:
    'Pour in, cap, and tap the tank firmly to free air bubbles. Agitate 5–7 inversions in the first 5 seconds, then 5–7 inversions in 5 seconds every 30 seconds.',
  ilford:
    'Pour in and tap the tank to free air bubbles. Invert 4 times in the first 10 seconds, then 4 times in the first 10 seconds of every minute, tapping the tank after each. Start pouring out at the 10-second beep.',
};

/** Fixing time range per Kodak film sheet (KODAK Rapid Fixer). */
export interface KodakFix {
  minMinutes: number;
  maxMinutes: number;
}

const cont: AgitationScheme = { kind: 'continuous' };
const none: AgitationScheme = { kind: 'none' };

export function processSteps(
  method: Method,
  devSeconds: number,
  opts: { editableDev?: boolean; devNote?: string; kodakFix?: KodakFix; idPrefix: string },
): DevStep[] {
  const id = (s: string) => `${opts.idPrefix}-${s}`;
  const developer: DevStep = {
    id: id('dev'),
    label: 'Developer',
    seconds: devSeconds,
    editable: opts.editableDev,
    agitation: method === 'kodak' ? KODAK_AGITATION : ILFORD_AGITATION,
    colorVar: '--limon',
    note: opts.devNote ?? AGITATION_TEXT[method],
  };

  if (method === 'kodak') {
    const fix = opts.kodakFix ?? { minMinutes: 2, maxMinutes: 4 };
    return [
      developer,
      {
        id: id('stop'),
        label: 'Stop bath',
        seconds: 30,
        agitation: cont,
        colorVar: '--rosa',
        note: 'KODAK Indicator Stop Bath (or running water). Agitate the whole time.',
      },
      {
        id: id('fix'),
        label: 'Fixer',
        seconds: fix.maxMinutes * 60,
        editable: true,
        agitation: KODAK_AGITATION,
        colorVar: '--agua',
        note: `KODAK Rapid Fixer: ${fix.minMinutes}–${fix.maxMinutes} min with frequent agitation. Set to the full ${fix.maxMinutes} min; KODAK Fixer or KODAFIX needs 5–10 min.`,
      },
      {
        id: id('wash'),
        label: 'Wash',
        seconds: 20 * 60,
        editable: true,
        agitation: none,
        colorVar: '--hueso',
        note: 'Running water, 20–30 min. Using KODAK Hypo Clearing Agent instead? Rinse 30 s, HCA 1–2 min, then wash 5 min.',
      },
      {
        id: id('rinse'),
        label: 'Final rinse',
        seconds: 30,
        agitation: none,
        colorVar: '--arena',
        note: 'KODAK PHOTO-FLO solution, 30 s. Then dry in a dust-free place.',
      },
    ];
  }

  return [
    developer,
    {
      id: id('stop'),
      label: 'Stop bath',
      seconds: 10,
      agitation: cont,
      colorVar: '--rosa',
      note: 'ILFORD ILFOSTOP 1+19 (or a water rinse), at least 10 s.',
    },
    {
      id: id('fix'),
      label: 'Fixer',
      seconds: 5 * 60,
      editable: true,
      agitation: ILFORD_AGITATION,
      colorVar: '--agua',
      note: 'ILFORD RAPID FIXER 1+4: 2–5 min, same agitation as the developer. Set to the full 5 min.',
    },
    {
      id: id('wash'),
      label: 'Wash (fill & invert)',
      seconds: 0,
      agitation: {
        kind: 'fill-wash',
        rounds: [
          { fills: 1, inversions: 5 },
          { fills: 1, inversions: 10 },
          { fills: 1, inversions: 20 },
        ],
      },
      colorVar: '--hueso',
      note: 'Fill with water within 5°C of the process temperature, invert, drain. Or wash 5–10 min in running water.',
    },
    {
      id: id('rinse'),
      label: 'Final rinse',
      seconds: 30,
      agitation: none,
      colorVar: '--arena',
      note: 'ILFORD ILFOTOL wetting agent, 5 mL per litre (1+200). Remove the excess and hang to dry.',
    },
  ];
}
