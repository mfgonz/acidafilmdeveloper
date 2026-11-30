import type { CSSProperties } from 'react';
import logoUrl from '../assets/brand/acida-logo.png';

interface Props {
  className?: string;
  /** A palette token name, e.g. "--limon". Defaults to the theme's ink. */
  color?: string;
}

/** The ácida handwritten signature (never set as text), painted via mask. */
export function Logo({ className = '', color }: Props) {
  const style = {
    '--logo-src': `url("${logoUrl}")`,
    ...(color ? { '--logo-color': `var(${color})` } : {}),
  } as CSSProperties;
  return <span className={`ac-logo ${className}`} style={style} role="img" aria-label="ácida" />;
}
