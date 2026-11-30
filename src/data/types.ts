import type { BwGuide } from './bw/build';

export type ProcessType = 'C41' | 'BW';

/** How agitation is carried out through a step. */
export type AgitationScheme =
  | {
      kind: 'continuous';
    }
  | {
      kind: 'none';
    }
  | {
      /** Continuous agitation for `initialSeconds`, then `agitateSeconds` of agitation
       * at the start of every `cycleSeconds` on the step clock (0:30, 1:00… or 1:00, 2:00…),
       * the way Kodak and Ilford word it. A cycle that would start inside or right at the end
       * of the initial agitation is skipped. */
      kind: 'cycle';
      initialSeconds: number;
      cycleSeconds: number;
      agitateSeconds: number;
    }
  | {
      /** Ilford's fill-and-invert wash: a sequence of {fills, inversions} rounds. */
      kind: 'fill-wash';
      rounds: { fills: number; inversions: number }[];
    };

export interface DevStep {
  id: string;
  label: string;
  /** Duration in seconds. */
  seconds: number;
  /** Whether this step's duration can be edited before starting (e.g. B&W dev time varies by film). */
  editable?: boolean;
  agitation: AgitationScheme;
  /** Free-form note shown during the step, e.g. "Running water" or temp reminder. */
  note?: string;
  /** Tailwind-ish palette token used for the step's color tag. */
  colorVar: string;
}

export interface Recipe {
  id: string;
  process: ProcessType;
  brand: string;
  name: string;
  /** Short chemistry label for pickers, e.g. "D-76 · 1+1" or "CineStill Cs41". */
  chemistry?: string;
  tempF: number;
  tempC: number;
  source: string;
  /** Which film stocks this preset applies to / was tested with. */
  filmNotes?: string;
  steps: DevStep[];
  custom?: boolean;
  /** Verified B&W combination: how to mix and use the chemistry, and its source. */
  bw?: BwGuide;
}
