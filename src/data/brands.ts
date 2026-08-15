export interface BrandStyle {
  initial: string;
  bg: string;
  fg: string;
}

/**
 * Brand-colored monogram badges, not the manufacturers' actual logos —
 * embedding real trademarked marks on a public site without a license
 * risks implying an endorsement/affiliation that doesn't exist. These
 * colors are chosen to evoke each brand, not reproduce their marks.
 */
const BRAND_STYLES: Record<string, BrandStyle> = {
  Kodak: { initial: 'K', bg: '#c8102e', fg: '#ffffff' },
  Ilford: { initial: 'I', bg: '#123a63', fg: '#ffffff' },
  Unicolor: { initial: 'U', bg: '#d97706', fg: '#ffffff' },
  CineStill: { initial: 'C', bg: '#d1006b', fg: '#ffffff' },
  Tetenal: { initial: 'T', bg: '#2f7d4f', fg: '#ffffff' },
  Rodinal: { initial: 'R', bg: '#8a5a2c', fg: '#ffffff' },
  Custom: { initial: '✎', bg: '#6b6a63', fg: '#ffffff' },
};

const FALLBACK: BrandStyle = { initial: '?', bg: '#6b6a63', fg: '#ffffff' };

export function brandStyle(brand: string): BrandStyle {
  return BRAND_STYLES[brand] ?? { ...FALLBACK, initial: brand.charAt(0).toUpperCase() || '?' };
}
