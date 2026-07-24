let ctx: AudioContext | null = null;

function getContext(): AudioContext {
  if (!ctx) {
    ctx = new AudioContext();
  }
  if (ctx.state === 'suspended') {
    void ctx.resume();
  }
  return ctx;
}

/** Call from a user gesture (e.g. the Start button) to unlock audio on mobile browsers. */
export function primeAudio(): void {
  getContext();
}

function tone(frequency: number, startOffset: number, duration: number, gain = 0.2): void {
  const audioCtx = getContext();
  const osc = audioCtx.createOscillator();
  const gainNode = audioCtx.createGain();
  osc.type = 'sine';
  osc.frequency.value = frequency;

  const start = audioCtx.currentTime + startOffset;
  const end = start + duration;

  gainNode.gain.setValueAtTime(0, start);
  gainNode.gain.linearRampToValueAtTime(gain, start + 0.015);
  gainNode.gain.linearRampToValueAtTime(0, end);

  osc.connect(gainNode).connect(audioCtx.destination);
  osc.start(start);
  osc.stop(end + 0.02);
}

/** New step has begun. */
export function beepStepStart(): void {
  tone(660, 0, 0.12);
  tone(880, 0.15, 0.14);
}

/** Time to start agitating. */
export function beepAgitateStart(): void {
  tone(740, 0, 0.18);
}

/** Time to stop agitating / let it sit still. */
export function beepAgitateStop(): void {
  tone(440, 0, 0.1);
  tone(440, 0.14, 0.1);
}

/** ~10s left warning in the current step. */
export function beepWarning(): void {
  tone(520, 0, 0.08);
  tone(520, 0.14, 0.08);
  tone(520, 0.28, 0.08);
}

/** Whole process finished. */
export function beepComplete(): void {
  [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => tone(freq, i * 0.16, 0.2, 0.22));
}
