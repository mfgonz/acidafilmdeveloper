let ctx: AudioContext | null = null;

type NavigatorWithAudioSession = Navigator & { audioSession?: { type: string } };

function getContext(): AudioContext {
  if (!ctx) {
    // iOS (Safari 16.4+): treat our cues as media playback so they still sound
    // with the ring/silent switch on silent, instead of the default "ambient".
    const nav = navigator as NavigatorWithAudioSession;
    if (nav.audioSession) {
      try {
        nav.audioSession.type = 'playback';
      } catch {
        /* not settable here: keep the default */
      }
    }
    ctx = new AudioContext();
  }
  if (ctx.state !== 'running') {
    void ctx.resume();
  }
  return ctx;
}

/**
 * Call synchronously inside a tap (the Start button). Mobile browsers only
 * unlock audio during a user gesture, so we create/resume the context and play
 * a silent blip right there.
 */
export function primeAudio(): void {
  const audioCtx = getContext();
  const buffer = audioCtx.createBuffer(1, 1, audioCtx.sampleRate);
  const src = audioCtx.createBufferSource();
  src.buffer = buffer;
  src.connect(audioCtx.destination);
  src.start(0);
}

/** Haptic cue where supported (Android); a no-op elsewhere. */
export function buzz(pattern: number | number[]): void {
  try {
    navigator.vibrate?.(pattern);
  } catch {
    /* ignore */
  }
}

function tone(frequency: number, startOffset: number, duration: number, gain = 0.14): void {
  const audioCtx = getContext();
  const osc = audioCtx.createOscillator();
  const gainNode = audioCtx.createGain();
  osc.type = 'sine';
  osc.frequency.value = frequency;

  const start = audioCtx.currentTime + startOffset;
  const end = start + duration;

  // Gentle attack/release so it reads as a soft chime rather than a sharp beep.
  gainNode.gain.setValueAtTime(0, start);
  gainNode.gain.linearRampToValueAtTime(gain, start + 0.03);
  gainNode.gain.linearRampToValueAtTime(gain * 0.6, end - 0.05);
  gainNode.gain.linearRampToValueAtTime(0, end);

  osc.connect(gainNode).connect(audioCtx.destination);
  osc.start(start);
  osc.stop(end + 0.02);
}

/** A new development step has begun (e.g. Developer → Bleach). */
export function beepStepStart(): void {
  tone(660, 0, 0.14, 0.13);
  tone(880, 0.16, 0.16, 0.13);
}

/** Time to start agitating. */
export function beepAgitateStart(): void {
  tone(720, 0, 0.16, 0.11);
}

/** Time to stop agitating / let it sit still. */
export function beepAgitateStop(): void {
  tone(480, 0, 0.16, 0.1);
}

/** ~10s left warning in the current step. */
export function beepWarning(): void {
  tone(520, 0, 0.08, 0.1);
  tone(520, 0.16, 0.08, 0.1);
  tone(520, 0.32, 0.08, 0.1);
}

/** Whole process finished. */
export function beepComplete(): void {
  [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => tone(freq, i * 0.16, 0.2, 0.18));
}
