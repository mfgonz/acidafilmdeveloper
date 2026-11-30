export interface BrandStyle {
  initial: string;
  /** ácida palette token for the note's field; undefined = outlined note. */
  bg?: string;
  /** Palette token for the initial, chosen for ≥4.5:1 on its field. */
  fg: string;
}

/**
 * Chemistry makers as ácida "Nota" squares in the official palette — not the
 * manufacturers' trademarked logos (a public site using those without a
 * license would imply an endorsement that doesn't exist).
 */
const BRAND_STYLES: Record<string, BrandStyle> = {
  Kodak: { initial: 'K', bg: '--limon', fg: '--tinta' },
  Ilford: { initial: 'I', bg: '--azul', fg: '--hueso' },
  Unicolor: { initial: 'U', bg: '--agua', fg: '--tinta' },
  CineStill: { initial: 'C', bg: '--rosa', fg: '--tinta' },
  Tetenal: { initial: 'T', bg: '--oliva', fg: '--limon' },
  Rodinal: { initial: 'R', bg: '--arena', fg: '--tinta' },
  Arista: { initial: 'A', bg: '--hueso', fg: '--tinta' },
  Custom: { initial: '+', fg: '--arena' },
};

export function brandStyle(brand: string): BrandStyle {
  return BRAND_STYLES[brand] ?? { initial: brand.charAt(0).toUpperCase() || '?', fg: '--arena' };
}
