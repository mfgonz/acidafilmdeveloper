import type { AgitationScheme, DevStep, Recipe } from './types';

const cont: AgitationScheme = { kind: 'continuous' };
const none: AgitationScheme = { kind: 'none' };

function cycle(initialSeconds: number, agitateSeconds: number, cycleSeconds: number): AgitationScheme {
  return { kind: 'cycle', initialSeconds, agitateSeconds, cycleSeconds };
}

let uid = 0;
function step(partial: Omit<DevStep, 'id'>): DevStep {
  uid += 1;
  return { id: `step-${uid}`, ...partial };
}

export const RECIPES: Recipe[] = [
  // ---------------- C41 ----------------
  {
    id: 'c41-kodak-flexicolor',
    process: 'C41',
    brand: 'Kodak',
    name: 'Kodak Flexicolor (home tank)',
    tempF: 102,
    tempC: 38.9,
    source: 'Kodak Flexicolor process, adapted for small-tank home use at 102°F',
    filmNotes: 'Any C-41 color negative film: Kodak Gold 200, Portra 160/400/800, UltraMax 400, Ektar 100, Fujicolor C200/200, Lomography 400/800, etc.',
    steps: [
      step({ label: 'Developer', seconds: 195, agitation: cycle(30, 5, 30), colorVar: '--color-peach', note: 'Continuous agitation for the first 30s, then 5s every 30s.' }),
      step({ label: 'Bleach', seconds: 390, agitation: cycle(0, 5, 30), colorVar: '--color-lime', note: '5s agitation every 30s.' }),
      step({ label: 'Fix', seconds: 390, agitation: cycle(0, 5, 30), colorVar: '--color-sky', note: '5s agitation every 30s.' }),
      step({ label: 'Wash', seconds: 195, agitation: none, colorVar: '--color-lavender', note: 'Running water, no agitation needed.' }),
      step({ label: 'Stabilizer / Final Rinse', seconds: 60, agitation: cont, colorVar: '--color-peach-pale', note: 'Agitate continuously.' }),
    ],
  },
  {
    id: 'c41-unicolor',
    process: 'C41',
    brand: 'Unicolor',
    name: 'Unicolor C-41 Powder Kit',
    tempF: 102,
    tempC: 38.9,
    source: 'Unicolor C-41 powder kit instructions, 102°F',
    filmNotes: 'Any C-41 color negative film: Kodak Gold 200, Portra 160/400/800, UltraMax 400, Ektar 100, Fujicolor C200/200, Lomography 400/800, etc.',
    steps: [
      step({ label: 'Developer', seconds: 195, agitation: cycle(30, 5, 30), colorVar: '--color-peach', note: 'Continuous agitation for the first 30s, then 5s every 30s.' }),
      step({ label: 'Blix', seconds: 480, agitation: cycle(0, 5, 30), colorVar: '--color-rust', note: '5s agitation every 30s.' }),
      step({ label: 'Wash', seconds: 180, agitation: none, colorVar: '--color-lavender', note: 'Running water, no agitation needed.' }),
      step({ label: 'Stabilizer', seconds: 60, agitation: cont, colorVar: '--color-peach-pale', note: 'Agitate continuously.' }),
    ],
  },
  {
    id: 'c41-cinestill',
    process: 'C41',
    brand: 'CineStill',
    name: 'CineStill Cs41 2-Bath Kit',
    tempF: 102,
    tempC: 38.9,
    source: 'CineStill Cs41 kit instructions, 102°F',
    filmNotes: 'Any C-41 color negative film, including remjet-free CineStill 50D/800T. (Standard CineStill 800T/50D with remjet backing needs a pre-bath remjet removal step not covered here.)',
    steps: [
      step({ label: 'Developer', seconds: 210, agitation: cycle(30, 5, 30), colorVar: '--color-peach', note: 'Continuous agitation for the first 30s, then 5s every 30s.' }),
      step({ label: 'Blix', seconds: 480, agitation: cycle(0, 5, 30), colorVar: '--color-rust', note: '5s agitation every 30s.' }),
      step({ label: 'Wash', seconds: 300, agitation: none, colorVar: '--color-lavender', note: 'Running water (or 2x1min stabilizer baths if no running water).' }),
      step({ label: 'Final Stabilizer', seconds: 60, agitation: cont, colorVar: '--color-peach-pale', note: 'Agitate continuously.' }),
    ],
  },
  {
    id: 'c41-tetenal',
    process: 'C41',
    brand: 'Tetenal',
    name: 'Tetenal Colortec C-41 (3-bath)',
    tempF: 100,
    tempC: 38,
    source: 'Tetenal Colortec C-41 3-bath kit instructions, 38°C',
    filmNotes: 'Any C-41 color negative film: Kodak Gold 200, Portra 160/400/800, UltraMax 400, Ektar 100, Fujicolor C200/200, Lomography 400/800, etc.',
    steps: [
      step({ label: 'Developer', seconds: 195, agitation: cycle(30, 5, 30), colorVar: '--color-peach', note: 'Continuous agitation for the first 30s, then 5s every 30s.' }),
      step({ label: 'Bleach', seconds: 240, agitation: cycle(0, 5, 30), colorVar: '--color-lime', note: '5s agitation every 30s.' }),
      step({ label: 'Fixer', seconds: 240, agitation: cycle(0, 5, 30), colorVar: '--color-sky', note: '5s agitation every 30s.' }),
      step({ label: 'Rinse', seconds: 60, agitation: none, colorVar: '--color-lavender', note: 'Brief rinse before stabilizer.' }),
      step({ label: 'Stabilizer', seconds: 60, agitation: cont, colorVar: '--color-peach-pale', note: 'Agitate continuously.' }),
    ],
  },

  // ---------------- B&W ----------------
  {
    id: 'bw-kodak-method',
    process: 'BW',
    brand: 'Kodak',
    name: 'Kodak-style agitation (D-76, HC-110, Xtol...)',
    tempF: 68,
    tempC: 20,
    source: "Kodak's published agitation scheme; developer time is film/dilution-specific — check a chart (e.g. the Massive Dev Chart) and adjust before starting",
    filmNotes: 'A general-purpose starting point for any panchromatic B&W film/developer combo not listed below (Kodak T-Max, Plus-X, Panatomic-X, Xtol, etc.) — set your own time and go.',
    steps: [
      step({
        label: 'Developer',
        seconds: 420,
        editable: true,
        agitation: cycle(30, 5, 30),
        colorVar: '--color-peach',
        note: 'Continuous agitation for the first 30s, then 5s every 30s. Adjust time for your film/dilution.',
      }),
      step({ label: 'Stop Bath', seconds: 30, agitation: cont, colorVar: '--color-lime', note: 'Agitate continuously.' }),
      step({
        label: 'Fixer',
        seconds: 300,
        editable: true,
        agitation: cycle(10, 5, 30),
        colorVar: '--color-sky',
        note: 'Initial 10s continuous, then 5s every 30s. Adjust for your fixer.',
      }),
      step({ label: 'Wash', seconds: 300, agitation: none, colorVar: '--color-lavender', note: 'Running water, no agitation needed.' }),
    ],
  },
  {
    id: 'bw-ilford-method',
    process: 'BW',
    brand: 'Ilford',
    name: 'Ilford-style agitation (ID-11, Ilfosol, Ilfotec, Rodinal)',
    tempF: 68,
    tempC: 20,
    source: "Ilford's published agitation scheme and archival wash method; developer time is film/dilution-specific — check a chart and adjust before starting",
    filmNotes: 'A general-purpose starting point for any panchromatic B&W film/developer combo not listed below (Pan F+, XP2, Ilfosol, Perceptol, etc.) — set your own time and go.',
    steps: [
      step({
        label: 'Developer',
        seconds: 420,
        editable: true,
        agitation: cycle(10, 5, 60),
        colorVar: '--color-peach',
        note: 'Initial 10s continuous, then 5s every 60s. Adjust time for your film/dilution.',
      }),
      step({ label: 'Stop Bath', seconds: 30, agitation: cont, colorVar: '--color-lime', note: 'Agitate continuously.' }),
      step({
        label: 'Fixer',
        seconds: 300,
        editable: true,
        agitation: cycle(10, 5, 30),
        colorVar: '--color-sky',
        note: 'Initial 10s continuous, then 5s every 30s. Adjust for your fixer.',
      }),
      step({
        label: 'Ilford Wash (fill & invert)',
        seconds: 0,
        agitation: { kind: 'fill-wash', rounds: [
          { fills: 1, inversions: 5 },
          { fills: 1, inversions: 10 },
          { fills: 1, inversions: 20 },
        ] },
        colorVar: '--color-lavender',
        note: 'Fill with water at process temp and invert the given number of times, then empty, for each round.',
      }),
    ],
  },

  // ---------------- B&W: named film + developer combos ----------------
  {
    id: 'bw-trix-d76-stock',
    process: 'BW',
    brand: 'Kodak',
    name: 'Tri-X 400 in D-76 (stock)',
    tempF: 68,
    tempC: 20,
    source: 'Kodak Tri-X 400 datasheet F-4017 — D-76 undiluted, small tank, 30s agitation interval',
    filmNotes: 'Kodak Professional Tri-X 400 (400TX) at box speed ISO 400.',
    steps: [
      step({ label: 'Developer', seconds: 405, editable: true, agitation: cycle(30, 5, 30), colorVar: '--color-peach', note: '6:45 per Kodak datasheet. Continuous agitation for the first 30s, then 5s every 30s.' }),
      step({ label: 'Stop Bath', seconds: 30, agitation: cont, colorVar: '--color-lime', note: 'Agitate continuously.' }),
      step({ label: 'Fixer', seconds: 300, editable: true, agitation: cycle(10, 5, 30), colorVar: '--color-sky', note: 'Initial 10s continuous, then 5s every 30s. Adjust for your fixer.' }),
      step({ label: 'Wash', seconds: 300, agitation: none, colorVar: '--color-lavender', note: 'Running water, no agitation needed.' }),
    ],
  },
  {
    id: 'bw-trix-d76-11',
    process: 'BW',
    brand: 'Kodak',
    name: 'Tri-X 400 in D-76 (1+1)',
    tempF: 68,
    tempC: 20,
    source: 'Kodak Tri-X 400 datasheet F-4017 — D-76 diluted 1+1, small tank, 30s agitation interval',
    filmNotes: 'Kodak Professional Tri-X 400 (400TX) at box speed ISO 400.',
    steps: [
      step({ label: 'Developer', seconds: 585, editable: true, agitation: cycle(30, 5, 30), colorVar: '--color-peach', note: '9:45 per Kodak datasheet. Continuous agitation for the first 30s, then 5s every 30s.' }),
      step({ label: 'Stop Bath', seconds: 30, agitation: cont, colorVar: '--color-lime', note: 'Agitate continuously.' }),
      step({ label: 'Fixer', seconds: 300, editable: true, agitation: cycle(10, 5, 30), colorVar: '--color-sky', note: 'Initial 10s continuous, then 5s every 30s. Adjust for your fixer.' }),
      step({ label: 'Wash', seconds: 300, agitation: none, colorVar: '--color-lavender', note: 'Running water, no agitation needed.' }),
    ],
  },
  {
    id: 'bw-trix-hc110-b',
    process: 'BW',
    brand: 'Kodak',
    name: 'Tri-X 400 in HC-110 (Dilution B)',
    tempF: 68,
    tempC: 20,
    source: 'Kodak Tri-X 400 datasheet F-4017 — HC-110 Dilution B, small tank, 30s agitation interval',
    filmNotes: 'Kodak Professional Tri-X 400 (400TX) at box speed ISO 400. HC-110 Dilution B = 1+31 from syrup (or 1+63 from concentrate).',
    steps: [
      step({ label: 'Developer', seconds: 255, editable: true, agitation: cycle(30, 5, 30), colorVar: '--color-peach', note: '4:15 per Kodak datasheet. Continuous agitation for the first 30s, then 5s every 30s.' }),
      step({ label: 'Stop Bath', seconds: 30, agitation: cont, colorVar: '--color-lime', note: 'Agitate continuously.' }),
      step({ label: 'Fixer', seconds: 300, editable: true, agitation: cycle(10, 5, 30), colorVar: '--color-sky', note: 'Initial 10s continuous, then 5s every 30s. Adjust for your fixer.' }),
      step({ label: 'Wash', seconds: 300, agitation: none, colorVar: '--color-lavender', note: 'Running water, no agitation needed.' }),
    ],
  },
  {
    id: 'bw-trix-rodinal-50',
    process: 'BW',
    brand: 'Rodinal',
    name: 'Tri-X 400 in Rodinal (1+50)',
    tempF: 68,
    tempC: 20,
    source: 'Community consensus (Massive Dev Chart / photography forums) — no official manufacturer datasheet covers this combo; treat as a starting point and verify with a test roll',
    filmNotes: 'Kodak Professional Tri-X 400 (400TX) at box speed ISO 400, in Rodinal/Adonal 1+50.',
    steps: [
      step({ label: 'Developer', seconds: 780, editable: true, agitation: cycle(30, 5, 60), colorVar: '--color-peach', note: '~13:00, community consensus. Continuous agitation for the first 30s, then a gentler 5s every 60s (Rodinal is usually agitated less to protect acutance).' }),
      step({ label: 'Stop Bath', seconds: 30, agitation: cont, colorVar: '--color-lime', note: 'Agitate continuously.' }),
      step({ label: 'Fixer', seconds: 300, editable: true, agitation: cycle(10, 5, 30), colorVar: '--color-sky', note: 'Initial 10s continuous, then 5s every 30s. Adjust for your fixer.' }),
      step({ label: 'Wash', seconds: 300, agitation: none, colorVar: '--color-lavender', note: 'Running water, no agitation needed.' }),
    ],
  },
  {
    id: 'bw-hp5-id11-stock',
    process: 'BW',
    brand: 'Ilford',
    name: 'HP5 Plus 400 in ID-11 (stock)',
    tempF: 68,
    tempC: 20,
    source: "Ilford HP5 Plus technical datasheet — ID-11 undiluted, 20°C",
    filmNotes: 'Ilford HP5 Plus 400 at box speed ISO 400.',
    steps: [
      step({ label: 'Developer', seconds: 450, editable: true, agitation: cycle(10, 5, 60), colorVar: '--color-peach', note: '7:30 per Ilford datasheet. Initial 10s continuous, then 5s every 60s.' }),
      step({ label: 'Stop Bath', seconds: 30, agitation: cont, colorVar: '--color-lime', note: 'Agitate continuously.' }),
      step({ label: 'Fixer', seconds: 300, editable: true, agitation: cycle(10, 5, 30), colorVar: '--color-sky', note: 'Initial 10s continuous, then 5s every 30s. Adjust for your fixer.' }),
      step({
        label: 'Ilford Wash (fill & invert)',
        seconds: 0,
        agitation: { kind: 'fill-wash', rounds: [
          { fills: 1, inversions: 5 },
          { fills: 1, inversions: 10 },
          { fills: 1, inversions: 20 },
        ] },
        colorVar: '--color-lavender',
        note: 'Fill with water at process temp and invert the given number of times, then empty, for each round.',
      }),
    ],
  },
  {
    id: 'bw-hp5-id11-11',
    process: 'BW',
    brand: 'Ilford',
    name: 'HP5 Plus 400 in ID-11 (1+1)',
    tempF: 68,
    tempC: 20,
    source: "Ilford HP5 Plus technical datasheet — ID-11 diluted 1+1, 20°C",
    filmNotes: 'Ilford HP5 Plus 400 at box speed ISO 400.',
    steps: [
      step({ label: 'Developer', seconds: 780, editable: true, agitation: cycle(10, 5, 60), colorVar: '--color-peach', note: '13:00 per Ilford datasheet. Initial 10s continuous, then 5s every 60s.' }),
      step({ label: 'Stop Bath', seconds: 30, agitation: cont, colorVar: '--color-lime', note: 'Agitate continuously.' }),
      step({ label: 'Fixer', seconds: 300, editable: true, agitation: cycle(10, 5, 30), colorVar: '--color-sky', note: 'Initial 10s continuous, then 5s every 30s. Adjust for your fixer.' }),
      step({
        label: 'Ilford Wash (fill & invert)',
        seconds: 0,
        agitation: { kind: 'fill-wash', rounds: [
          { fills: 1, inversions: 5 },
          { fills: 1, inversions: 10 },
          { fills: 1, inversions: 20 },
        ] },
        colorVar: '--color-lavender',
        note: 'Fill with water at process temp and invert the given number of times, then empty, for each round.',
      }),
    ],
  },
  {
    id: 'bw-fp4-id11-stock',
    process: 'BW',
    brand: 'Ilford',
    name: 'FP4 Plus 125 in ID-11 (stock)',
    tempF: 68,
    tempC: 20,
    source: "Ilford FP4 Plus technical datasheet — ID-11 undiluted, 20°C",
    filmNotes: 'Ilford FP4 Plus 125 at box speed ISO 125.',
    steps: [
      step({ label: 'Developer', seconds: 510, editable: true, agitation: cycle(10, 5, 60), colorVar: '--color-peach', note: '8:30 per Ilford datasheet. Initial 10s continuous, then 5s every 60s.' }),
      step({ label: 'Stop Bath', seconds: 30, agitation: cont, colorVar: '--color-lime', note: 'Agitate continuously.' }),
      step({ label: 'Fixer', seconds: 300, editable: true, agitation: cycle(10, 5, 30), colorVar: '--color-sky', note: 'Initial 10s continuous, then 5s every 30s. Adjust for your fixer.' }),
      step({
        label: 'Ilford Wash (fill & invert)',
        seconds: 0,
        agitation: { kind: 'fill-wash', rounds: [
          { fills: 1, inversions: 5 },
          { fills: 1, inversions: 10 },
          { fills: 1, inversions: 20 },
        ] },
        colorVar: '--color-lavender',
        note: 'Fill with water at process temp and invert the given number of times, then empty, for each round.',
      }),
    ],
  },
  {
    id: 'bw-delta100-ddx',
    process: 'BW',
    brand: 'Ilford',
    name: 'Delta 100 in Ilfotec DD-X (1+4)',
    tempF: 68,
    tempC: 20,
    source: "Ilford Delta 100 Professional technical datasheet — Ilfotec DD-X 1+4, 20°C",
    filmNotes: 'Ilford Delta 100 Professional at box speed ISO 100.',
    steps: [
      step({ label: 'Developer', seconds: 630, editable: true, agitation: cycle(10, 5, 60), colorVar: '--color-peach', note: '10:30 per Ilford datasheet. Initial 10s continuous, then 5s every 60s.' }),
      step({ label: 'Stop Bath', seconds: 30, agitation: cont, colorVar: '--color-lime', note: 'Agitate continuously.' }),
      step({ label: 'Fixer', seconds: 300, editable: true, agitation: cycle(10, 5, 30), colorVar: '--color-sky', note: 'Initial 10s continuous, then 5s every 30s. Adjust for your fixer.' }),
      step({
        label: 'Ilford Wash (fill & invert)',
        seconds: 0,
        agitation: { kind: 'fill-wash', rounds: [
          { fills: 1, inversions: 5 },
          { fills: 1, inversions: 10 },
          { fills: 1, inversions: 20 },
        ] },
        colorVar: '--color-lavender',
        note: 'Fill with water at process temp and invert the given number of times, then empty, for each round.',
      }),
    ],
  },
];

export function findRecipe(id: string): Recipe | undefined {
  return RECIPES.find((r) => r.id === id);
}

export function cloneRecipeSteps(recipe: Recipe): DevStep[] {
  return recipe.steps.map((s) => ({ ...s, agitation: { ...s.agitation } as AgitationScheme }));
}
