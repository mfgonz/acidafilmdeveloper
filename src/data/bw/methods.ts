import type { AgitationScheme, DevStep } from '../types';
import type { AgitationId, Method } from './types';

/*
 * The full process each maker's times assume, worded as in their sheets:
 * Kodak F-4017 / F-4016 / F-4043 · Ilford technical information sheets · Fujifilm NEOPAN 100 ACROS II (2020)
 * · FOMA developing information (2021) · Rollei RPX data sheets (2021, 2025) · ADOX CHS 100 II (2024).
 */

const cycle = (initialSeconds: number, agitateSeconds: number, cycleSeconds: number): AgitationScheme => ({
  kind: 'cycle',
  initialSeconds,
  agitateSeconds,
  cycleSeconds,
});

export const AGITATIONS: Record<AgitationId, { scheme: AgitationScheme; text: string }> = {
  kodak: {
    scheme: cycle(5, 5, 30),
    text: 'Pour in, cap, and tap the tank firmly to free air bubbles. Agitate 5–7 inversions in the first 5 seconds, then 5–7 inversions in 5 seconds every 30 seconds.',
  },
  ilford: {
    scheme: cycle(10, 10, 60),
    text: 'Pour in and tap the tank to free air bubbles. Invert 4 times in the first 10 seconds, then 4 times in the first 10 seconds of every minute, tapping the tank after each. Start pouring out at the 10-second beep.',
  },
  fuji: {
    scheme: cycle(60, 5, 60),
    text: 'Agitate continuously for the first minute, then for 5 seconds every minute.',
  },
  foma: {
    scheme: cycle(30, 10, 60),
    text: 'Agitate (invert the tank) continuously for the first 30 seconds, then for 10 seconds at the start of every following minute.',
  },
  rollei: {
    scheme: cycle(30, 5, 30),
    text: 'Agitate continuously for the first 30 seconds, then tilt the tank once every 30 seconds.',
  },
  rollei400: {
    scheme: cycle(60, 5, 30),
    text: 'Agitate continuously for the first 60 seconds, then for 5 seconds every 30 seconds. (This is the agitation printed with the RPX 400 time table; the sheet’s sidebar also mentions 30 s continuous, then one tilt every 30 s.)',
  },
  adox: {
    scheme: cycle(60, 5, 30),
    text: 'ADOX "Agfa tilt": agitate continuously for the first minute, then tilt once every half minute.',
  },
};

export const METHOD_LABEL: Record<Method, string> = {
  kodak: 'Kodak method',
  ilford: 'Ilford method',
  fuji: 'Fujifilm method',
  foma: 'Foma method',
  rollei: 'Rollei method',
  adox: 'ADOX method',
};

/** Fixing time range per Kodak film sheet (KODAK Rapid Fixer). */
export interface KodakFix {
  minMinutes: number;
  maxMinutes: number;
}

const cont: AgitationScheme = { kind: 'continuous' };
const none: AgitationScheme = { kind: 'none' };

interface Opts {
  editableDev?: boolean;
  devNote?: string;
  kodakFix?: KodakFix;
  agitation?: AgitationId;
  idPrefix: string;
}

const DEFAULT_AGITATION: Record<Method, AgitationId> = {
  kodak: 'kodak',
  ilford: 'ilford',
  fuji: 'fuji',
  foma: 'foma',
  rollei: 'rollei',
  adox: 'adox',
};

export function processSteps(method: Method, devSeconds: number, opts: Opts): DevStep[] {
  const id = (s: string) => `${opts.idPrefix}-${s}`;
  const ag = AGITATIONS[opts.agitation ?? DEFAULT_AGITATION[method]];
  const developer: DevStep = {
    id: id('dev'),
    label: 'Developer',
    seconds: devSeconds,
    editable: opts.editableDev,
    agitation: ag.scheme,
    colorVar: '--limon',
    note: opts.devNote ?? ag.text,
  };
  const step = (key: string, label: string, seconds: number, agitation: AgitationScheme, colorVar: string, note: string, editable = false): DevStep => ({
    id: id(key),
    label,
    seconds,
    agitation,
    colorVar,
    note,
    editable,
  });

  switch (method) {
    case 'kodak': {
      const fix = opts.kodakFix ?? { minMinutes: 2, maxMinutes: 4 };
      return [
        developer,
        step('stop', 'Stop bath', 30, cont, '--rosa', 'KODAK Indicator Stop Bath (or running water). Agitate the whole time.'),
        step('fix', 'Fixer', fix.maxMinutes * 60, AGITATIONS.kodak.scheme, '--agua',
          `KODAK Rapid Fixer: ${fix.minMinutes}–${fix.maxMinutes} min with frequent agitation. Set to the full ${fix.maxMinutes} min; KODAK Fixer or KODAFIX needs 5–10 min.`, true),
        step('wash', 'Wash', 20 * 60, none, '--hueso',
          'Running water, 20–30 min. Using KODAK Hypo Clearing Agent instead? Rinse 30 s, HCA 1–2 min, then wash 5 min.', true),
        step('rinse', 'Final rinse', 30, none, '--arena', 'KODAK PHOTO-FLO solution, 30 s. Then dry in a dust-free place.'),
      ];
    }
    case 'ilford':
      return [
        developer,
        step('stop', 'Stop bath', 10, cont, '--rosa', 'ILFORD ILFOSTOP 1+19 (or a water rinse), at least 10 s.'),
        step('fix', 'Fixer', 5 * 60, AGITATIONS.ilford.scheme, '--agua',
          'ILFORD RAPID FIXER 1+4: 2–5 min, same agitation as the developer. Set to the full 5 min.', true),
        {
          id: id('wash'),
          label: 'Wash (fill & invert)',
          seconds: 0,
          agitation: { kind: 'fill-wash', rounds: [{ fills: 1, inversions: 5 }, { fills: 1, inversions: 10 }, { fills: 1, inversions: 20 }] },
          colorVar: '--hueso',
          note: 'Fill with water within 5°C of the process temperature, invert, drain. Or wash 5–10 min in running water.',
        },
        step('rinse', 'Final rinse', 30, none, '--arena', 'ILFORD ILFOTOL wetting agent, 5 mL per litre (1+200). Remove the excess and hang to dry.'),
      ];
    case 'fuji':
      return [
        developer,
        step('stop', 'Stop bath', 30, cont, '--rosa', '1.5% acetic acid stop bath, 20–30 s, agitating. 15–25°C.'),
        step('fix', 'Fixer', 5 * 60, { kind: 'cycle', initialSeconds: 30, agitateSeconds: 0, cycleSeconds: 60 }, '--agua',
          'Agitate continuously for the first 30 s. Fujifilm: fix for twice the time the film takes to clear (Fujifix Super-L: 5–10 min). Set this to your fixer.', true),
        step('wash', 'Wash', 20 * 60, none, '--hueso',
          'Running water, 20–30 min at 15–25°C. With Fuji QW: pre-wash 30 s, QW 1 min, then wash 5 min.', true),
        step('rinse', 'Final rinse', 30, none, '--arena', 'Wetting agent 1:200 (Fuji Driwel), 30 s. Then hang to dry.'),
      ];
    case 'foma':
      return [
        developer,
        step('stop', 'Stop bath', 30, cont, '--rosa', 'Running water at least 30 s, or FOMACITRO 1+19 / 2% acetic acid at least 10 s.'),
        step('fix', 'Fixer', 3 * 60, AGITATIONS.foma.scheme, '--agua',
          'FOMAFIX 1+5: 3 min at 18–25°C (FOMAFIX P: 10 min). Any fixer: twice the time the film takes to clear.', true),
        step('wash', 'Wash', 15 * 60, none, '--hueso',
          'Running water: 15 min if the water is above 15°C, 30 min if colder.', true),
        step('rinse', 'Final rinse', 60, none, '--arena', 'FOTONAL wetting agent, 5 mL per litre, 1 min. Then hang to dry.'),
      ];
    case 'rollei':
      return [
        developer,
        step('stop', 'Stop bath', 60, cont, '--rosa', 'Rollei RCS Citrin Stop 1+19, about 60 s, at processing temperature.'),
        step('fix', 'Fixer', 8 * 60, AGITATIONS.rollei.scheme, '--agua',
          'Rollei RXA Fix Acid 1+7: 3–8 min at processing temperature. Set to the full 8 min.', true),
        step('wash', 'Wash', 10 * 60, none, '--hueso', 'Change the water 8–10 times over 6–10 min, at processing temperature.', true),
        step('rinse', 'Final rinse', 30, none, '--arena', 'Demineralized water with wetting agent 1+100. Then hang to dry.'),
      ];
    case 'adox':
      return [
        developer,
        step('stop', 'Stop bath', 30, cont, '--rosa', "ADOX's sheet gives developing times only: use your stop bath as its instructions say."),
        step('fix', 'Fixer', 5 * 60, AGITATIONS.adox.scheme, '--agua', "ADOX's sheet gives developing times only: set this to your fixer's time.", true),
        step('wash', 'Wash', 10 * 60, none, '--hueso', 'Wash as your fixer instructions say.', true),
        step('rinse', 'Final rinse', 30, none, '--arena', 'Optional wetting agent, then hang to dry.'),
      ];
  }
}

/** Back-compat for the two "set your own time" recipes. */
export const AGITATION_TEXT: Record<'kodak' | 'ilford', string> = {
  kodak: AGITATIONS.kodak.text,
  ilford: AGITATIONS.ilford.text,
};
