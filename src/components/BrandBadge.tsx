import { brandStyle } from '../data/brands';

interface Props {
  brand: string;
  size?: 'sm' | 'md';
}

export function BrandBadge({ brand, size = 'sm' }: Props) {
  const style = brandStyle(brand);
  return (
    <span
      className={`brand-badge brand-badge--${size}${style.bg ? '' : ' brand-badge--outline'}`}
      style={{ background: style.bg ? `var(${style.bg})` : 'transparent', color: `var(${style.fg})` }}
      title={brand}
      aria-hidden="true"
    >
      {style.initial}
    </span>
  );
}
