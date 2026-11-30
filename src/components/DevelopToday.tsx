import { useMemo, useState } from 'react';
import type { Recipe } from '../data/types';
import { FILMS, chemistryFor, type Film } from '../data/films';
import { formatTime } from '../lib/time';
import { BrandMark } from './BrandMark';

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

  function choose(f: Film) {
    const next = f.id === filmId ? null : f.id;
    setFilmId(next);
    try {
      if (next) window.localStorage.setItem(FILM_KEY, next);
      else window.localStorage.removeItem(FILM_KEY);
    } catch {
      /* storage unavailable: just don't remember */
    }
  }

  const groups: { label: string; films: Film[] }[] = [
    { label: 'C-41 · Color', films: FILMS.filter((f) => f.process === 'C41') },
    { label: 'Black & White', films: FILMS.filter((f) => f.process === 'BW') },
  ];

  return (
    <section className="today" aria-labelledby="today-title">
      <div className="today__q">
        <span className="step-num today__num">01</span>
        <h2 id="today-title" className="today__title">
          Which roll are you developing today?
        </h2>
      </div>

      {groups.map((g) => (
        <div key={g.label} className="today__group">
          <p className="ac-label today__group-label">[ {g.label} ]</p>
          <div className="film-chips">
            {g.films.map((f) => (
              <button
                key={f.id}
                type="button"
                className={`film-chip${f.id === filmId ? ' is-active' : ''}`}
                aria-pressed={f.id === filmId}
                onClick={() => choose(f)}
              >
                <span className="film-chip__maker ac-label">{f.maker}</span>
                <span className="film-chip__name">{f.name}</span>
                <span className="film-chip__iso ac-label">ISO {f.iso}</span>
              </button>
            ))}
          </div>
        </div>
      ))}

      {film && (
        <div className="today__chem">
          <div className="today__q">
            <span className="step-num today__num">02</span>
            <h2 className="today__title">Which chemistry do you have?</h2>
          </div>
          <p className="today__hint">
            {film.process === 'C41'
              ? `Every C-41 kit develops ${film.maker} ${film.name} with the same timing — pick the one on your shelf.`
              : `Tested times for ${film.maker} ${film.name}. The recommended one comes straight from ${film.maker}'s own datasheet.`}
          </p>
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
                      : recipe.steps.some((s) => s.editable) && !recipe.chemistry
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
