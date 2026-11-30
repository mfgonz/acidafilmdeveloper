import type { ProcessType, Recipe } from './types';

export interface Film {
  id: string;
  maker: string;
  name: string;
  iso: number;
  process: ProcessType;
  /**
   * B&W only: recipe ids with tested times for this film, best first
   * (the film maker's own developer, straight from their datasheet).
   */
  recipeIds?: string[];
}

export const FILMS: Film[] = [
  // C-41: timing comes from the kit, not the film, so every C-41 kit applies.
  { id: 'portra-160', maker: 'Kodak', name: 'Portra 160', iso: 160, process: 'C41' },
  { id: 'portra-400', maker: 'Kodak', name: 'Portra 400', iso: 400, process: 'C41' },
  { id: 'portra-800', maker: 'Kodak', name: 'Portra 800', iso: 800, process: 'C41' },
  { id: 'gold-200', maker: 'Kodak', name: 'Gold 200', iso: 200, process: 'C41' },
  { id: 'ultramax-400', maker: 'Kodak', name: 'UltraMax 400', iso: 400, process: 'C41' },
  { id: 'ektar-100', maker: 'Kodak', name: 'Ektar 100', iso: 100, process: 'C41' },
  { id: 'fuji-400', maker: 'Fujifilm', name: 'Fujicolor 400', iso: 400, process: 'C41' },
  { id: 'cinestill-400d', maker: 'CineStill', name: '400D', iso: 400, process: 'C41' },
  { id: 'cinestill-800t', maker: 'CineStill', name: '800T', iso: 800, process: 'C41' },
  { id: 'lomo-400', maker: 'Lomography', name: 'Color 400', iso: 400, process: 'C41' },

  // B&W: timing depends on film + developer + dilution.
  { id: 'trix-400', maker: 'Kodak', name: 'Tri-X 400', iso: 400, process: 'BW', recipeIds: ['bw-trix-d76-stock', 'bw-trix-d76-11', 'bw-trix-hc110-b', 'bw-trix-rodinal-50'] },
  { id: 'tmax-100', maker: 'Kodak', name: 'T-MAX 100', iso: 100, process: 'BW', recipeIds: ['bw-tmax100-d76-stock', 'bw-tmax100-d76-11'] },
  { id: 'hp5-400', maker: 'Ilford', name: 'HP5 Plus', iso: 400, process: 'BW', recipeIds: ['bw-hp5-id11-stock', 'bw-hp5-id11-11'] },
  { id: 'fp4-125', maker: 'Ilford', name: 'FP4 Plus', iso: 125, process: 'BW', recipeIds: ['bw-fp4-id11-stock'] },
  { id: 'delta-100', maker: 'Ilford', name: 'Delta 100', iso: 100, process: 'BW', recipeIds: ['bw-delta100-ddx'] },
];

/** General-purpose B&W methods, offered for any film as "set your own time". */
export const BW_FALLBACK_IDS = ['bw-kodak-method', 'bw-ilford-method'];

export interface ChemistryOption {
  recipe: Recipe;
  recommended: boolean;
}

/** Chemistry that fits a film: every C-41 kit for color, tested times (+ your own and general methods) for B&W. */
export function chemistryFor(film: Film, all: Recipe[]): ChemistryOption[] {
  if (film.process === 'C41') {
    return all.filter((r) => r.process === 'C41').map((recipe) => ({ recipe, recommended: false }));
  }
  const byId = new Map(all.map((r) => [r.id, r]));
  const tested = (film.recipeIds ?? []).map((id) => byId.get(id)).filter((r): r is Recipe => !!r);
  const custom = all.filter((r) => r.custom && r.process === 'BW');
  const fallback = BW_FALLBACK_IDS.map((id) => byId.get(id)).filter((r): r is Recipe => !!r);
  return [
    ...tested.map((recipe, i) => ({ recipe, recommended: i === 0 })),
    ...custom.map((recipe) => ({ recipe, recommended: false })),
    ...fallback.map((recipe) => ({ recipe, recommended: false })),
  ];
}
