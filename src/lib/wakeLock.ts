import { useEffect, useRef, useState } from 'react';

type WakeLockSentinelLike = { released: boolean; release: () => Promise<void> };
type NavigatorWithWakeLock = Navigator & {
  wakeLock?: { request: (type: 'screen') => Promise<WakeLockSentinelLike> };
};

export type WakeLockState = 'unsupported' | 'idle' | 'on' | 'failed';

/**
 * Keeps the screen awake while `active` (Screen Wake Lock API). The browser
 * drops the lock whenever the page is hidden, so it is re-requested each time
 * the page becomes visible again.
 */
export function useWakeLock(active: boolean): WakeLockState {
  const supported = typeof navigator !== 'undefined' && 'wakeLock' in navigator;
  const [state, setState] = useState<WakeLockState>(supported ? 'idle' : 'unsupported');
  const sentinelRef = useRef<WakeLockSentinelLike | null>(null);

  useEffect(() => {
    if (!supported || !active) return;
    let cancelled = false;

    async function acquire() {
      if (document.visibilityState !== 'visible') return;
      if (sentinelRef.current && !sentinelRef.current.released) return;
      try {
        const sentinel = await (navigator as NavigatorWithWakeLock).wakeLock!.request('screen');
        if (cancelled) {
          void sentinel.release();
          return;
        }
        sentinelRef.current = sentinel;
        setState('on');
      } catch {
        if (!cancelled) setState('failed');
      }
    }

    function onVisibility() {
      if (document.visibilityState === 'visible') void acquire();
    }

    void acquire();
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      cancelled = true;
      document.removeEventListener('visibilitychange', onVisibility);
      const s = sentinelRef.current;
      sentinelRef.current = null;
      if (s && !s.released) void s.release();
      setState('idle');
    };
  }, [active, supported]);

  return state;
}
