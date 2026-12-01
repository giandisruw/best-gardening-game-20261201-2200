// Sunpetal Acres — sound, synthesized live with WebAudio. No audio files.
let audioCtx = null;
let muted = false;

function ensureCtx() {
  if (audioCtx) return audioCtx;
  try {
    const Ctor = window.AudioContext || window.webkitAudioContext;
    audioCtx = Ctor ? new Ctor() : null;
  } catch {
    audioCtx = null;
  }
  return audioCtx;
}

function tone(frequency, duration, type, volume, when = 0) {
  const ctx = ensureCtx();
  if (!ctx || muted) return;
  try {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.value = frequency;
    gain.gain.setValueAtTime(volume, ctx.currentTime + when);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + when + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(ctx.currentTime + when);
    osc.stop(ctx.currentTime + when + duration);
  } catch {
    // Sound is decoration; a failure never stops the game.
  }
}

export const sounds = {
  plant() {
    tone(220, 0.12, 'sine', 0.12);
    tone(330, 0.1, 'sine', 0.08, 0.06);
  },
  water() {
    for (let i = 0; i < 5; i += 1) tone(700 - i * 90, 0.08, 'sine', 0.05, i * 0.05);
  },
  harvest() {
    tone(523, 0.1, 'triangle', 0.12);
    tone(659, 0.1, 'triangle', 0.12, 0.08);
    tone(784, 0.16, 'triangle', 0.12, 0.16);
  },
  sell() {
    tone(880, 0.1, 'triangle', 0.12);
    tone(1174, 0.18, 'triangle', 0.12, 0.09);
  },
  buy() {
    tone(440, 0.08, 'square', 0.05);
    tone(587, 0.1, 'square', 0.05, 0.07);
  },
  day() {
    tone(392, 0.14, 'sine', 0.09);
    tone(523, 0.2, 'sine', 0.09, 0.12);
  },
  win() {
    [523, 659, 784, 1046].forEach((freq, i) => tone(freq, 0.22, 'triangle', 0.12, i * 0.12));
  },
};

export function toggleMute() {
  muted = !muted;
  return muted;
}
export function isMuted() {
  return muted;
}
