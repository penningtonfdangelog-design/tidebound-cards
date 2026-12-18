// Tiny WebAudio bleeps: no audio files, everything is synthesised.
let context = null;

function ensureContext() {
  if (!context) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    context = new AC();
  }
  if (context.state === 'suspended') context.resume();
  return context;
}

function tone(freq, start, length, type, volume) {
  const ctx = ensureContext();
  if (!ctx) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type || 'sine';
  osc.frequency.setValueAtTime(freq, ctx.currentTime + start);
  gain.gain.setValueAtTime(volume || 0.08, ctx.currentTime + start);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + start + length);
  osc.connect(gain).connect(ctx.destination);
  osc.start(ctx.currentTime + start);
  osc.stop(ctx.currentTime + start + length + 0.02);
}

export function playSound(game, kind) {
  if (game && game.muted) return;
  try {
    if (kind === 'select') tone(660, 0, 0.08, 'triangle', 0.05);
    else if (kind === 'place') { tone(392, 0, 0.12, 'triangle', 0.09); tone(587, 0.07, 0.14, 'triangle', 0.08); }
    else if (kind === 'clash') { tone(140, 0, 0.22, 'sawtooth', 0.07); tone(90, 0.05, 0.28, 'square', 0.05); }
    else if (kind === 'hurt') tone(196, 0, 0.25, 'sawtooth', 0.06);
    else if (kind === 'harmony') { tone(523, 0, 0.16, 'sine', 0.08); tone(659, 0.09, 0.16, 'sine', 0.08); tone(784, 0.18, 0.24, 'sine', 0.09); }
    else if (kind === 'draft') { tone(440, 0, 0.14, 'triangle', 0.08); tone(880, 0.1, 0.2, 'triangle', 0.08); }
    else if (kind === 'victory') [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.14, 0.32, 'triangle', 0.1));
    else if (kind === 'defeat') [392, 330, 262, 196].forEach((f, i) => tone(f, i * 0.16, 0.34, 'triangle', 0.09));
    else if (kind === 'tide') { tone(330, 0, 0.3, 'sine', 0.06); tone(495, 0.16, 0.34, 'sine', 0.06); }
  } catch (err) {
    // Audio is decoration; never let it break a turn.
  }
}
