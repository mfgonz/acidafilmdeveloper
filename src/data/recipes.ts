import type { AgitationScheme, DevStep, Recipe } from './types';
import { AGITATION_TEXT, processSteps } from './bw/methods';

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
    chemistry: 'Kodak Flexicolor',
    tempF: 102,
    tempC: 38.9,
    source: 'Kodak Flexicolor process, adapted for small-tank home use at 102°F',
    filmNotes: 'Any C-41 color negative film: Kodak Gold 200, Portra 160/400/800, UltraMax 400, Ektar 100, Fujicolor C200/200, Lomography 400/800, etc.',
    steps: [
      step({ label: 'Developer', seconds: 195, agitation: cycle(30, 5, 30), colorVar: '--limon', note: 'Continuous agitation for the first 30s, then 5s every 30s.' }),
      step({ label: 'Bleach', seconds: 390, agitation: cycle(0, 5, 30), colorVar: '--rosa', note: '5s agitation every 30s.' }),
      step({ label: 'Fix', seconds: 390, agitation: cycle(0, 5, 30), colorVar: '--agua', note: '5s agitation every 30s.' }),
      step({ label: 'Wash', seconds: 195, agitation: none, colorVar: '--hueso', note: 'Running water, no agitation needed.' }),
      step({ label: 'Stabilizer / Final Rinse', seconds: 60, agitation: cont, colorVar: '--arena', note: 'Agitate continuously.' }),
    ],
  },
  {
    id: 'c41-unicolor',
    process: 'C41',
    brand: 'Unicolor',
    name: 'Unicolor C-41 Powder Kit (K-2)',
    chemistry: 'Unicolor C-41 powder',
    tempF: 102,
    tempC: 38.9,
    source: 'Unicolor K-2 C-41 powder kit instructions (Photo Systems, rev. 4/07), hand tank: developer 3.5 min at 102°F, blix 6.5 min at 95–105°F, wash 3 min, stabilizer ½–1 min',
    filmNotes: 'Any C-41 color negative film, plus chromogenic B&W films (e.g. Ilford XP2) at ISO 100–400.',
    steps: [
      step({ label: 'Pre-soak', seconds: 60, agitation: none, colorVar: '--hueso', note: '1 min at 102°F, no agitation. Pour out.' }),
      step({ label: 'Developer', seconds: 210, agitation: cycle(10, 5, 30), colorVar: '--limon', note: '3:30 at 102°F, per the Unicolor sheet. Continuous for the first 10s, then 4 inversions every 30s.' }),
      step({ label: 'Blix', seconds: 390, agitation: cycle(10, 5, 30), colorVar: '--rosa', note: '6:30 at 95–105°F. Same agitation as the developer. Room light OK after this step.' }),
      step({ label: 'Wash', seconds: 180, agitation: none, colorVar: '--hueso', note: 'Running water at 95–105°F.' }),
      step({ label: 'Stabilizer', seconds: 60, agitation: cycle(15, 0, 60), colorVar: '--arena', note: '½ to 1 min at room temperature. Agitate for the first 15s only.' }),
    ],
  },
  {
    id: 'c41-cinestill',
    process: 'C41',
    brand: 'CineStill',
    name: 'CineStill Cs41 2-Bath Kit',
    chemistry: 'CineStill Cs41',
    tempF: 102,
    tempC: 38.9,
    source: 'CineStill Cs41 kit instructions, 102°F',
    filmNotes: 'Any C-41 color negative film, including remjet-free CineStill 50D/800T. (Standard CineStill 800T/50D with remjet backing needs a pre-bath remjet removal step not covered here.)',
    steps: [
      step({ label: 'Developer', seconds: 210, agitation: cycle(30, 5, 30), colorVar: '--limon', note: 'Continuous agitation for the first 30s, then 5s every 30s.' }),
      step({ label: 'Blix', seconds: 480, agitation: cycle(0, 5, 30), colorVar: '--rosa', note: '5s agitation every 30s.' }),
      step({ label: 'Wash', seconds: 300, agitation: none, colorVar: '--hueso', note: 'Running water (or 2x1min stabilizer baths if no running water).' }),
      step({ label: 'Final Stabilizer', seconds: 60, agitation: cont, colorVar: '--arena', note: 'Agitate continuously.' }),
    ],
  },
  {
    id: 'c41-tetenal',
    process: 'C41',
    brand: 'Tetenal',
    name: 'Tetenal Colortec C-41 (3-bath)',
    chemistry: 'Tetenal Colortec C-41',
    tempF: 100,
    tempC: 38,
    source: 'Tetenal Colortec C-41 3-bath kit instructions, 38°C',
    filmNotes: 'Any C-41 color negative film: Kodak Gold 200, Portra 160/400/800, UltraMax 400, Ektar 100, Fujicolor C200/200, Lomography 400/800, etc.',
    steps: [
      step({ label: 'Developer', seconds: 195, agitation: cycle(30, 5, 30), colorVar: '--limon', note: 'Continuous agitation for the first 30s, then 5s every 30s.' }),
      step({ label: 'Bleach', seconds: 240, agitation: cycle(0, 5, 30), colorVar: '--rosa', note: '5s agitation every 30s.' }),
      step({ label: 'Fixer', seconds: 240, agitation: cycle(0, 5, 30), colorVar: '--agua', note: '5s agitation every 30s.' }),
      step({ label: 'Rinse', seconds: 60, agitation: none, colorVar: '--hueso', note: 'Brief rinse before stabilizer.' }),
      step({ label: 'Stabilizer', seconds: 60, agitation: cont, colorVar: '--arena', note: 'Agitate continuously.' }),
    ],
  },

  {
    id: 'c41-arista-powder',
    process: 'C41',
    brand: 'Arista',
    name: 'Arista C-41 Powder Kit',
    chemistry: 'Arista C-41 powder',
    tempF: 102,
    tempC: 38.9,
    source: 'Arista C-41 powder kit instructions (Freestyle, rev. 2023.06): developer 3.5 min at 102°F, blix 6.5 min at 95–105°F, running-water wash 3 min. Stabilizer time not confirmed — check your sheet',
    filmNotes: 'Any C-41 color negative film: Kodak Gold 200, Portra 160/400/800, UltraMax 400, Ektar 100, Fujicolor 200/400, CineStill 400D/800T, Lomography 400/800, etc.',
    steps: [
      step({ label: 'Pre-soak', seconds: 60, agitation: cont, colorVar: '--hueso', note: 'Water at 102°F to bring the tank up to temperature. Agitate gently, then pour out.' }),
      step({ label: 'Developer', seconds: 210, agitation: cycle(30, 5, 30), colorVar: '--limon', note: '3:30 at 102°F, per the Arista sheet. Continuous agitation for the first 30s, then 5s every 30s.' }),
      step({ label: 'Blix', seconds: 390, agitation: cycle(0, 5, 30), colorVar: '--rosa', note: '6:30 at 95–105°F. 5s agitation every 30s.' }),
      step({ label: 'Wash', seconds: 180, agitation: none, colorVar: '--hueso', note: 'Running water at 95–105°F.' }),
      step({ label: 'Stabilizer', seconds: 60, editable: true, agitation: cont, colorVar: '--arena', note: 'Time not confirmed from the sheet — set it to your kit’s instructions, or skip this step if your kit has no stabilizer.' }),
    ],
  },

  // ---------------- B&W ----------------
  // Verified film × developer times are generated from the makers' datasheets (see src/data/bw/).
  // These two are only for films with no published time: same processing method, your own time.
  {
    id: 'bw-kodak-method',
    process: 'BW',
    brand: 'Kodak',
    name: 'Kodak method — your own time',
    chemistry: 'Kodak method · set your time',
    tempF: 68,
    tempC: 20,
    source: "Kodak's small-tank method (F-4017): no published time for this film, so enter the time from your film's datasheet",
    filmNotes: 'For any B&W film without a verified time here. Enter the developing time from your film or developer datasheet.',
    steps: processSteps('kodak', 420, {
      idPrefix: 'bw-kodak-method',
      editableDev: true,
      devNote: `Enter the time from your film's datasheet. ${AGITATION_TEXT.kodak}`,
    }),
  },
  {
    id: 'bw-ilford-method',
    process: 'BW',
    brand: 'Ilford',
    name: 'Ilford method — your own time',
    chemistry: 'Ilford method · set your time',
    tempF: 68,
    tempC: 20,
    source: "Ilford's spiral-tank method (technical information sheets): no published time for this film, so enter the time from your film's datasheet",
    filmNotes: 'For any B&W film without a verified time here. Enter the developing time from your film or developer datasheet.',
    steps: processSteps('ilford', 420, {
      idPrefix: 'bw-ilford-method',
      editableDev: true,
      devNote: `Enter the time from your film's datasheet. ${AGITATION_TEXT.ilford}`,
    }),
  },
];

export function findRecipe(id: string): Recipe | undefined {
  return RECIPES.find((r) => r.id === id);
}

export function cloneRecipeSteps(recipe: Recipe): DevStep[] {
  return recipe.steps.map((s) => ({ ...s, agitation: { ...s.agitation } as AgitationScheme }));
}
