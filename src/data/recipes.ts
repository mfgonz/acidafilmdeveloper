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
];

export function findRecipe(id: string): Recipe | undefined {
  return RECIPES.find((r) => r.id === id);
}

export function cloneRecipeSteps(recipe: Recipe): DevStep[] {
  return recipe.steps.map((s) => ({ ...s, agitation: { ...s.agitation } as AgitationScheme }));
}
