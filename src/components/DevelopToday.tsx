import { useMemo, useState } from 'react';
import type { Recipe } from '../data/types';
import { BW_FALLBACK_IDS, FILMS, chemistryFor, type Film } from '../data/films';
import { buildBwRecipe, developerGroupsFor } from '../data/bw/build';
import { formatTime } from '../lib/time';
import { FilmSearch } from './FilmSearch';
import { ChemSearch, type ChemItem } from './ChemSearch';

/** What people type for each developer. */
const KEYWORDS: Record<string, string> = {
  d76: 'd76 d 76 kodak',
  xtol: 'x-tol xtol kodak',
  hc110: 'hc110 hc 110 kodak',
  'tmax-dev': 'tmax t max kodak',
  ddx: 'dd-x ddx ilfotec',
  ilfosol3: 'ilfosol 3',
  'ilfotec-hc': 'ilfotec hc',
  id11: 'id11 id 11',
  rodinal: 'rodinal r09 r 09 adonal fomadon',
  supergrain: 'supergrain rollei',
  'fomadon-lqn': 'fomadon lqn foma',
  'fomadon-lqr': 'fomadon lqr foma',
  'fomadon-p': 'fomadon p foma',
  'fomadon-excel': 'fomadon excel foma',
};

interface Props {
  recipes: Recipe[];
  onPick: (recipe: Recipe) => void;
}

const FILM_KEY = 'devtimer-last-film-v1';

function loadLastFilm(): string | null {
  try {
    return window.localStorage.getItem(FILM_KEY);
  } catch {
    return null;
  }
}

/** "Which roll are you developing today?" → "Which chemistry do you have?" → straight to the timer. */
export function DevelopToday({ recipes, onPick }: Props) {
  const [filmId, setFilmId] = useState<string | null>(() => loadLastFilm());
  const film = FILMS.find((f) => f.id === filmId) ?? null;

  const options = useMemo(() => (film ? chemistryFor(film, recipes) : []), [film, recipes]);
  const groups = useMemo(() => (film && film.process === 'BW' ? developerGroupsFor(film) : []), [film]);
  // One decision at a time: pick the developer first, then its dilution.
  const [devId, setDevId] = useState<string | null>(null);
  const group = groups.find((g) => g.developerId === devId) ?? null;

  // Everything that can develop this roll, for the chemistry search: verified developers
  // (B&W), every C-41 kit (color), plus your own recipes and the set-your-own-time methods.
  const chemItems = useMemo<ChemItem[]>(() => {
    const devs: ChemItem[] = groups.map((g) => ({ id: `dev:${g.developerId}`, name: g.name, brand: g.brand, keywords: KEYWORDS[g.developerId] }));
    const others: ChemItem[] = options.map(({ recipe }) => ({
      id: `recipe:${recipe.id}`,
      name: recipe.chemistry ?? recipe.name,
      brand: recipe.brand,
      meta: recipe.custom ? 'Your recipe' : BW_FALLBACK_IDS.includes(recipe.id) ? 'Your own time' : undefined,
    }));
    return [...devs, ...others];
  }, [groups, options]);
  // Two suggestions: the film maker's own chemistry first (B&W), or the first two kits (C-41).
  const suggestedIds = chemItems.filter((i) => !BW_FALLBACK_IDS.some((f) => i.id === `recipe:${f}`)).slice(0, 2).map((i) => i.id);

  function selectChem(id: string) {
    if (id.startsWith('dev:')) {
      setDevId(id.slice(4));
      return;
    }
    const r = options.find((o) => `recipe:${o.recipe.id}` === id)?.recipe;
    if (r) onPick(r);
  }

  function choose(f: Film | null) {
    const next = f ? f.id : null;
    setFilmId(next);
    setDevId(null);
    try {
      if (next) window.localStorage.setItem(FILM_KEY, next);
      else window.localStorage.removeItem(FILM_KEY);
    } catch {
      /* storage unavailable: just don't remember */
    }
  }

  return (
    <section className="today" aria-labelledby="today-title">
      <div className="today__q">
        <span className="step-num today__num">01</span>
        <h2 id="today-title" className="today__title">
          Which roll are you developing today?
        </h2>
      </div>

      <FilmSearch selected={film} onSelect={choose} />

      {film && (
        <div className="today__chem">
          <div className="today__q">
            <span className="step-num today__num">02</span>
            <h2 className="today__title">Which chemistry do you have?</h2>
          </div>

          {group ? (
            <div className="film-search film-search--selected">
              <div className="film-picked">
                <span className="film-picked__name">{group.name}</span>
              </div>
              <button type="button" className="film-search__change link-back" onClick={() => setDevId(null)}>
                Change
              </button>
            </div>
          ) : (
            <ChemSearch items={chemItems} suggestedIds={suggestedIds} onSelect={selectChem} />
          )}

          {group && (
            <div className="today__dil">
              <div className="today__q">
                <span className="step-num today__num">03</span>
                <h2 className="today__title">Which dilution?</h2>
              </div>
              <div className="dev-group__dils">
                {group.dilutions.map((d) => {
                  const t = d.times.find((x) => x.ei === d.defaultEi);
                  return (
                    <button
                      key={d.dilution}
                      type="button"
                      className="dil-chip"
                      onClick={() => {
                        const r = buildBwRecipe(film, group.developerId, d.dilution, d.defaultEi);
                        if (r) onPick(r);
                      }}
                    >
                      <span className="dil-chip__label">{d.label}</span>
                      <span className="dil-chip__time">
                        {t?.range ? `${formatTime(t.range[0])}–${formatTime(t.range[1])}` : t ? formatTime(t.seconds) : ''}
                      </span>
                      {d.defaultEi !== film.iso && <span className="dil-chip__ei ac-label">EI {d.defaultEi}</span>}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
