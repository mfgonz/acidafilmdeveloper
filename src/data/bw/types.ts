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
  | 'rodinal'
  | 'fomadon-lqn'
  | 'fomadon-lqr'
  | 'fomadon-p'
  | 'fomadon-excel'
  | 'supergrain';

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
  | 'ilford-ilfosol3-2024'
  | 'fuji-acros2-2020'
  | 'foma-guide-2021'
  | 'rollei-rpx400-2025'
  | 'rollei-rpx100-2021'
  | 'rollei-rpx25-2021'
  | 'adox-chs100ii-2024';

/**
 * [film id, developer, dilution, EI, time at 20°C/68°F, source, agitation override]
 * Time is "m:ss", or "m:ss-m:ss" when the maker publishes a range (lower = softer, upper = more contrast).
 */
export type TimeRow =
  | [string, DeveloperId, string, number, string, SourceId]
  | [string, DeveloperId, string, number, string, SourceId, AgitationId];

/** Whose processing method (stop, fix, wash, final rinse) a published time assumes. */
export type Method = 'kodak' | 'ilford' | 'fuji' | 'foma' | 'rollei' | 'adox';

/** Agitation as each sheet words it. */
export type AgitationId = 'kodak' | 'ilford' | 'fuji' | 'foma' | 'rollei' | 'rollei400' | 'adox';

export interface Source {
  id: SourceId;
  title: string;
  publisher: string;
  date: string;
  url: string;
  method: Method;
  /** Agitation the sheet's times assume (a row can override it). */
  agitation: AgitationId;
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
