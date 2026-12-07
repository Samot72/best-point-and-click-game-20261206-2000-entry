// Tiny synthesised sounds, made with the Web Audio oscillator — no audio file
// is loaded. Created lazily on the first click, so a silent browser never
// complains, and every call is safe when audio is unavailable.

let ctx = null;

function audio() {
  if (ctx) return ctx;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    return ctx;
  } catch {
    return null;
  }
}

function tone(freq, when, dur, type, gain) {
  const ac = audio();
  if (!ac) return;
  try {
    const osc = ac.createOscillator();
    const g = ac.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    g.gain.setValueAtTime(0.0001, ac.currentTime + when);
    g.gain.exponentialRampToValueAtTime(gain, ac.currentTime + when + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + when + dur);
    osc.connect(g).connect(ac.destination);
    osc.start(ac.currentTime + when);
    osc.stop(ac.currentTime + when + dur + 0.05);
  } catch {
    // Sound is garnish; a game that cannot beep still plays.
  }
}

export const sfx = {
  click() { tone(660, 0, 0.08, 'sine', 0.08); },
  pickup() { tone(523, 0, 0.12, 'triangle', 0.12); tone(784, 0.09, 0.16, 'triangle', 0.12); },
  unlock() { tone(392, 0, 0.1, 'square', 0.06); tone(587, 0.1, 0.14, 'square', 0.06); },
  light() { tone(330, 0, 0.2, 'sine', 0.1); tone(494, 0.12, 0.2, 'sine', 0.1); tone(659, 0.24, 0.3, 'sine', 0.12); },
  win() { [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.14, 0.35, 'triangle', 0.12)); },
  meow() { tone(880, 0, 0.12, 'sawtooth', 0.03); tone(660, 0.1, 0.18, 'sawtooth', 0.03); },
};

export function soundFor(state, hotspotId, before) {
  if (hotspotId === 'cat') { sfx.meow(); return; }
  if (hotspotId === 'chest' && !before.chestOpen && state.chestOpen) { sfx.unlock(); sfx.pickup(); return; }
  if (hotspotId === 'lantern' && !before.lanternFilled && state.lanternFilled) { sfx.pickup(); return; }
  if (hotspotId === 'lantern' && !before.lanternLit && state.lanternLit) { sfx.light(); return; }
  if (hotspotId === 'window' && !before.won && state.won) { sfx.win(); return; }
  sfx.click();
}
