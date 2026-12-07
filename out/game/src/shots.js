// Screenshot presets: ?shot=start shows the attic at dusk, ?shot=play shows
// the puzzle mid-way (chest open, oil in hand, lantern waiting), and ?shot=end
// shows the lit lantern and the win. Each is a real state of the same game,
// reached by playing — the presets only skip the clicking, so the screenshots
// the maker takes are renders of the game's own code.

import { addItem, say } from './state.js';
import { OIL_ITEM } from './world.js';

export function applyShot(state, params) {
  const shot = params.get('shot');
  if (shot === 'play') {
    state.chestOpen = true;
    state.oilTaken = true;
    addItem(state, OIL_ITEM);
    state.selected = 'oil';
    state.dialog = { speaker: 'Mira', text: 'The lantern is dry as a bone. It needs oil before any flame will take.' };
    state.log.push({ ...state.dialog });
    return 'play';
  }
  if (shot === 'end') {
    state.chestOpen = true;
    state.oilTaken = true;
    addItem(state, OIL_ITEM);
    state.lanternFilled = true;
    state.lanternLit = true;
    state.won = true;
    say(state, 'Mira', 'Light spills across the harbor! The ships are turning home. Grandmother would be proud.');
    return 'end';
  }
  return 'start';
}
