// Zero-latency Web Audio API Synth Hook & Helpers for Statiks

let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!audioCtx) {
    const Ctx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (Ctx) {
      audioCtx = new Ctx();
    }
  }
  if (audioCtx && audioCtx.state === "suspended") {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(
  freq: number,
  startTime: number,
  duration: number,
  type: OscillatorType = "triangle",
  gainPeak = 0.11
) {
  const ctx = getAudioContext();
  if (!ctx) return;

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(freq, startTime);

  gain.gain.setValueAtTime(0.001, startTime);
  gain.gain.exponentialRampToValueAtTime(gainPeak, startTime + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(startTime);
  osc.stop(startTime + duration + 0.02);
}

export function playCoinChime(enabled = true) {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  // Crisp ascending triad (E5 -> G#5 -> B5 -> E6)
  playTone(659.25, now, 0.11, "triangle", 0.1);
  playTone(830.61, now + 0.06, 0.11, "triangle", 0.1);
  playTone(987.77, now + 0.12, 0.14, "sine", 0.12);
  playTone(1318.51, now + 0.18, 0.22, "sine", 0.11);
}

export function playLevelUpChime(enabled = true) {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  const notes = [523.25, 659.25, 783.99, 1046.5, 1318.51];
  notes.forEach((n, idx) => {
    playTone(n, now + idx * 0.075, 0.24, "triangle", 0.12);
  });
}

export function playTapClick(enabled = true) {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  playTone(420, now, 0.045, "sine", 0.05);
}

export function playBlitzComplete(enabled = true) {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  playTone(587.33, now, 0.16, "sawtooth", 0.07);
  playTone(880.0, now + 0.14, 0.22, "triangle", 0.11);
  playTone(1174.66, now + 0.28, 0.35, "sine", 0.12);
}
