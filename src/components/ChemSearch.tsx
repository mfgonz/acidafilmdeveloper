import { useId, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { BrandMark } from './BrandMark';

export interface ChemItem {
  id: string;
  name: string;
  brand: string;
  /** Extra words people type for it ("rodinal r09 adonal", "tmax"). */
  keywords?: string;
  /** Short grey line under the name in results, if useful. */
  meta?: string;
}

interface Props {
  items: ChemItem[];
  suggestedIds: string[];
  onSelect: (id: string) => void;
}

const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();

function search(items: ChemItem[], query: string): ChemItem[] {
  const q = norm(query);
  if (!q) return items;
  const tokens = q.split(' ');
  return items
    .map((it) => {
      const spaced = norm(`${it.brand} ${it.name} ${it.keywords ?? ''}`);
      const compact = spaced.replace(/ /g, '');
      const ok = tokens.every((t) => spaced.includes(t) || compact.includes(t)) || compact.includes(q.replace(/ /g, ''));
      const name = norm(it.name);
      const score = (name.includes(q) ? 2 : 0) + (name.replace(/ /g, '').includes(q.replace(/ /g, '')) ? 1 : 0);
      return { it, ok, score };
    })
    .filter((r) => r.ok)
    .sort((a, b) => b.score - a.score)
    .map((r) => r.it);
}

/** "Which chemistry do you have?": a search box first, two suggestions under it. */
export function ChemSearch({ items, suggestedIds, onSelect }: Props) {
  const listId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const results = useMemo(() => search(items, query), [items, query]);
  const suggested = suggestedIds.map((id) => items.find((i) => i.id === id)).filter((i): i is ChemItem => !!i);

  function choose(it: ChemItem) {
    setQuery('');
    setOpen(false);
    onSelect(it.id);
  }

  function onKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (!open) return;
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

  return (
    <div className="chem-search">
      <div className="film-search">
        <input
          ref={inputRef}
          type="text"
          role="combobox"
          aria-expanded={open}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={open && results[active] ? `${listId}-${results[active].id}` : undefined}
          aria-label="Search your chemistry"
          placeholder="Search your developer… D-76, HC-110, Rodinal"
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
        {open && (
          <ul id={listId} className="film-search__list" role="listbox">
            {results.map((it, i) => (
              <li
                key={it.id}
                id={`${listId}-${it.id}`}
                role="option"
                aria-selected={i === active}
                className={`film-option chem-result${i === active ? ' is-active' : ''}`}
                onMouseDown={(e) => {
                  e.preventDefault();
                  choose(it);
                }}
                onMouseEnter={() => setActive(i)}
              >
                <span className="chem-result__logo">
                  <BrandMark brand={it.brand} size="sm" />
                </span>
                <span className="film-option__name">{it.name}</span>
                {it.meta && <span className="film-option__tags ac-label">{it.meta}</span>}
              </li>
            ))}
            {results.length === 0 && <li className="film-search__empty">No match for this roll. Clear the search to see every option.</li>}
          </ul>
        )}
      </div>

      {suggested.length > 0 && (
        <div className="chem-suggest">
          <span className="chem-suggest__label ac-label">Suggested</span>
          {suggested.map((it) => (
            <button key={it.id} type="button" className="chem-suggest__chip" onClick={() => choose(it)}>
              <BrandMark brand={it.brand} size="sm" />
              <span>{it.name}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
