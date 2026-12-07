// Game state: what Mira carries, what the room remembers, and what is said.
// A fresh state is the attic at dusk, before a single click.

import { INTRO_LINE } from './config.js';

export function createState() {
  return {
    // Inventory: Mira starts with two objects, so the strip is full from the
    // first frame. Lantern oil joins them once the sea chest is opened.
    inventory: [
      { id: 'key', name: 'Brass Key', blurb: 'Grandmother’s key. It opens the sea chest.' },
      { id: 'matches', name: 'Matches', blurb: 'A box of matches, dry as bone.' },
    ],
    selected: null, // id of the inventory item in Mira's hand, or null
    chestOpen: false,
    oilTaken: false,
    lanternFilled: false,
    lanternLit: false,
    won: false,
    metCat: false,
    miraTalks: 0,
    dialog: { ...INTRO_LINE },
    // The last few lines, so the player can re-read the story.
    log: [{ ...INTRO_LINE }],
  };
}

export function hasItem(state, id) {
  return state.inventory.some((item) => item.id === id);
}

export function addItem(state, item) {
  if (!hasItem(state, item.id)) state.inventory.push(item);
}

export function say(state, speaker, text) {
  state.dialog = { speaker, text };
  state.log.push({ speaker, text });
  if (state.log.length > 6) state.log.shift();
  const status = document.getElementById('status');
  if (status) status.textContent = `${speaker}: ${text}`;
}

export function restart(state) {
  const fresh = createState();
  for (const key of Object.keys(fresh)) state[key] = fresh[key];
}
