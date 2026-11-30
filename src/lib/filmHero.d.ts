export interface FilmHeroOptions {
  count?: number;
  speed?: number;
  spin?: number;
  leader?: boolean;
}

/** Starts the floating film-canister scene on a transparent canvas; returns stop(). */
export function startFilmHero(canvas: HTMLCanvasElement, options?: FilmHeroOptions): () => void;
