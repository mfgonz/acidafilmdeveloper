import type { AgitationScheme, DevStep, OptionChoice, Recipe } from './types';
import { AGITATION_TEXT, processSteps } from './bw/methods';

const cont: AgitationScheme = { kind: 'continuous' };
const none: AgitationScheme = { kind: 'none' };

function cycle(initialSeconds: number, agitateSeconds: number, cycleSeconds: number): AgitationScheme {
  return { kind: 'cycle', initialSeconds, agitateSeconds, cycleSeconds };
}


export const RECIPES: Recipe[] = [
  // ---------------- C-41 ----------------
  // Every kit below is transcribed from its maker's current instruction sheet (Nov 2026).
  {
    id: 'c41-kodak-flexicolor',
    process: 'C41',
    brand: 'Kodak',
    name: 'Kodak Flexicolor (small batch)',
    chemistry: 'Kodak Flexicolor',
    tempF: 100,
    tempC: 37.8,
    source: 'Kodak Z-131 "Using KODAK FLEXICOLOR Chemicals", Table 3-4: Process C-41 in rotary tubes and small batch tanks, solutions used once',
    filmNotes: 'Any C-41 color negative film.',
    steps: [
      { id: 'kf-dev', label: 'Developer', seconds: 195, agitation: cont, colorVar: '--limon',
        note: '37.8 ± 0.15°C (100.0 ± 0.25°F): the tightest tolerance in the process. Kodak’s batch cycle assumes rotary (continuous) agitation, so in a hand tank keep inverting. Kodak: no warm-water pre-soak; warm the tank from the outside instead.' },
      { id: 'kf-bleach', label: 'Bleach III', seconds: 390, agitation: cont, colorVar: '--rosa',
        note: 'FLEXICOLOR Bleach III, 24–38°C (75–100°F). Lights can go on after the bleach. Kodak: bleach, fix and rinse times are minimums; longer is fine.' },
      { id: 'kf-fix', label: 'Fixer', seconds: 390, agitation: cont, colorVar: '--agua', note: 'FLEXICOLOR Fixer, 24–38°C (75–100°F).' },
      { id: 'kf-wash', label: 'Wash', seconds: 180, agitation: none, colorVar: '--hueso', note: 'Water at 24–38°C (75–100°F).' },
      { id: 'kf-stab', label: 'Stabilizer III', seconds: 90, agitation: cycle(15, 0, 60), colorVar: '--arena',
        note: 'FLEXICOLOR Stabilizer III, 24–38°C. Agitate the first 15 s only. Remove film from the reel to dry, under 43°C (110°F).' },
    ],
    guide: {
      mixing: ['Mix each solution as printed on its package (FLEXICOLOR Developer, Bleach III, Fixer, Stabilizer III need no starter for small batches).'],
      notes: [
        'Kodak: in rotary tubes and small batches, use the developer, fixer and stabilizer once, then discard. The bleach can be reused up to its capacity.',
        'Developer capacity per litre (Z-131, Table 3-3): 4 × 135-36 rolls of films like PORTRA 160 or ROYAL GOLD 200; 3 × 135-36 rolls of films like PORTRA 400 or PORTRA 800. Bleach, fixer and stabilizer: twice that.',
      ],
      source: { title: 'Using KODAK FLEXICOLOR Chemicals · Z-131 (Table 3-4)', publisher: 'Kodak Alaris', date: '2017', url: 'https://business.kodakmoments.com/sites/default/files/wysiwyg/pro/chemistry/z131.pdf' },
    },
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
      { id: 'uc-presoak', label: 'Pre-soak', seconds: 60, agitation: none, colorVar: '--hueso', note: '1 min at 102°F, no agitation. Pour out.' },
      { id: 'uc-dev', label: 'Developer', seconds: 210, agitation: cycle(10, 5, 30), colorVar: '--limon', note: '3:30 at 102°F. Continuous for the first 10 s, then 4 inversions every 30 s.' },
      { id: 'uc-blix', label: 'Blix', seconds: 390, agitation: cycle(10, 5, 30), colorVar: '--rosa', note: '6:30 at 95–105°F. Same agitation as the developer. Room light OK after this step.' },
      { id: 'uc-wash', label: 'Wash', seconds: 180, agitation: none, colorVar: '--hueso', note: 'Running water at 95–105°F.' },
      { id: 'uc-stab', label: 'Stabilizer', seconds: 60, agitation: cycle(15, 0, 60), colorVar: '--arena', note: '½ to 1 min at room temperature. Agitate for the first 15 s only.' },
    ],
    options: [
      {
        id: 'push',
        label: 'Exposed at',
        choices: [
          { label: 'Box speed', apply: {} },
          { label: 'Push +1', apply: { 'uc-dev': { factor: 1.25 } } },
          { label: 'Push +2', apply: { 'uc-dev': { factor: 1.5 } } },
        ],
        note: 'Unicolor: 1 stop under → developer ×1.25; 2 stops under → ×1.5. Chromogenic B&W at ISO 800: +40%; ISO 1600: +80%.',
      },
    ],
    guide: {
      source: { title: 'Unicolor C-41 powder kit instructions (rev. 4/07)', publisher: 'Photo Systems Inc.', date: '2007', url: 'https://www.freestylephoto.com/static/pdf/product_pdfs/unicolor/unicolor-c-41-powder-1-liter-instructions.pdf' },
    },
  },
  {
    id: 'c41-cinestill',
    process: 'C41',
    brand: 'CineStill',
    name: 'CineStill Cs41 (liquid kit)',
    chemistry: 'CineStill Cs41',
    tempF: 102,
    tempC: 39,
    source: 'CineStill Cs41 Liquid instructions, V9-26 (2026): standard steps for rotation or inversion tanks',
    filmNotes: 'Any C-41 color negative film. CineStill motion-picture stocks have their remjet removed already.',
    steps: [
      { id: 'cs-presoak', label: 'Pre-soak (optional)', seconds: 60, agitation: none, colorVar: '--hueso', note: 'Optional: 1 min of water at developer temperature, no agitation. Pour out.' },
      { id: 'cs-dev', label: 'Developer', seconds: 210, agitation: cycle(10, 5, 30), colorVar: '--limon',
        note: '102°F (39°C). Continuous for the first 10 s, then 4 inversions (or 4 lifts) every 30 s. No water bath? Heat the developer 2°F (1°C) warmer before pouring.' },
      { id: 'cs-blix', label: 'Bleach & Fix', seconds: 480, agitation: cycle(10, 5, 30), colorVar: '--rosa', note: '75–105°F (24–40°C), same agitation as the developer. Lid can come off after this step.' },
      { id: 'cs-wash', label: 'Wash', seconds: 180, agitation: none, colorVar: '--hueso', note: '75–105°F (24–40°C): running water, or fill and empty the tank 7 times.' },
      { id: 'cs-stab', label: 'Stabilizer (optional)', seconds: 60, agitation: cycle(15, 0, 60), colorVar: '--arena', note: 'Optional final rinse, ½–1 min at room temperature. Agitate the first 15 s. Dry below 140°F (60°C).' },
    ],
    options: [
      {
        id: 'push',
        label: 'Exposed at',
        choices: [
          { label: 'Box speed', apply: {} },
          { label: 'Push +1', apply: { 'cs-dev': { factor: 1.3 } } },
          { label: 'Push +2', apply: { 'cs-dev': { factor: 1.75 } } },
          { label: 'Push +3', apply: { 'cs-dev': { factor: 2.5 } } },
          { label: 'Pull −1', apply: { 'cs-dev': { seconds: 165 } } },
        ],
        note: 'CineStill at 102°F: push +1 ×1.30, +2 ×1.75, +3 ×2.50; pull −1 = 2:45. Don’t push with reused developer.',
      },
      {
        id: 'reuse',
        label: 'Rolls already developed in this quart',
        choices: [0, 2, 4, 6, 8].map((n): OptionChoice => ({ label: n === 0 ? 'Fresh' : String(n), apply: n === 0 ? {} : { 'cs-dev': { factor: 1 + 0.02 * n } } })),
        note: 'CineStill: combine used and unused developer back to 1 quart and add 2% per roll already developed (pint: 4%, gallon: 0.5%). Blix time doesn’t change.',
      },
    ],
    guide: {
      mixing: [
        'Developer, 1 quart: start with 20 oz (591 mL) of water at 120°F (49°C), then add Part A (8 oz / 237 mL), Part B (2 oz / 59 mL) and Part C (2 oz / 59 mL), stirring after each.',
        'Bleach & Fix, 1 quart: start with 20 oz (591 mL) of water at 125°F (52°C), then add Part A (8 oz), Part B (2 oz) and Part C (2 oz), stirring after each.',
        'Temper the tank and chemicals in a water bath to hold temperature.',
      ],
      source: { title: 'Cs41 Liquid Instructions V9-26', publisher: 'CineStill', date: '2026', url: 'https://cdn.shopify.com/s/files/1/0339/5113/files/2026_Cs41_Liquid_Instruction_V9-26_Web.pdf' },
    },
  },
  {
    id: 'c41-tetenal',
    process: 'C41',
    brand: 'Tetenal',
    name: 'Tetenal Colortec C-41 (rapid kit)',
    chemistry: 'Tetenal Colortec C-41',
    tempF: 100,
    tempC: 38,
    source: 'TETENAL COLORTEC C-41 Rapid Negative Kit data sheet: standard rotary development at 38°C/100°F',
    filmNotes: 'Any C-41 color negative film.',
    steps: [
      { id: 'tt-preheat', label: 'Pre-heat tank', seconds: 300, agitation: none, colorVar: '--hueso', note: '5 min at 100 ± 0.5°F (38°C). Tetenal pre-heats the developer drum; in a hand tank, warm it in the water bath.' },
      { id: 'tt-dev', label: 'Colour developer', seconds: 195, agitation: cont, colorVar: '--limon', note: '100 ± 1°F (38 ± 0.5°C). Tetenal’s times are for rotary (continuous) agitation.' },
      { id: 'tt-blix', label: 'Bleach fix', seconds: 240, agitation: cont, colorVar: '--rosa', note: '100 ± 3°F. Bleach-fix and rinse times are minimums and can run up to 50% longer.' },
      { id: 'tt-rinse', label: 'Rinse', seconds: 180, agitation: none, colorVar: '--hueso', note: '86–104°F flowing water, or change the water every 30 s.' },
      { id: 'tt-stab', label: 'Stabiliser', seconds: 60, agitation: none, colorVar: '--arena', note: '68–104°F, 1 min. Can even be done days later.' },
    ],
    options: [
      {
        id: 'reuse',
        label: 'Films through this litre',
        choices: [
          { label: '1–4', apply: {} },
          { label: '5–8', apply: { 'tt-dev': { seconds: 210 }, 'tt-blix': { seconds: 360 } } },
          { label: '9–12', apply: { 'tt-dev': { seconds: 225 }, 'tt-blix': { seconds: 600 } } },
          { label: '13–16', apply: { 'tt-dev': { seconds: 240 }, 'tt-blix': { seconds: 900 } } },
        ],
        note: 'Tetenal, per litre: developer 3:15 / 3:30 / 3:45 / 4:00 and bleach-fix 4:00 / 6:00 / 10:00 / 15:00 as more films go through. Mostly ISO 400+? Tetenal recommends only three runs per litre of developer.',
      },
    ],
    guide: {
      notes: ['Tetenal designed this kit for rotary processing. If development is uneven, increase rotation and/or pre-wash the film 2 min at process temperature.'],
      source: { title: 'TETENAL COLORTEC C-41 Rapid Negative Kit data sheet', publisher: 'Tetenal (MACO)', date: '2014', url: 'https://www.macodirect.de/media/pdf/1d/e0/01/TCC11K_datenblatt_e.pdf' },
    },
  },
  {
    id: 'c41-arista-powder',
    process: 'C41',
    brand: 'Arista',
    name: 'Arista C-41 Powder Kit',
    chemistry: 'Arista C-41 powder',
    tempF: 102,
    tempC: 38.9,
    source: 'Arista powder C-41 instructions (Freestyle, 2023.06): hand tank or dip & dunk',
    filmNotes: 'Any C-41 color negative film, plus chromogenic B&W films.',
    steps: [
      { id: 'ar-presoak', label: 'Pre-soak', seconds: 60, agitation: none, colorVar: '--hueso', note: '1 min at 102°F, no agitation. Keep the tank partly submerged in a hot water bath.' },
      { id: 'ar-dev', label: 'Developer', seconds: 210, agitation: cycle(10, 5, 30), colorVar: '--limon', note: '102°F. Continuous for the first 10 s, then 4 inversion cycles (or 4 lifts) every 30 s.' },
      { id: 'ar-blix', label: 'Blix', seconds: 390, agitation: cycle(10, 5, 30), colorVar: '--rosa', note: '95–105°F, same agitation as the developer. Lid can come off after this step.' },
      { id: 'ar-wash', label: 'Wash', seconds: 180, agitation: none, colorVar: '--hueso', note: 'Running water at 95–105°F. Then dry below 140°F. (This kit has no stabilizer step.)' },
    ],
    options: [
      {
        id: 'push',
        label: 'Exposed at',
        choices: [
          { label: 'Box speed', apply: {} },
          { label: 'Push +1', apply: { 'ar-dev': { factor: 1.25 } } },
          { label: 'Push +2', apply: { 'ar-dev': { factor: 1.5 } } },
        ],
        note: 'Arista: 1 stop under → developer ×1.25; 2 stops under → ×1.5. Chromogenic B&W at ISO 800: +40%; ISO 1600: +80%.',
      },
    ],
    guide: {
      mixing: [
        'Developer: 800 mL of water at 110°F (43.5°C); stirring, add the Developer packet; top up to 1000 mL.',
        'Blix: 800 mL of water at 110°F; stirring, add Blix A, then Blix B; top up to 1000 mL. It cools as it dissolves (endothermic): that’s normal.',
      ],
      source: { title: 'Arista powder C-41 instructions (2023.06)', publisher: 'Freestyle Photographic', date: '2023', url: 'https://www.freestylephoto.com/static/pdf/product_pdf/arista/Arista-powder-C41_Instructions_-_2023.06.pdf' },
    },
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
