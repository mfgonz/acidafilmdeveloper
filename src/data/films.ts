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
  // 35mm stocks as listed by Freestyle and B&H (Nov 2026).
  { id: 'portra-160', maker: 'Kodak', name: 'Portra 160', iso: 160, process: 'C41' },
  { id: 'portra-400', maker: 'Kodak', name: 'Portra 400', iso: 400, process: 'C41' },
  { id: 'portra-800', maker: 'Kodak', name: 'Portra 800', iso: 800, process: 'C41' },
  { id: 'ektar-100', maker: 'Kodak', name: 'Ektar 100', iso: 100, process: 'C41' },
  { id: 'gold-200', maker: 'Kodak', name: 'Gold 200', iso: 200, process: 'C41' },
  { id: 'ultramax-400', maker: 'Kodak', name: 'UltraMax 400', iso: 400, process: 'C41' },
  { id: 'colorplus-200', maker: 'Kodak', name: 'ColorPlus 200', iso: 200, process: 'C41' },
  { id: 'kodacolor-100', maker: 'Kodak', name: 'Kodacolor 100', iso: 100, process: 'C41' },
  { id: 'kodacolor-200', maker: 'Kodak', name: 'Kodacolor 200', iso: 200, process: 'C41' },
  { id: 'ektacolor-160', maker: 'Kodak', name: 'Ektacolor Pro 160', iso: 160, process: 'C41' },
  { id: 'ektacolor-400', maker: 'Kodak', name: 'Ektacolor Pro 400', iso: 400, process: 'C41' },
  { id: 'ektacolor-800', maker: 'Kodak', name: 'Ektacolor Pro 800', iso: 800, process: 'C41' },
  { id: 'proimage-100', maker: 'Kodak', name: 'Pro Image 100', iso: 100, process: 'C41' },
  { id: 'fuji-200', maker: 'Fujifilm', name: 'Fujifilm 200', iso: 200, process: 'C41' },
  { id: 'fuji-400', maker: 'Fujifilm', name: 'Fujifilm 400', iso: 400, process: 'C41' },
  { id: 'superia-400', maker: 'Fujifilm', name: 'Superia X-TRA 400', iso: 400, process: 'C41' },
  { id: 'cinestill-50d', maker: 'CineStill', name: '50D', iso: 50, process: 'C41' },
  { id: 'cinestill-400d', maker: 'CineStill', name: '400D', iso: 400, process: 'C41' },
  { id: 'cinestill-800t', maker: 'CineStill', name: '800T', iso: 800, process: 'C41' },
  { id: 'lomo-100', maker: 'Lomography', name: 'Color Negative 100', iso: 100, process: 'C41' },
  { id: 'lomo-400', maker: 'Lomography', name: 'Color Negative 400', iso: 400, process: 'C41' },
  { id: 'lomo-800', maker: 'Lomography', name: 'Color Negative 800', iso: 800, process: 'C41' },
  { id: 'lomochrome-purple', maker: 'Lomography', name: 'LomoChrome Purple', iso: 400, process: 'C41' },
  { id: 'lomochrome-metropolis', maker: 'Lomography', name: 'LomoChrome Metropolis', iso: 400, process: 'C41' },
  { id: 'phoenix-200', maker: 'Harman', name: 'Phoenix 200', iso: 200, process: 'C41' },
  { id: 'xp2-400', maker: 'Ilford', name: 'XP2 Super 400 (chromogenic B&W)', iso: 400, process: 'C41' },

  // B&W: timing depends on film + developer + dilution. recipeIds = tested times, best first;
  // films without them get the general Kodak/Ilford methods and your own recipes.
  { id: 'trix-400', maker: 'Kodak', name: 'Tri-X 400', iso: 400, process: 'BW', recipeIds: ['bw-trix-d76-stock', 'bw-trix-d76-11', 'bw-trix-hc110-b', 'bw-trix-rodinal-50'] },
  { id: 'tmax-100', maker: 'Kodak', name: 'T-MAX 100', iso: 100, process: 'BW', recipeIds: ['bw-tmax100-d76-stock', 'bw-tmax100-d76-11'] },
  { id: 'tmax-400', maker: 'Kodak', name: 'T-MAX 400', iso: 400, process: 'BW' },
  { id: 'tmax-p3200', maker: 'Kodak', name: 'T-MAX P3200', iso: 3200, process: 'BW' },
  { id: 'double-x', maker: 'Kodak', name: 'Eastman Double-X 5222', iso: 250, process: 'BW' },
  { id: 'ektapan-100', maker: 'Kodak', name: 'Ektapan 100', iso: 100, process: 'BW' },
  { id: 'ektapan-400', maker: 'Kodak', name: 'Ektapan 400', iso: 400, process: 'BW' },
  { id: 'hp5-400', maker: 'Ilford', name: 'HP5 Plus', iso: 400, process: 'BW', recipeIds: ['bw-hp5-id11-stock', 'bw-hp5-id11-11'] },
  { id: 'fp4-125', maker: 'Ilford', name: 'FP4 Plus', iso: 125, process: 'BW', recipeIds: ['bw-fp4-id11-stock'] },
  { id: 'delta-100', maker: 'Ilford', name: 'Delta 100', iso: 100, process: 'BW', recipeIds: ['bw-delta100-ddx'] },
  { id: 'delta-400', maker: 'Ilford', name: 'Delta 400', iso: 400, process: 'BW' },
  { id: 'delta-3200', maker: 'Ilford', name: 'Delta 3200', iso: 3200, process: 'BW' },
  { id: 'panf-50', maker: 'Ilford', name: 'Pan F Plus 50', iso: 50, process: 'BW' },
  { id: 'sfx-200', maker: 'Ilford', name: 'SFX 200', iso: 200, process: 'BW' },
  { id: 'ortho-80', maker: 'Ilford', name: 'Ortho Plus 80', iso: 80, process: 'BW' },
  { id: 'kentmere-100', maker: 'Kentmere', name: 'Pan 100', iso: 100, process: 'BW' },
  { id: 'kentmere-200', maker: 'Kentmere', name: 'Pan 200', iso: 200, process: 'BW' },
  { id: 'kentmere-400', maker: 'Kentmere', name: 'Pan 400', iso: 400, process: 'BW' },
  { id: 'acros-100', maker: 'Fujifilm', name: 'Acros 100 II', iso: 100, process: 'BW' },
  { id: 'fomapan-100', maker: 'Foma', name: 'Fomapan 100 Classic', iso: 100, process: 'BW' },
  { id: 'fomapan-200', maker: 'Foma', name: 'Fomapan 200 Creative', iso: 200, process: 'BW' },
  { id: 'fomapan-400', maker: 'Foma', name: 'Fomapan 400 Action', iso: 400, process: 'BW' },
  { id: 'arista-100', maker: 'Arista', name: 'EDU Ultra 100', iso: 100, process: 'BW' },
  { id: 'arista-200', maker: 'Arista', name: 'EDU Ultra 200', iso: 200, process: 'BW' },
  { id: 'arista-400', maker: 'Arista', name: 'EDU Ultra 400', iso: 400, process: 'BW' },
  { id: 'rpx-25', maker: 'Rollei', name: 'RPX 25', iso: 25, process: 'BW' },
  { id: 'rpx-100', maker: 'Rollei', name: 'RPX 100', iso: 100, process: 'BW' },
  { id: 'rpx-400', maker: 'Rollei', name: 'RPX 400', iso: 400, process: 'BW' },
  { id: 'retro-80s', maker: 'Rollei', name: 'Retro 80S', iso: 80, process: 'BW' },
  { id: 'retro-400s', maker: 'Rollei', name: 'Retro 400S', iso: 400, process: 'BW' },
  { id: 'rollei-ir-400', maker: 'Rollei', name: 'Infrared 400', iso: 400, process: 'BW' },
  { id: 'chs-100', maker: 'Adox', name: 'CHS 100 II', iso: 100, process: 'BW' },
  { id: 'silvermax-100', maker: 'Adox', name: 'Silvermax 100', iso: 100, process: 'BW' },
  { id: 'hr-50', maker: 'Adox', name: 'HR-50', iso: 50, process: 'BW' },
  { id: 'bwxx-250', maker: 'CineStill', name: 'BwXX (Double-X)', iso: 250, process: 'BW' },
  { id: 'pancro-400', maker: 'Bergger', name: 'Pancro 400', iso: 400, process: 'BW' },
  { id: 'earlgrey-100', maker: 'Lomography', name: 'Earl Grey 100', iso: 100, process: 'BW' },
  { id: 'ladygrey-400', maker: 'Lomography', name: 'Lady Grey 400', iso: 400, process: 'BW' },
  { id: 'berlin-kino-400', maker: 'Lomography', name: 'Berlin Kino 400', iso: 400, process: 'BW' },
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

const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();

function haystack(f: Film): { spaced: string; compact: string } {
  const spaced = norm(`${f.maker} ${f.name} iso ${f.iso} ${f.process === 'C41' ? 'c41 c 41 color colour' : 'bw b w black white'}`);
  return { spaced, compact: spaced.replace(/ /g, '') };
}

/**
 * Autocomplete over the film catalog: every typed word must match (so "portra 4"
 * or "trix" work). Name prefixes rank first, then films with tested times.
 */
export function searchFilms(query: string, limit = 8): Film[] {
  const q = norm(query);
  if (!q) return [];
  const tokens = q.split(' ');
  const qCompact = q.replace(/ /g, '');
  const scored: { film: Film; score: number }[] = [];
  for (const film of FILMS) {
    const h = haystack(film);
    const ok = tokens.every((t) => h.spaced.includes(t) || h.compact.includes(t)) || h.compact.includes(qCompact);
    if (!ok) continue;
    const name = norm(film.name);
    const full = norm(`${film.maker} ${film.name}`);
    let score = 0;
    if (name.startsWith(q) || name.replace(/ /g, '').startsWith(qCompact)) score += 4;
    if (full.startsWith(q)) score += 3;
    if (film.recipeIds?.length) score += 1;
    scored.push({ film, score });
  }
  return scored.sort((a, b) => b.score - a.score || a.film.name.localeCompare(b.film.name)).slice(0, limit).map((s) => s.film);
}

/** Shown when the search box is focused but empty. */
export const POPULAR_FILM_IDS = ['portra-400', 'gold-200', 'ultramax-400', 'cinestill-800t', 'trix-400', 'hp5-400'];
