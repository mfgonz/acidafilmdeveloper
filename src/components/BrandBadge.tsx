import { brandStyle } from '../data/brands';

interface Props {
  brand: string;
  size?: 'sm' | 'md';
}

export function BrandBadge({ brand, size = 'sm' }: Props) {
  const style = brandStyle(brand);
  return (
    <span
      className={`brand-badge brand-badge--${size}`}
      style={{ background: style.bg, color: style.fg }}
      title={brand}
      aria-hidden="true"
    >
      {style.initial}
    </span>
  );
}
