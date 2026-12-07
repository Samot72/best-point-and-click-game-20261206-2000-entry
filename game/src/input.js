// Mouse and keyboard input: hover highlights, clicks act, Tab walks the
// hotspots, number keys take inventory items in hand, H hints, R restarts.

import { HOTSPOTS, VIEW_W, VIEW_H } from './config.js';

export function hitTest(x, y) {
  for (const spot of HOTSPOTS) {
    if (spot.kind === 'circle') {
      const dx = x - spot.x, dy = y - spot.y;
      if (dx * dx + dy * dy <= spot.r * spot.r) return spot;
    } else if (spot.kind === 'ellipse') {
      const dx = (x - spot.x) / spot.rx, dy = (y - spot.y) / spot.ry;
      if (dx * dx + dy * dy <= 1) return spot;
    } else if (x >= spot.x && x <= spot.x + spot.w && y >= spot.y && y <= spot.y + spot.h) {
      return spot;
    }
  }
  return null;
}

// Inventory slot hit areas, mirroring render.js: slots start at x=130, each
// 148 wide with a 12 gap, on the inventory strip.
export function inventoryHitTest(state, x, y) {
  const top = 650 + 9, height = 44;
  if (y < top || y > top + height) return null;
  let sx = 130;
  for (const item of state.inventory) {
    if (x >= sx && x <= sx + 148) return item;
    sx += 160;
  }
  return null;
}

export function toGameCoords(canvas, clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((clientX - rect.left) / rect.width) * VIEW_W,
    y: ((clientY - rect.top) / rect.height) * VIEW_H,
  };
}

export function bindInput(canvas, handlers) {
  const ui = { hovered: null, focused: null, focusIndex: -1 };

  canvas.addEventListener('mousemove', (event) => {
    const { x, y } = toGameCoords(canvas, event.clientX, event.clientY);
    const spot = hitTest(x, y);
    ui.hovered = spot ? spot.id : null;
    const item = spot ? null : inventoryHitTest(handlers.state, x, y);
    canvas.style.cursor = spot || item ? 'pointer' : 'default';
  });

  canvas.addEventListener('mouseleave', () => {
    ui.hovered = null;
    canvas.style.cursor = 'default';
  });

  canvas.addEventListener('click', (event) => {
    const { x, y } = toGameCoords(canvas, event.clientX, event.clientY);
    const item = inventoryHitTest(handlers.state, x, y);
    if (item) { handlers.onSelectItem(item.id); return; }
    const spot = hitTest(x, y);
    if (spot) handlers.onHotspot(spot.id);
    else handlers.onEmptyClick();
  });

  window.addEventListener('keydown', (event) => {
    if (event.key === 'Tab') {
      event.preventDefault();
      const dir = event.shiftKey ? -1 : 1;
      ui.focusIndex = (ui.focusIndex + dir + HOTSPOTS.length) % HOTSPOTS.length;
      ui.focused = HOTSPOTS[ui.focusIndex].id;
      ui.hovered = null;
      return;
    }
    if (event.key === 'Enter' || event.key === ' ') {
      const id = ui.focused || ui.hovered;
      if (id) { event.preventDefault(); handlers.onHotspot(id); }
      return;
    }
    if (event.key === 'Escape') {
      handlers.onSelectItem(null);
      ui.focused = null;
      ui.focusIndex = -1;
      return;
    }
    if (event.key >= '1' && event.key <= '9') {
      const item = handlers.state.inventory[Number(event.key) - 1];
      if (item) handlers.onSelectItem(item.id);
      return;
    }
    if (event.key === 'h' || event.key === 'H') { handlers.onHint(); return; }
    if (event.key === 'r' || event.key === 'R') { handlers.onRestart(); }
  });

  return ui;
}
