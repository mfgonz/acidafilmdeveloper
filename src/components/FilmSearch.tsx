import { useId, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { FILMS, POPULAR_FILM_IDS, searchFilms, type Film } from '../data/films';

interface Props {
  selected: Film | null;
  onSelect: (film: Film | null) => void;
}

const POPULAR = POPULAR_FILM_IDS.map((id) => FILMS.find((f) => f.id === id)).filter((f): f is Film => !!f);

/** One search box that autocompletes film stocks as you type. */
export function FilmSearch({ selected, onSelect }: Props) {
  const listId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);

  const results = useMemo(() => (query.trim() ? searchFilms(query) : POPULAR), [query]);
  const showList = open && !selected;

  function choose(film: Film) {
    onSelect(film);
    setQuery('');
    setOpen(false);
  }

  function clear() {
    onSelect(null);
    setQuery('');
    setActive(0);
    setOpen(true);
    requestAnimationFrame(() => inputRef.current?.focus());
  }

  function onKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (!showList) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActive((i) => Math.min(i + 1, results.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive((i) => Math.max(i - 1, 0));
    } else if (e.key === 'Enter' && results[active]) {
      e.preventDefault();
      choose(results[active]);
    } else if (e.key === 'Escape') {
      setOpen(false);
    }
  }

  if (selected) {
    return (
      <div className="film-search film-search--selected">
        <div className="film-picked">
          <span className="film-picked__maker ac-label">{selected.maker}</span>
          <span className="film-picked__name">{selected.name}</span>
          <span className="film-picked__meta ac-label">
            ISO {selected.iso} · {selected.process === 'C41' ? 'C-41' : 'B&W'}
          </span>
        </div>
        <button type="button" className="film-search__change link-back" onClick={clear}>
          Change roll
        </button>
      </div>
    );
  }

  return (
    <div className="film-search">
      <input
        ref={inputRef}
        type="text"
        role="combobox"
        aria-expanded={showList}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={showList && results[active] ? `${listId}-${results[active].id}` : undefined}
        aria-label="Search your film"
        placeholder="Start typing your film… Portra 400, HP5, Tri-X"
        value={query}
        autoComplete="off"
        spellCheck={false}
        onChange={(e) => {
          setQuery(e.target.value);
          setActive(0);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => setTimeout(() => setOpen(false), 120)}
        onKeyDown={onKeyDown}
      />
      {showList && (
        <ul id={listId} className="film-search__list" role="listbox">
          {!query.trim() && <li className="film-search__hint ac-label">Popular</li>}
          {results.map((f, i) => (
            <li
              key={f.id}
              id={`${listId}-${f.id}`}
              role="option"
              aria-selected={i === active}
              className={`film-option${i === active ? ' is-active' : ''}`}
              onMouseDown={(e) => {
                e.preventDefault();
                choose(f);
              }}
              onMouseEnter={() => setActive(i)}
            >
              <span className="film-option__maker ac-label">{f.maker}</span>
              <span className="film-option__name">{f.name}</span>
              <span className="film-option__tags">
                <span className="ac-label film-option__iso">ISO {f.iso}</span>
                <span className={`ac-tag film-option__process film-option__process--${f.process}`}>
                  {f.process === 'C41' ? 'C-41' : 'B&W'}
                </span>
              </span>
            </li>
          ))}
          {query.trim() && results.length === 0 && (
            <li className="film-search__empty">
              No match. This kit covers C-41 color and black &amp; white films — for anything else, add a custom recipe
              below.
            </li>
          )}
        </ul>
      )}
    </div>
  );
}
