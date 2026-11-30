import { useState } from 'react';
import type { DevStep, OptionGroup, Recipe } from '../data/types';
import { formatTime } from '../lib/time';
import { BrandMark } from './BrandMark';
import { ChemistryGuide } from './ChemistryGuide';
import { primeAudio } from '../lib/audio';
import { FILMS } from '../data/films';
import { buildBwRecipe } from '../data/bw/build';

/** Steps with the chosen published adjustments applied: absolute times first, then multipliers. */
function applyOptions(base: DevStep[], groups: OptionGroup[] | undefined, picked: Record<string, number>): DevStep[] {
  return base.map((s) => {
    let seconds = s.seconds;
    for (const g of groups ?? []) {
      const a = g.choices[picked[g.id] ?? 0]?.apply[s.id];
      if (a?.seconds !== undefined) seconds = a.seconds;
    }
    for (const g of groups ?? []) {
      const a = g.choices[picked[g.id] ?? 0]?.apply[s.id];
      if (a?.factor !== undefined) seconds = Math.round(seconds * a.factor);
    }
    return { ...s, seconds };
  });
}

interface Props {
  recipe: Recipe;
  onBack: () => void;
  onStart: (steps: DevStep[], recipe: Recipe) => void;
}

export function PreStartPanel({ recipe: initial, onBack, onStart }: Props) {
  const [recipe, setRecipe] = useState<Recipe>(initial);
  const [steps, setSteps] = useState<DevStep[]>(() => initial.steps.map((s) => ({ ...s })));
  const bw = recipe.bw;
  const [picked, setPicked] = useState<Record<string, number>>({});

  function pickOption(groupId: string, index: number) {
    const next = { ...picked, [groupId]: index };
    setPicked(next);
    setSteps(applyOptions(recipe.steps, recipe.options, next));
  }

  function switchEi(ei: number) {
    if (!bw) return;
    const film = FILMS.find((f) => f.id === bw.filmId);
    const next = film && buildBwRecipe(film, bw.developerId, bw.dilution, ei);
    if (!next) return;
    setRecipe(next);
    setSteps(next.steps.map((s) => ({ ...s })));
  }

  const devStep = steps.find((s) => s.label === 'Developer');
  function setDevSeconds(seconds: number) {
    setSteps((prev) => prev.map((s) => (s.label === 'Developer' ? { ...s, seconds } : s)));
  }

  function updateSeconds(id: string, seconds: number) {
    setSteps((prev) => prev.map((s) => (s.id === id ? { ...s, seconds: Math.max(1, seconds) } : s)));
  }

  const totalSeconds = steps.reduce((sum, s) => sum + s.seconds, 0);
  const dev = steps.find((s) => /develop/i.test(s.label));
  // Short source for the tile: the part before the details (full text stays in the tooltip).
  const sourceShort = recipe.source.split(/ — |: |; /)[0];
  const sourceDoc = bw?.source ?? recipe.guide?.source;

  return (
    <div className="pre-start">
      <button type="button" className="link-back" onClick={onBack}>
        ← Back to recipes
      </button>

      <div className="pre-start__layout">
        <header className="pre-start__head">
          <div className="pre-start__brand">
            <BrandMark brand={recipe.brand} size="lg" withName />
          </div>
          <h2 className="pre-start__title">{bw ? bw.filmName : recipe.name}</h2>
          {bw && (
            <p className="pre-start__chem">
              {bw.developerName} <span className="pre-start__chem-dil">{bw.dilutionLabel}</span>
            </p>
          )}
          {bw && bw.eiOptions.length > 1 && (
            <div className="ei-pick" role="group" aria-label="Exposure index you shot at">
              <span className="ei-pick__label ac-label">Shot at</span>
              {bw.eiOptions.map((o) => (
                <button
                  key={o.ei}
                  type="button"
                  className={`ei-chip${o.ei === bw.ei ? ' is-on' : ''}`}
                  aria-pressed={o.ei === bw.ei}
                  onClick={() => switchEi(o.ei)}
                >
                  EI {o.ei}
                  {o.ei === bw.boxSpeed && <span className="ei-chip__box">box</span>}
                </button>
              ))}
            </div>
          )}
          {bw?.range && devStep && (
            <div className="ei-pick" role="group" aria-label="Contrast within the published time range">
              <span className="ei-pick__label ac-label">Contrast</span>
              {[
                { label: 'Softer', seconds: bw.range[0] },
                { label: 'Middle', seconds: Math.round((bw.range[0] + bw.range[1]) / 2 / 15) * 15 },
                { label: 'More', seconds: bw.range[1] },
              ].map((o) => (
                <button
                  key={o.label}
                  type="button"
                  className={`ei-chip${devStep.seconds === o.seconds ? ' is-on' : ''}`}
                  aria-pressed={devStep.seconds === o.seconds}
                  onClick={() => setDevSeconds(o.seconds)}
                >
                  {formatTime(o.seconds)}
                  <span className="ei-chip__box">{o.label}</span>
                </button>
              ))}
            </div>
          )}
          {recipe.options?.map((g) => (
            <div key={g.id} className="opt-group">
              <div className="ei-pick" role="group" aria-label={g.label}>
                <span className="ei-pick__label ac-label">{g.label}</span>
                {g.choices.map((c, i) => {
                  const on = (picked[g.id] ?? 0) === i;
                  return (
                    <button key={c.label} type="button" className={`ei-chip${on ? ' is-on' : ''}`} aria-pressed={on} onClick={() => pickOption(g.id, i)}>
                      {c.label}
                    </button>
                  );
                })}
              </div>
              {g.note && <p className="opt-group__note">{g.note}</p>}
            </div>
          ))}
        </header>

        <aside className="pre-start__facts" aria-label="Recipe facts">
          {dev && (
            <div className="fact fact--dev">
              <span className="fact__label ac-label">Developer</span>
              <span className="fact__value">{formatTime(dev.seconds)}</span>
            </div>
          )}
          <div className="fact">
            <span className="fact__label ac-label">Temp</span>
            <span className="fact__value">{recipe.tempF}°F</span>
            <span className="fact__sub ac-label">{recipe.tempC}°C</span>
          </div>
          {bw && (
            <div className="fact">
              <span className="fact__label ac-label">Exposed at</span>
              <span className="fact__value">{bw.ei}</span>
              <span className="fact__sub ac-label">
                {bw.ei === bw.boxSpeed ? 'Box speed' : bw.ei > bw.boxSpeed ? `Push · box ${bw.boxSpeed}` : `Box ${bw.boxSpeed}`}
              </span>
            </div>
          )}
          {bw && (
            <div className="fact">
              <span className="fact__label ac-label">Dilution</span>
              <span className="fact__value fact__value--sm">{bw.dilutionLabel}</span>
            </div>
          )}
          <div className="fact">
            <span className="fact__label ac-label">Total</span>
            <span className="fact__value">{formatTime(totalSeconds)}</span>
          </div>
          <div className="fact">
            <span className="fact__label ac-label">Steps</span>
            <span className="fact__value">{steps.length}</span>
          </div>
          {sourceDoc ? (
            <a className="fact fact--wide fact--link" href={sourceDoc.url} target="_blank" rel="noreferrer">
              <span className="fact__label ac-label">Source · {sourceDoc.publisher}</span>
              <span className="fact__text">
                {sourceDoc.title} ({sourceDoc.date}) ↗
              </span>
            </a>
          ) : (
            <div className="fact fact--wide" title={recipe.source}>
              <span className="fact__label ac-label">Source</span>
              <span className="fact__text">{sourceShort}</span>
            </div>
          )}
        </aside>

        <div className="pre-start__body">
      {bw && <ChemistryGuide guide={bw} />}
      {!bw && (recipe.guide?.mixing || recipe.guide?.notes) && (
        <section className="howto" aria-label="Before you start">
          <ol className="howto__list">
            {recipe.guide.mixing && (
              <li className="howto__item">
                <h3 className="howto__h">Mix the chemistry</h3>
                <ul className="howto__bullets">
                  {recipe.guide.mixing.map((m) => (
                    <li key={m}>{m}</li>
                  ))}
                </ul>
              </li>
            )}
            {recipe.guide.notes && (
              <li className="howto__item">
                <h3 className="howto__h">From the kit's sheet</h3>
                <ul className="howto__bullets">
                  {recipe.guide.notes.map((m) => (
                    <li key={m}>{m}</li>
                  ))}
                </ul>
              </li>
            )}
          </ol>
        </section>
      )}
      {(bw || recipe.guide?.mixing || recipe.guide?.notes) && <h3 className="pre-start__steps-h ac-label">The process</h3>}
      <ol className="pre-start__steps">
        {steps.map((step, i) => (
          <li key={step.id} className="pre-start__step">
            <span className="step-num" style={{ background: `var(${step.colorVar})` }}>
              {String(i + 1).padStart(2, '0')}
            </span>
            <div className="pre-start__step-body">
              <div className="pre-start__step-row">
                <span className="pre-start__step-label">{step.label}</span>
                {step.editable ? (
                  <label className="pre-start__time-edit ac-label">
                    <input
                      type="number"
                      min={1}
                      aria-label={`${step.label} minutes`}
                      value={Math.floor(step.seconds / 60)}
                      onChange={(e) => {
                        const min = Number(e.target.value) || 0;
                        updateSeconds(step.id, min * 60 + (step.seconds % 60));
                      }}
                    />
                    m
                    <input
                      type="number"
                      min={0}
                      max={59}
                      aria-label={`${step.label} seconds`}
                      value={step.seconds % 60}
                      onChange={(e) => {
                        const sec = Number(e.target.value) || 0;
                        updateSeconds(step.id, Math.floor(step.seconds / 60) * 60 + sec);
                      }}
                    />
                    s
                  </label>
                ) : step.agitation.kind === 'fill-wash' ? (
                  <span className="pre-start__time">{step.agitation.rounds.length} rounds</span>
                ) : (
                  <span className="pre-start__time">{formatTime(step.seconds)}</span>
                )}
              </div>
              {step.note && <p className="pre-start__note">{step.note}</p>}
            </div>
          </li>
        ))}
      </ol>

      <button
        type="button"
        className="btn btn--primary btn--big"
        onClick={() => {
          // Unlock sound inside the tap itself — phones only allow it during a user gesture.
          primeAudio();
          onStart(steps, recipe);
        }}
      >
        Start development
      </button>
        </div>
      </div>
    </div>
  );
}
