// The puzzle: what happens when Mira clicks each hotspot. The chain is told by
// the story, not by trying every object on everything: the key opens the chest,
// the chest holds the oil, the oil fills the lantern, the matches light it, and
// the lit lantern is shown to the storm through the round window.

import { addItem, hasItem, say } from './state.js';

export const OIL_ITEM = { id: 'oil', name: 'Lantern Oil', blurb: 'Whale oil, clear as water. The lantern drinks it.' };

export function activateHotspot(state, id) {
  switch (id) {
    case 'chest': return useChest(state);
    case 'lantern': return useLantern(state);
    case 'cat': return useCat(state);
    case 'window': return useWindow(state);
    case 'bookshelf': return useBookshelf(state);
    case 'mira': return useMira(state);
    default: return false;
  }
}

function useChest(state) {
  if (state.chestOpen) {
    say(state, 'Mira', 'Empty now, save for the smell of salt and cedar. The oil is already in my pocket.');
    return true;
  }
  if (state.selected === 'key') {
    state.chestOpen = true;
    addItem(state, OIL_ITEM);
    state.oilTaken = true;
    state.selected = null;
    say(state, 'Mira', 'The key turns! Inside: a bottle of lantern oil, wrapped in Grandmother’s shawl.');
    return true;
  }
  say(state, 'Mira', 'Locked fast. Grandmother’s brass key should fit this — if I have it in hand.');
  return true;
}

function useLantern(state) {
  if (state.lanternLit) {
    say(state, 'Mira', 'It burns steady and gold. The harbor will see us tonight.');
    return true;
  }
  if (!state.lanternFilled) {
    if (state.selected === 'oil') {
      state.lanternFilled = true;
      state.selected = null;
      say(state, 'Mira', 'The oil glugs in, clear as water. Now the lantern needs a flame.');
      return true;
    }
    say(state, 'Mira', 'The lantern is dry as a bone. It needs oil before any flame will take.');
    return true;
  }
  if (state.selected === 'matches') {
    state.lanternLit = true;
    state.selected = null;
    say(state, 'Mira', 'The wick catches! Golden light fills the attic — now show it to the storm, through the window.');
    return true;
  }
  say(state, 'Mira', 'The wick is oiled and waiting. It needs a flame — the matches, in hand.');
  return true;
}

function useCat(state) {
  if (state.lanternLit) {
    say(state, 'Biscuit', 'Biscuit blinks at the light, slow and satisfied, and purrs like a small engine.');
    return true;
  }
  if (!state.metCat) {
    state.metCat = true;
    say(state, 'Biscuit', 'Biscuit twitches one ear. He has watched this lantern for nine lives — and he remembers the oil lives in the chest.');
    return true;
  }
  if (state.chestOpen) {
    say(state, 'Biscuit', 'Biscuit pads toward the lantern and looks pointedly at it. Oil in, flame next. Cats know the order of things.');
    return true;
  }
  say(state, 'Biscuit', 'Mrrp. Biscuit sits on the chest, guarding it, as cats have always guarded the important things.');
  return true;
}

function useWindow(state) {
  if (state.won) {
    say(state, 'Mira', 'Out there, past the rain, the ships are turning toward our light. We did it, Biscuit.');
    return true;
  }
  if (!state.lanternLit) {
    say(state, 'Mira', 'Rain hammers the glass. The harbor is black out there — no ship can find it without our lantern.');
    return true;
  }
  state.won = true;
  say(state, 'Mira', 'Light spills across the harbor! The ships are turning home. Grandmother would be proud.');
  return true;
}

function useBookshelf(state) {
  if (state.lanternLit) {
    say(state, 'Mira', 'Grandmother’s logbooks, every storm she ever lit through. Tonight gets its own page.');
    return true;
  }
  say(state, 'Mira', 'Logbooks, tide charts, and a note in Grandmother’s hand: “Key opens chest. Oil feeds lantern. Matches wake the flame.”');
  return true;
}

function useMira(state) {
  state.miraTalks += 1;
  const lines = [
    'Mira, keeper’s apprentice, third winter on the job. The storm does not scare her — the dark does.',
    'She checks her pockets: key, matches. Everything a keeper needs, except the oil in the chest.',
    '“One lantern,” she says, “one harbor, one storm. That is the whole job, and it is enough.”',
  ];
  const line = lines[Math.min(state.miraTalks - 1, lines.length - 1)];
  say(state, 'Mira', line);
  return true;
}

// Hint line for the H key: always true to the current step, never a spoiler
// for a step the player has already passed.
export function hintLine(state) {
  if (state.lanternLit) return 'The lantern burns! Open the round window and show the light to the storm.';
  if (state.lanternFilled) return 'The wick is oiled. Take the matches in hand and light the lantern.';
  if (state.chestOpen) return 'The oil is yours. Take it in hand and fill the brass lantern on the table.';
  if (hasItem(state, 'key')) return 'The brass key opens the sea chest. Take the key in hand, then click the chest.';
  return 'Something in this attic opens the chest.';
}
