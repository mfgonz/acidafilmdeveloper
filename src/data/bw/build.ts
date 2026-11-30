import type { Recipe } from '../types';
import type { Film } from '../films';
import { BW_TIMES } from './times';
import { DEVELOPERS, developerOrder } from './developers';
import { SOURCES, OTHER_MAKER_CAVEAT } from './sources';
import { AGITATIONS, METHOD_LABEL, processSteps, type KodakFix } from './methods';
import type { AgitationId, DeveloperId, Method, SourceId } from './types';

export interface EiTime {
  ei: number;
  /** Time used by default: the published time, or the middle of a published range. */
  seconds: number;
  /** Published range (lower = softer, upper = more contrast), when the maker gives one. */
  range?: [number, number];
  sourceId: SourceId;
  agitation?: AgitationId;
}

export interface DilutionOption {
  dilution: string;
  label: string;
  /** Every EI with a published time, low to high. */
  times: EiTime[];
  /** The EI to offer first: the film's box speed, or the closest published one. */
  defaultEi: number;
}

export interface DeveloperGroup {
  developerId: DeveloperId;
  name: string;
  brand: string;
  dilutions: DilutionOption[];
}

const toSeconds = (t: string) => {
  const [m, s] = t.split(':').map(Number);
  return m * 60 + s;
};

/** "7:00" → 420; "7:00-8:00" → middle of the range, plus the range itself. */
function parseTime(t: string): { seconds: number; range?: [number, number] } {
  if (!t.includes('-')) return { seconds: toSeconds(t) };
  const [a, b] = t.split('-').map(toSeconds);
  return { seconds: Math.round((a + b) / 2 / 15) * 15, range: [a, b] };
}

const KODAK_FILMS = new Set(['trix-400', 'tmax-100', 'tmax-400', 'tmax-p3200']);
/** KODAK Rapid Fixer range printed on each Kodak film sheet. */
const KODAK_FIX: Record<string, KodakFix> = {
  'trix-400': { minMinutes: 2, maxMinutes: 4 },
  'tmax-100': { minMinutes: 3, maxMinutes: 5 },
  'tmax-400': { minMinutes: 3, maxMinutes: 5 },
};
const DILUTION_ORDER = ['stock', 'B', 'D', 'E', 'A', '1+1', '1+2', '1+3', '1+4', '1+7', '1+9', '1+10', '1+12', '1+14', '1+15', '1+25', '1+31', '1+47', '1+50', '1+100'];

function closestEi(eis: number[], target: number): number {
  return eis.reduce((best, ei) => (Math.abs(Math.log(ei / target)) < Math.abs(Math.log(best / target)) ? ei : best), eis[0]);
}

/** All verified developers for a film, grouped, the film maker's chemistry first. */
export function developerGroupsFor(film: Film): DeveloperGroup[] {
  const rows = BW_TIMES.filter((r) => r[0] === film.id);
  const order = developerOrder(film.maker);
  const groups: DeveloperGroup[] = [];
  for (const devId of order) {
    const devRows = rows.filter((r) => r[1] === devId);
    if (!devRows.length) continue;
    const dils = [...new Set(devRows.map((r) => r[2]))].sort((a, b) => DILUTION_ORDER.indexOf(a) - DILUTION_ORDER.indexOf(b));
    const dev = DEVELOPERS[devId];
    groups.push({
      developerId: devId,
      name: dev.name,
      brand: dev.brand,
      dilutions: dils.map((dil) => {
        const times = devRows
          .filter((r) => r[2] === dil)
          .map((r) => ({ ei: r[3], ...parseTime(r[4]), sourceId: r[5], agitation: r[6] }))
          .sort((a, b) => a.ei - b.ei);
        return {
          dilution: dil,
          label: dev.dilutions[dil]?.label ?? dil,
          times,
          defaultEi: closestEi(times.map((t) => t.ei), film.iso),
        };
      }),
    });
  }
  return groups;
}

const fmt = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

export interface BwGuide {
  filmId: string;
  filmName: string;
  developerId: DeveloperId;
  developerName: string;
  dilution: string;
  dilutionLabel: string;
  ei: number;
  boxSpeed: number;
  eiOptions: { ei: number; seconds: number }[];
  /** Published range for this EI (lower = softer, upper = more contrast). */
  range?: [number, number];
  form: string;
  prepare: string[];
  storage?: string;
  mix: string;
  parts?: [number, number];
  partName?: string;
  use: string;
  method: Method;
  methodLabel: string;
  agitation: string;
  warnings: string[];
  source: { title: string; publisher: string; date: string; url: string };
}

/** A ready-to-run recipe for one film × developer × dilution × EI, with its how-to. */
export function buildBwRecipe(film: Film, developerId: DeveloperId, dilution: string, ei: number): Recipe | null {
  const group = developerGroupsFor(film).find((g) => g.developerId === developerId);
  const option = group?.dilutions.find((d) => d.dilution === dilution);
  const time = option?.times.find((t) => t.ei === ei);
  if (!group || !option || !time) return null;

  const dev = DEVELOPERS[developerId];
  const dil = dev.dilutions[dilution];
  const source = SOURCES[time.sourceId];
  const method = source.method;
  const agitationId = time.agitation ?? source.agitation;

  const warnings: string[] = [];
  if (time.range) {
    warnings.push(
      `${source.publisher} gives a range of ${fmt(time.range[0])}–${fmt(time.range[1])}: the shorter time gives softer contrast, the longer more contrast. The timer starts at the middle; change it with the Contrast buttons.`,
    );
  }
  if ((time.range ? time.range[0] : time.seconds) < 300) {
    warnings.push('Under 5 minutes: Kodak and Ilford both warn that very short times can develop unevenly. Keep the temperature exact.');
  }
  if (ei > film.iso) {
    const stops = Math.round(Math.log2(ei / film.iso) * 10) / 10;
    warnings.push(`Push: this time is for film exposed at EI ${ei} (${stops} stop${stops === 1 ? '' : 's'} over box speed). Use it only if you shot the whole roll at EI ${ei}.`);
  } else if (ei < film.iso) {
    warnings.push(`Pull / rated slower: this time is for film exposed at EI ${ei}, not box speed (${film.iso}).`);
  }
  const otherMaker =
    (method === 'ilford' && KODAK_FILMS.has(film.id)) ||
    (time.sourceId.startsWith('kentmere-') && developerId === 'd76');
  if (otherMaker) warnings.push(OTHER_MAKER_CAVEAT);

  const id = `bw:${film.id}:${developerId}:${dilution}:${ei}`;
  const filmName = `${film.maker} ${film.name}`;
  const guide: BwGuide = {
    filmId: film.id,
    filmName,
    developerId,
    developerName: dev.name,
    dilution,
    dilutionLabel: dil.label,
    ei,
    boxSpeed: film.iso,
    eiOptions: option.times.map((t) => ({ ei: t.ei, seconds: t.seconds })),
    form: dev.form,
    prepare: dev.prepare,
    storage: dev.storage,
    mix: dil.mix,
    parts: dil.parts,
    partName: dil.partName,
    use: dil.use,
    method,
    methodLabel: METHOD_LABEL[method],
    agitation: AGITATIONS[agitationId].text,
    range: time.range,
    warnings,
    source: { title: source.title, publisher: source.publisher, date: source.date, url: source.url },
  };

  return {
    id,
    process: 'BW',
    brand: dev.brand,
    name: `${filmName} · ${dev.name} ${dil.label}`,
    chemistry: `${dev.name} · ${dil.label}`,
    tempF: 68,
    tempC: 20,
    source: `${source.publisher}: ${source.title} (${source.date})`,
    steps: processSteps(method, time.seconds, {
      idPrefix: id,
      kodakFix: method === 'kodak' ? KODAK_FIX[film.id] : undefined,
      agitation: agitationId,
    }),
    bw: guide,
  };
}
