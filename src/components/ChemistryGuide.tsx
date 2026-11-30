import { useState } from 'react';
import type { BwGuide } from '../data/bw/build';

const TANK_KEY = 'devtimer-tank-ml-v1';

function loadTank(): number {
  try {
    const v = Number(window.localStorage.getItem(TANK_KEY));
    return v > 0 ? v : 500;
  } catch {
    return 500;
  }
}

/** Rounds a measured amount the way you'd pour it: 0.5 mL steps under 20 mL, whole mL above. */
function pour(ml: number): string {
  return ml < 20 ? String(Math.round(ml * 2) / 2) : String(Math.round(ml));
}

function MixCalculator({ parts, partName }: { parts: [number, number]; partName: string }) {
  const [tank, setTank] = useState(loadTank);
  const [a, b] = parts;
  const devMl = (tank * a) / (a + b);
  return (
    <div className="mixcalc">
      <label className="mixcalc__tank ac-label">
        Your tank
        <input
          type="number"
          inputMode="numeric"
          min={50}
          step={10}
          value={tank}
          aria-label="Tank volume in millilitres"
          onChange={(e) => {
            const v = Math.max(0, Number(e.target.value) || 0);
            setTank(v);
            try {
              if (v > 0) window.localStorage.setItem(TANK_KEY, String(v));
            } catch {
              /* not remembered, still works */
            }
          }}
        />
        mL
      </label>
      {tank > 0 && (
        <p className="mixcalc__out">
          <span className="mixcalc__amt">{pour(devMl)} mL</span> {partName} + <span className="mixcalc__amt">{pour(tank - devMl)} mL</span> water
        </p>
      )}
    </div>
  );
}

export function ChemistryGuide({ guide }: { guide: BwGuide }) {
  return (
    <section className="howto" aria-label="How to use this chemistry">
      {guide.warnings.map((w) => (
        <p key={w} className="howto__warn">
          {w}
        </p>
      ))}

      <ol className="howto__list">
        <li className="howto__item">
          <h3 className="howto__h">Make the developer</h3>
          <p className="howto__form ac-label">{guide.form}</p>
          <ul className="howto__bullets">
            {guide.prepare.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ul>
          {guide.storage && <p className="howto__small">{guide.storage}</p>}
        </li>

        <li className="howto__item">
          <h3 className="howto__h">Working solution · {guide.dilutionLabel}</h3>
          <p>{guide.mix}</p>
          {guide.parts && <MixCalculator parts={guide.parts} partName={guide.partName ?? 'developer'} />}
          <p className="howto__small">{guide.use}</p>
        </li>

        <li className="howto__item">
          <h3 className="howto__h">Agitation · {guide.method === 'kodak' ? 'Kodak method' : 'Ilford method'}</h3>
          <p>{guide.agitation}</p>
          <p className="howto__small">All solutions at 20°C / 68°F. The timer below follows this method step by step.</p>
        </li>
      </ol>
    </section>
  );
}
