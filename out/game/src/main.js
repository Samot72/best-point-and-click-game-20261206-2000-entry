// Entry point: wires the canvas, the state, the input and the painter together,
// then runs the animation loop. ?shot=start|play|end picks a screenshot state.

import { VIEW_W, VIEW_H } from './config.js';
import { createState, restart, say } from './state.js';
import { activateHotspot, hintLine } from './world.js';
import { render } from './render.js';
import { bindInput } from './input.js';
import { applyShot } from './shots.js';
import { soundFor } from './sound.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const state = createState();
const params = new URLSearchParams(window.location.search);
applyShot(state, params);

function snapshot() {
  return {
    chestOpen: state.chestOpen,
    lanternFilled: state.lanternFilled,
    lanternLit: state.lanternLit,
    won: state.won,
  };
}

const ui = bindInput(canvas, {
  state,
  onHotspot(id) {
    const before = snapshot();
    activateHotspot(state, id);
    soundFor(state, id, before);
  },
  onSelectItem(id) {
    state.selected = id;
    if (id) {
      const item = state.inventory.find((entry) => entry.id === id);
      if (item) say(state, 'Mira', `${item.name} — ${item.blurb}`);
    }
  },
  onEmptyClick() {
    state.selected = null;
  },
  onHint() {
    say(state, 'Mira', hintLine(state));
  },
  onRestart() {
    restart(state);
    say(state, 'Mira', 'A new night, a new storm. The lantern waits — key, oil, flame, in that order.');
  },
});

// Expose the live state for play-testing from the console.
window.__mira = { state, ui };

let start = null;
function frame(now) {
  if (start === null) start = now;
  const t = (now - start) / 1000;
  ctx.clearRect(0, 0, VIEW_W, VIEW_H);
  render(ctx, state, ui, t);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
