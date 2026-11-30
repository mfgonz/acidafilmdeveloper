import { useEffect, useState, type CSSProperties } from 'react';
import { BrandBadge } from './BrandBadge';

// Any logo file dropped into src/assets/logos/ is picked up at build time.
const files = import.meta.glob('../assets/logos/*.{svg,png}', {
  eager: true,
  query: '?url',
  import: 'default',
}) as Record<string, string>;

const LOGOS: Record<string, string> = {};
for (const [path, url] of Object.entries(files)) {
  const slug = path.split('/').pop()!.replace(/\.(svg|png)$/, '').toLowerCase();
  LOGOS[slug] = url;
}

/** Recipe brand → logo file slug (Rodinal is made by Adox). */
const SLUGS: Record<string, string> = {
  Kodak: 'kodak',
  Ilford: 'ilford',
  CineStill: 'cinestill',
  Unicolor: 'unicolor',
  Tetenal: 'tetenal',
  Arista: 'arista',
  Rodinal: 'adox',
};

function brandLogoUrl(brand: string): string | undefined {
  const slug = SLUGS[brand];
  return slug ? LOGOS[slug] : undefined;
}

const BOX = {
  sm: { h: 20, maxW: 84 },
  md: { h: 34, maxW: 96 },
  lg: { h: 52, maxW: 220 },
} as const;

const aspectCache = new Map<string, number>();

function useAspect(url: string | undefined): number | undefined {
  const [aspect, setAspect] = useState(() => (url ? aspectCache.get(url) : undefined));
  useEffect(() => {
    if (!url || aspectCache.has(url)) return;
    const img = new Image();
    img.onload = () => {
      const a = img.naturalWidth && img.naturalHeight ? img.naturalWidth / img.naturalHeight : 3;
      aspectCache.set(url, a);
      setAspect(a);
    };
    img.src = url;
  }, [url]);
  return aspect;
}

interface Props {
  brand: string;
  size?: 'sm' | 'md' | 'lg';
  /** Show the brand name next to the fallback badge (when no logo file exists). */
  withName?: boolean;
}

/** The chemistry maker's logo painted in one palette color, or its palette badge until a logo file is added. */
export function BrandMark({ brand, size = 'sm', withName = false }: Props) {
  const url = brandLogoUrl(brand);
  const aspect = useAspect(url);

  if (!url) {
    return (
      <span className={`brand-mark brand-mark--fallback brand-mark--${size}`}>
        <BrandBadge brand={brand} size={size === 'sm' ? 'sm' : 'md'} />
        {withName && <span className="ac-label">{brand}</span>}
      </span>
    );
  }

  // Fit the mark inside its slot: full height for square-ish marks, capped width for long wordmarks.
  const box = BOX[size];
  const a = aspect ?? 3;
  const width = Math.min(box.h * a, box.maxW);
  const style = { '--logo-src': `url("${url}")`, width: `${width}px`, height: `${width / a}px` } as CSSProperties;
  return <span className={`brand-mark brand-logo brand-mark--${size}`} style={style} role="img" aria-label={brand} />;
}
