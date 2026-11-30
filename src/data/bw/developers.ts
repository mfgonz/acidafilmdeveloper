import type { Developer, DeveloperId } from './types';

/*
 * How to make and use each developer, from the maker's own technical sheets:
 * Kodak J-78 (D-76), J-109 (XTOL), J-24 (HC-110), J-86 (T-MAX Developer);
 * Ilford PERCEPTOL/ID-11/MICROPHEN (Aug 2024), ILFOTEC HC (Feb 2025), ILFOTEC DD-X (Aug 2019).
 * Nothing here is generic advice: if a sheet doesn't say it, it isn't here.
 */

const ILFORD_POWDER_PREPARE = [
  'Use whole packs only — never part of a bag.',
  'Dissolve Part A (the smaller bag) in about ¾ of the final volume of water at about 40°C / 104°F.',
  'Keep stirring while slowly adding Part B (the larger bag) until no more dissolves. A few undissolved grains are normal.',
  'Top up with cold water to the final volume on the carton and stir.',
  'Let it cool to 20°C / 68°F before use.',
];

const oneShot = (what: string, water: number, partName = 'stock') => ({
  label: `1+${water}`,
  mix: `1 part ${what} + ${water} part${water === 1 ? '' : 's'} water, mixed just before use.`,
  parts: [1, water] as [number, number],
  partName,
  use: 'One-shot: use once, then discard.',
});

export const DEVELOPERS: Record<DeveloperId, Developer> = {
  d76: {
    id: 'd76',
    brand: 'Kodak',
    name: 'Kodak D-76',
    form: 'Powder → stock solution',
    prepare: [
      'Mix the whole packet into stock solution exactly as printed on the package.',
      'Use it at 20°C / 68°F.',
    ],
    storage: 'Stock keeps 6 months in a full, tightly closed bottle; 2 months half-full.',
    dilutions: {
      stock: {
        label: 'Stock',
        mix: 'Use the stock solution undiluted.',
        use: 'This time is for fresh stock. Kodak allows reuse (16 rolls per gallon) only if you add 15% to the time after every 4 rolls per gallon.',
      },
      '1+1': {
        label: '1+1',
        mix: '1 part D-76 stock + 1 part water, mixed just before use.',
        parts: [1, 1],
        partName: 'D-76 stock',
        use: 'Use once, then discard. Kodak: use at least 473 mL (16 oz) of 1+1 per 36-exposure roll. In a smaller tank (one roll in 237 mL / 8 oz) add 10% to the time.',
      },
      '1+3': oneShot('D-76 stock', 3, 'D-76 stock'),
    },
  },
  xtol: {
    id: 'xtol',
    brand: 'Kodak',
    name: 'Kodak XTOL',
    form: 'Two-part powder → stock solution',
    prepare: [
      'Start with about 75% of the final volume of water at 18–30°C (65–85°F).',
      'Stirring, slowly add Part A until it fully dissolves. A tawny or copper tint is normal.',
      'Keep stirring and slowly add Part B until it dissolves. The tint clears.',
      'Add water to the final volume on the package and stir until uniform.',
    ],
    storage: 'Full, tightly closed bottle: 6 months. Partly filled: at least 2 months.',
    dilutions: {
      stock: { label: 'Stock', mix: 'Use the stock solution undiluted.', use: 'This time is for fresh developer.' },
      '1+1': {
        ...oneShot('XTOL stock', 1, 'XTOL stock'),
        use: 'Use once, then discard. Kodak: start with at least 100 mL of undiluted XTOL per roll (so at least 200 mL of 1+1 per roll), even if your tank needs less.',
      },
      '1+2': {
        ...oneShot('XTOL stock', 2, 'XTOL stock'),
        use: 'Use once, then discard. Kodak: at least 100 mL of undiluted XTOL per roll.',
      },
      '1+3': {
        ...oneShot('XTOL stock', 3, 'XTOL stock'),
        use: 'Use once, then discard. Kodak: at least 100 mL of undiluted XTOL per roll.',
      },
    },
  },
  hc110: {
    id: 'hc110',
    brand: 'Kodak',
    name: 'Kodak HC-110',
    form: 'Liquid concentrate',
    prepare: [
      'The concentrate is thick: pour it slowly, let it drain fully, and rinse the measuring cylinder into your mix several times.',
      'Optional stock solution: 1 part concentrate + 3 parts water. Mix between 10 and 32°C (50–90°F).',
    ],
    storage: 'Unused dilution B keeps 3 months in a full bottle, 1 month half-full.',
    dilutions: {
      B: {
        label: 'Dilution B',
        mix: '1 part concentrate + 31 parts water (or 1 part stock + 7 parts water).',
        parts: [1, 31],
        partName: 'concentrate',
        use: 'Mix just before use.',
      },
      D: {
        label: 'Dilution D',
        mix: '1 part concentrate + 39 parts water (or 1 part stock + 9 parts water).',
        parts: [1, 39],
        partName: 'concentrate',
        use: 'Mix just before use.',
      },
      E: {
        label: 'Dilution E',
        mix: '1 part concentrate + 47 parts water (or 1 part stock + 11 parts water).',
        parts: [1, 47],
        partName: 'concentrate',
        use: 'Mix just before use.',
      },
      A: {
        label: 'Dilution A',
        mix: '1 part concentrate + 15 parts water (or 1 part stock + 3 parts water).',
        parts: [1, 15],
        partName: 'concentrate',
        use: 'Mix just before use.',
      },
    },
  },
  'tmax-dev': {
    id: 'tmax-dev',
    brand: 'Kodak',
    name: 'Kodak T-MAX Developer',
    form: 'Liquid concentrate',
    prepare: ['No stock solution needed: dilute the concentrate directly.'],
    dilutions: {
      '1+4': {
        label: '1+4',
        mix: '1 part concentrate + 4 parts water.',
        parts: [1, 4],
        partName: 'concentrate',
        use: 'This time is for fresh developer. Kodak allows reuse with time compensation (sheet J-86); after push processing, discard it.',
      },
    },
  },
  ddx: {
    id: 'ddx',
    brand: 'Ilford',
    name: 'Ilford ILFOTEC DD-X',
    form: 'Liquid concentrate',
    prepare: ['No stock solution needed: dilute the concentrate directly.'],
    dilutions: {
      '1+4': {
        ...oneShot('concentrate', 4, 'concentrate'),
        use: 'Ilford designs it as one-shot for best quality: use once, then discard.',
      },
    },
  },
  ilfosol3: {
    id: 'ilfosol3',
    brand: 'Ilford',
    name: 'Ilford ILFOSOL 3',
    form: 'Liquid concentrate',
    prepare: [
      'No stock solution: dilute the concentrate immediately before use.',
      'Measure the concentrate in the smallest cylinder you have, then rinse the cylinder into the mix. Under 10 mL, use a graduated pipette.',
      'Make up the volume with hot and cold water to land at 20°C / 68°F.',
    ],
    dilutions: {
      '1+9': {
        ...oneShot('concentrate', 9, 'concentrate'),
        use: "One-shot: use once and discard. Don't reuse it or keep the working solution more than 24 hours.",
      },
      '1+14': {
        ...oneShot('concentrate', 14, 'concentrate'),
        use: "One-shot: use once and discard. Don't reuse it or keep the working solution more than 24 hours.",
      },
    },
  },
  'ilfotec-hc': {
    id: 'ilfotec-hc',
    brand: 'Ilford',
    name: 'Ilford ILFOTEC HC',
    form: 'Liquid concentrate → stock solution',
    prepare: [
      'Ilford recommends diluting the whole bottle into stock: 1 L of concentrate + 3 L of water (rinse the bottle with some of that water) = 4 L of stock.',
      'Every dilution below is made from that stock.',
    ],
    dilutions: {
      '1+15': {
        label: '1+15',
        mix: '1 part stock + 3 parts water (= 1+15 from concentrate), mixed just before use.',
        parts: [1, 3],
        partName: 'HC stock',
        use: 'Mix just before use.',
      },
      '1+31': {
        label: '1+31',
        mix: '1 part stock + 7 parts water (= 1+31 from concentrate), mixed just before use.',
        parts: [1, 7],
        partName: 'HC stock',
        use: 'Mix just before use.',
      },
      '1+47': {
        label: '1+47',
        mix: '1 part stock + 11 parts water (= 1+47 from concentrate), mixed just before use.',
        parts: [1, 11],
        partName: 'HC stock',
        use: 'Mix just before use.',
      },
    },
  },
  id11: {
    id: 'id11',
    brand: 'Ilford',
    name: 'Ilford ID-11',
    form: 'Two-part powder → stock solution',
    prepare: ILFORD_POWDER_PREPARE,
    dilutions: {
      stock: {
        label: 'Stock',
        mix: 'Use the stock solution undiluted.',
        use: 'This time is for fresh stock. Reuse: up to 10 films per litre, adding 10% to the time for each film already developed in it (pour the used developer back into the bottle).',
      },
      '1+1': oneShot('ID-11 stock', 1, 'ID-11 stock'),
      '1+3': oneShot('ID-11 stock', 3, 'ID-11 stock'),
    },
  },
  microphen: {
    id: 'microphen',
    brand: 'Ilford',
    name: 'Ilford MICROPHEN',
    form: 'Two-part powder → stock solution',
    prepare: ILFORD_POWDER_PREPARE,
    dilutions: {
      stock: {
        label: 'Stock',
        mix: 'Use the stock solution undiluted.',
        use: 'This time is for fresh stock. Reuse: up to 10 films per litre, adding 10% to the time for each film already developed in it.',
      },
      '1+1': oneShot('MICROPHEN stock', 1, 'MICROPHEN stock'),
      '1+3': oneShot('MICROPHEN stock', 3, 'MICROPHEN stock'),
    },
  },
  perceptol: {
    id: 'perceptol',
    brand: 'Ilford',
    name: 'Ilford PERCEPTOL',
    form: 'Two-part powder → stock solution',
    prepare: ILFORD_POWDER_PREPARE,
    dilutions: {
      stock: {
        label: 'Stock',
        mix: 'Use the stock solution undiluted.',
        use: 'This time is for fresh stock. Reuse: up to 4 films per litre, adding 10% to the time for each film already developed in it.',
      },
      '1+1': oneShot('PERCEPTOL stock', 1, 'PERCEPTOL stock'),
      '1+3': oneShot('PERCEPTOL stock', 3, 'PERCEPTOL stock'),
    },
  },
  rodinal: {
    id: 'rodinal',
    brand: 'Rodinal',
    name: 'Rodinal · R09 · Adonal',
    form: 'Liquid concentrate (sold as Rodinal, Rollei R09, ADOX Adonal, FOMA Fomadon R09)',
    prepare: ['No stock solution needed: dilute the concentrate directly, just before use.'],
    dilutions: {
      '1+25': { ...oneShot('concentrate', 25, 'concentrate'), use: 'Mix just before use.' },
      '1+50': {
        ...oneShot('concentrate', 50, 'concentrate'),
        use: 'Mix just before use. FOMA: 660 mL of 1+50 develops 1–2 rolls.',
      },
      '1+100': { ...oneShot('concentrate', 100, 'concentrate'), use: 'Mix just before use.' },
    },
  },
  'fomadon-lqn': {
    id: 'fomadon-lqn',
    brand: 'Foma',
    name: 'FOMA Fomadon LQN',
    form: 'Liquid concentrate (fine-grain, normal-working)',
    prepare: ['No stock solution needed: dilute the concentrate directly, just before use.'],
    dilutions: {
      '1+10': {
        ...oneShot('concentrate', 10, 'concentrate'),
        use: 'The working solution keeps only 2–3 hours. 660 mL of 1+10 develops up to 3 rolls; FOMA lengthens the time for each roll beyond that.',
      },
      '1+14': { ...oneShot('concentrate', 14, 'concentrate'), use: 'The working solution keeps only 2–3 hours.' },
    },
  },
  'fomadon-lqr': {
    id: 'fomadon-lqr',
    brand: 'Foma',
    name: 'FOMA Fomadon LQR',
    form: 'Liquid concentrate (fine-grain, contrast-working)',
    prepare: ['No stock solution needed: dilute the concentrate directly, just before use.'],
    dilutions: {
      '1+10': {
        ...oneShot('concentrate', 10, 'concentrate'),
        use: 'The working solution keeps only 2–3 hours. 660 mL of 1+10 develops up to 3 rolls; FOMA lengthens the time for each roll beyond that.',
      },
      '1+14': { ...oneShot('concentrate', 14, 'concentrate'), use: 'The working solution keeps only 2–3 hours.' },
    },
  },
  'fomadon-p': {
    id: 'fomadon-p',
    brand: 'Foma',
    name: 'FOMA Fomadon P',
    form: 'Two-part powder → 1 L working solution (D-76 / ID-11 type)',
    prepare: ['Mix the whole pack into 1 litre exactly as printed on the package.', 'Use it at 20°C / 68°F.'],
    dilutions: {
      stock: { label: 'Working solution', mix: 'Use undiluted.', use: 'FOMA: 1 litre develops 10 rolls.' },
    },
  },
  'fomadon-excel': {
    id: 'fomadon-excel',
    brand: 'Foma',
    name: 'FOMA Fomadon Excel',
    form: 'Two-part powder → 1 L working solution',
    prepare: ['Mix the whole pack into 1 litre exactly as printed on the package.', 'Use it at 20°C / 68°F.'],
    dilutions: {
      stock: { label: 'Working solution', mix: 'Use undiluted.', use: 'FOMA: 1 litre develops 12 rolls.' },
    },
  },
  supergrain: {
    id: 'supergrain',
    brand: 'Rollei',
    name: 'Rollei Supergrain',
    form: 'Liquid concentrate',
    prepare: ['No stock solution needed: dilute the concentrate directly, just before use.'],
    dilutions: {
      '1+7': { ...oneShot('concentrate', 7, 'concentrate'), use: 'Mix just before use.' },
      '1+9': { ...oneShot('concentrate', 9, 'concentrate'), use: 'Mix just before use.' },
      '1+12': { ...oneShot('concentrate', 12, 'concentrate'), use: 'Mix just before use.' },
      '1+15': { ...oneShot('concentrate', 15, 'concentrate'), use: 'Mix just before use.' },
    },
  },
};

const KODAK_DEVS: DeveloperId[] = ['d76', 'xtol', 'hc110', 'tmax-dev'];
const ILFORD_DEVS: DeveloperId[] = ['id11', 'ddx', 'ilfosol3', 'ilfotec-hc', 'microphen', 'perceptol'];
const FOMA_DEVS: DeveloperId[] = ['fomadon-lqn', 'fomadon-lqr', 'fomadon-p', 'fomadon-excel'];

/** Order developers appear in pickers: the film maker's own chemistry first. */
export function developerOrder(filmMaker: string): DeveloperId[] {
  const own: Record<string, DeveloperId[]> = {
    Kodak: KODAK_DEVS,
    Ilford: ILFORD_DEVS,
    Kentmere: ILFORD_DEVS,
    Foma: [...FOMA_DEVS, 'rodinal'],
    Rollei: ['supergrain', 'rodinal'],
    Adox: ['rodinal'],
  };
  const first = own[filmMaker] ?? [];
  const all: DeveloperId[] = [...KODAK_DEVS, ...ILFORD_DEVS, 'rodinal', ...FOMA_DEVS, 'supergrain'];
  return [...first, ...all.filter((d) => !first.includes(d))];
}
