import { useEffect, useRef } from 'react';

/** Floating 35mm canisters behind the home screen's opening. Decorative only. */
export default function FilmHero() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let stop: (() => void) | null = null;
    let cancelled = false;
    // Three.js loads in its own chunk so the timer itself stays light.
    import('../lib/filmHero').then(({ startFilmHero }) => {
      if (cancelled) return;
      const small = window.matchMedia('(max-width: 640px)').matches;
      stop = startFilmHero(canvas, { count: small ? 5 : 8, speed: 0.4, spin: 0.3, leader: true });
    });
    return () => {
      cancelled = true;
      stop?.();
    };
  }, []);

  return (
    <div className="film-hero" aria-hidden="true">
      <canvas ref={canvasRef} className="film-hero__canvas" />
    </div>
  );
}
