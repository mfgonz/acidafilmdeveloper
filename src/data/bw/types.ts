export type DeveloperId =
  | 'd76'
  | 'xtol'
  | 'hc110'
  | 'tmax-dev'
  | 'ddx'
  | 'ilfosol3'
  | 'ilfotec-hc'
  | 'id11'
  | 'microphen'
  | 'perceptol'
  | 'rodinal';

export type SourceId =
  | 'kodak-f4017'
  | 'kodak-f4016'
  | 'kodak-f4043'
  | 'ilford-chart-2015'
  | 'ilford-powder-2024'
  | 'ilford-hc-2025'
  | 'ilford-ddx-2019'
  | 'kentmere-100-2022'
  | 'kentmere-400-2022'
  | 'kentmere-200-2025'
  | 'ilford-ilfosol3-2024';

/** [film id, developer, dilution, EI, time at 20°C/68°F as "m:ss", source] */
export type TimeRow = [string, DeveloperId, string, number, string, SourceId];

/** Whose processing method (agitation, stop, fix, wash) a published time assumes. */
export type Method = 'kodak' | 'ilford';

export interface Source {
  id: SourceId;
  title: string;
  publisher: string;
  date: string;
  url: string;
  method: Method;
  /** Shown when the maker publishes times for another brand's film or developer as "a guide only". */
  caveat?: string;
}

export interface DilutionInfo {
  label: string;
  /** How to make the working solution, in words. */
  mix: string;
  /** Parts of [what, water] for the volume calculator; omitted for undiluted stock. */
  parts?: [number, number];
  /** What the first part is, for the calculator ("concentrate", "stock"). */
  partName?: string;
  /** One-shot / reuse / minimum-amount rules for this dilution. */
  use: string;
}

export interface Developer {
  id: DeveloperId;
  /** Brand used for the logo. */
  brand: string;
  name: string;
  form: string;
  /** Steps to make the stock solution from what you buy. */
  prepare: string[];
  storage?: string;
  dilutions: Record<string, DilutionInfo>;
}
