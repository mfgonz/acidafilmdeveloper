import { useMemo, useState } from 'react';
import type { Recipe } from '../data/types';
import { BW_FALLBACK_IDS, FILMS, chemistryFor, type Film } from '../data/films';
import { buildBwRecipe, developerGroupsFor } from '../data/bw/build';
import { formatTime } from '../lib/time';
import { BrandMark } from './BrandMark';
import { FilmSearch } from './FilmSearch';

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

function developerTime(recipe: Recipe): string {
  const dev = recipe.steps.find((s) => /develop/i.test(s.label));
  return dev ? formatTime(dev.seconds) : '';
}

/** "Which roll are you developing today?" → "Which chemistry do you have?" → straight to the timer. */
export function DevelopToday({ recipes, onPick }: Props) {
  const [filmId, setFilmId] = useState<string | null>(() => loadLastFilm());
  const film = FILMS.find((f) => f.id === filmId) ?? null;

  const options = useMemo(() => (film ? chemistryFor(film, recipes) : []), [film, recipes]);
  const groups = useMemo(() => (film && film.process === 'BW' ? developerGroupsFor(film) : []), [film]);

  function choose(f: Film | null) {
    const next = f ? f.id : null;
    setFilmId(next);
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
          <p className="today__hint">
            {film.process === 'C41'
              ? `Every C-41 kit develops ${film.maker} ${film.name} with the same timing — pick the one on your shelf.`
              : groups.length
                ? `Times straight from the makers' datasheets, at 20°C / 68°F for box speed (EI ${film.iso}). Pick your developer and dilution.`
                : `No maker datasheet with times for ${film.maker} ${film.name} is in the app yet. Pick the method that matches your developer and enter the time from the film's datasheet.`}
          </p>

          {groups.length > 0 && (
            <div className="dev-groups">
              {groups.map((g) => (
                <div key={g.developerId} className="dev-group">
                  <div className="dev-group__head">
                    <span className="dev-group__logo">
                      <BrandMark brand={g.brand} size="sm" />
                    </span>
                    <span className="dev-group__name">{g.name}</span>
                  </div>
                  <div className="dev-group__dils">
                    {g.dilutions.map((d) => {
                      const t = d.times.find((x) => x.ei === d.defaultEi);
                      return (
                        <button
                          key={d.dilution}
                          type="button"
                          className="dil-chip"
                          onClick={() => {
                            const r = buildBwRecipe(film, g.developerId, d.dilution, d.defaultEi);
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
              ))}
            </div>
          )}

          {film.process === 'BW' && groups.length > 0 && (
            <h3 className="today__sub ac-label">Developer not listed? Use a method and set your own time</h3>
          )}
          <div className="chem-list">
            {options.map(({ recipe, recommended }) => (
              <button
                key={recipe.id}
                type="button"
                className={`chem-option${recommended ? ' is-recommended' : ''}`}
                onClick={() => onPick(recipe)}
              >
                <span className="chem-option__brand">
                  <BrandMark brand={recipe.brand} size="md" />
                </span>
                <span className="chem-option__body">
                  {recommended && <span className="ac-tag chem-option__rec">Recommended</span>}
                  <span className="chem-option__name">{recipe.chemistry ?? recipe.name}</span>
                  <span className="chem-option__meta ac-label">
                    {recipe.custom
                      ? 'Your recipe'
                      : BW_FALLBACK_IDS.includes(recipe.id)
                        ? 'Set your own time'
                        : `Dev ${developerTime(recipe)} · ${recipe.tempF}°F / ${recipe.tempC}°C`}
                  </span>
                </span>
                <span className="chem-option__go" aria-hidden="true">
                  →
                </span>
              </button>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
