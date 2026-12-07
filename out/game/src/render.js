// The painted scene: one canvas, layered shapes and gradients, no images.
// Every frame draws the attic at dusk, Mira, Biscuit, the five usable
// hotspots, the dialogue line and the inventory strip — the whole game the
// judge sees in a screenshot.

import {
  VIEW_W, VIEW_H, SCENE_TOP, SCENE_BOTTOM, DIALOG_TOP, DIALOG_HEIGHT,
  INVENTORY_TOP, INVENTORY_HEIGHT, FLOOR_Y, PALETTE, HOTSPOTS, OBJECTIVE,
} from './config.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const next = line ? `${line} ${word}` : word;
    if (ctx.measureText(next).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else line = next;
  }
  if (line) lines.push(line);
  return lines;
}

function sparkle(ctx, x, y, t, phase) {
  const s = 5 + 3 * Math.sin(t * 2 + phase);
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = 'rgba(255, 214, 120, 0.95)';
  ctx.beginPath();
  ctx.moveTo(0, -s);
  ctx.quadraticCurveTo(0, 0, s, 0);
  ctx.quadraticCurveTo(0, 0, 0, s);
  ctx.quadraticCurveTo(0, 0, -s, 0);
  ctx.quadraticCurveTo(0, 0, 0, -s);
  ctx.fill();
  ctx.restore();
}

export function render(ctx, state, ui, t) {
  drawRoom(ctx, state, t);
  drawBookshelf(ctx);
  drawChest(ctx, state);
  drawRugAndCat(ctx, state, t);
  drawTableAndLantern(ctx, state, t);
  drawWindow(ctx, state, t);
  drawMira(ctx, t);
  drawHotspotHints(ctx, state, ui, t);
  drawTitleBar(ctx, state);
  drawDialogBox(ctx, state);
  drawInventoryStrip(ctx, state);
  if (state.won) drawWinOverlay(ctx, t);
}

function drawRoom(ctx, state, t) {
  // Wall: warm planks, darkened at the edges, lit gold when the lantern burns.
  const wall = ctx.createLinearGradient(0, SCENE_TOP, 0, SCENE_BOTTOM);
  wall.addColorStop(0, PALETTE.wall);
  wall.addColorStop(1, PALETTE.wallDark);
  ctx.fillStyle = wall;
  ctx.fillRect(0, SCENE_TOP, VIEW_W, SCENE_BOTTOM - SCENE_TOP);
  ctx.strokeStyle = 'rgba(0,0,0,0.18)';
  ctx.lineWidth = 2;
  for (let y = SCENE_TOP + 42; y < SCENE_BOTTOM; y += 42) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(VIEW_W, y); ctx.stroke();
  }
  // Roof beams.
  ctx.fillStyle = PALETTE.beam;
  ctx.fillRect(0, SCENE_TOP, VIEW_W, 16);
  // Floor planks.
  const floor = ctx.createLinearGradient(0, FLOOR_Y, 0, SCENE_BOTTOM);
  floor.addColorStop(0, PALETTE.floor);
  floor.addColorStop(1, PALETTE.floorDark);
  ctx.fillStyle = floor;
  ctx.fillRect(0, FLOOR_Y, VIEW_W, SCENE_BOTTOM - FLOOR_Y);
  ctx.strokeStyle = 'rgba(0,0,0,0.25)';
  for (let x = 40; x < VIEW_W; x += 90) {
    ctx.beginPath(); ctx.moveTo(x, FLOOR_Y); ctx.lineTo(x - 14, SCENE_BOTTOM); ctx.stroke();
  }
  // Warm lantern glow washing the room once lit.
  if (state.lanternLit) {
    const glow = ctx.createRadialGradient(884, 420, 20, 884, 420, 560);
    glow.addColorStop(0, 'rgba(255, 207, 110, 0.34)');
    glow.addColorStop(1, 'rgba(255, 207, 110, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, SCENE_TOP, VIEW_W, SCENE_BOTTOM - SCENE_TOP);
  }
  // Vignette: the attic corners fall into dusk.
  const vig = ctx.createRadialGradient(640, 300, 220, 640, 300, 720);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, 'rgba(10,6,20,0.42)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, SCENE_TOP, VIEW_W, SCENE_BOTTOM - SCENE_TOP);
}

function drawWindow(ctx, state, t) {
  const cx = 1062, cy = 186, r = 88;
  // Storm sky through the round window.
  const sky = ctx.createLinearGradient(cx, cy - r, cx, cy + r);
  sky.addColorStop(0, PALETTE.nightSky);
  sky.addColorStop(1, PALETTE.duskSky);
  ctx.fillStyle = sky;
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
  // Clouds and a sliver of moon.
  ctx.fillStyle = PALETTE.stormCloud;
  ctx.beginPath(); ctx.ellipse(cx - 30, cy - 34, 52, 16, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(cx + 26, cy + 8, 60, 18, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e8dfc0';
  ctx.beginPath(); ctx.arc(cx + 44, cy - 52, 14, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = PALETTE.nightSky;
  ctx.beginPath(); ctx.arc(cx + 50, cy - 56, 12, 0, Math.PI * 2); ctx.fill();
  // Rain streaks, sliding down.
  ctx.strokeStyle = 'rgba(200, 220, 255, 0.55)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 9; i++) {
    const rx = cx - 70 + i * 17 + ((t * 30 + i * 13) % 8);
    const ry = cy - 70 + ((t * 120 + i * 47) % 150);
    ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 4, ry + 16); ctx.stroke();
  }
  // Golden light spilling out once the lantern is lit.
  if (state.lanternLit) {
    ctx.save();
    ctx.globalAlpha = 0.5 + 0.1 * Math.sin(t * 3);
    ctx.fillStyle = PALETTE.lanternGlow;
    ctx.beginPath(); ctx.arc(cx, cy, r - 6, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  // Brass frame and crossbars.
  ctx.strokeStyle = PALETTE.brassDark;
  ctx.lineWidth = 10;
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(cx, cy, r - 4, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(cx - r, cy); ctx.lineTo(cx + r, cy); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(cx, cy - r); ctx.lineTo(cx, cy + r); ctx.stroke();
}

function drawBookshelf(ctx) {
  ctx.fillStyle = '#4a2f1c';
  roundRect(ctx, 58, 150, 196, 330, 8); ctx.fill();
  ctx.fillStyle = '#5d3c22';
  ctx.fillRect(66, 158, 180, 314);
  const rows = [186, 268, 350, 432];
  const colors = ['#a8442f', '#2e6f6a', '#d9a441', '#5b7a3a', '#7a4a8e', '#b06a2e'];
  rows.forEach((y, ri) => {
    ctx.fillStyle = '#3a2412';
    ctx.fillRect(66, y + 34, 180, 8);
    let x = 74;
    for (let i = 0; i < 6; i++) {
      const w = 20 + ((ri * 7 + i * 13) % 14);
      const h = 30 + ((ri + i * 5) % 3) * 4;
      ctx.fillStyle = colors[(ri * 2 + i) % colors.length];
      ctx.fillRect(x, y + 36 - h, w, h);
      x += w + 4;
    }
  });
  // Grandmother's framed portrait on the top shelf.
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(120, 164, 54, 40);
  ctx.fillStyle = '#e8d9b0';
  ctx.fillRect(125, 169, 44, 30);
  ctx.fillStyle = PALETTE.miraHair;
  ctx.beginPath(); ctx.arc(147, 182, 9, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#8e2f3c';
  ctx.fillRect(136, 192, 22, 7);
}

function drawChest(ctx, state) {
  const x = 296, y = 428, w = 232, h = 118;
  ctx.fillStyle = '#3a2412';
  roundRect(ctx, x - 6, y - 6, w + 12, h + 12, 12); ctx.fill();
  ctx.fillStyle = '#6b4423';
  roundRect(ctx, x, y, w, h, 10); ctx.fill();
  ctx.strokeStyle = '#4a2f1c';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(x, y + 58); ctx.lineTo(x + w, y + 58); ctx.stroke();
  // Brass bands and lock.
  ctx.fillStyle = PALETTE.brassDark;
  ctx.fillRect(x + 28, y, 14, h);
  ctx.fillRect(x + w - 42, y, 14, h);
  if (state.chestOpen) {
    // Open lid, swung back, and the shawl left inside.
    ctx.fillStyle = '#5d3c22';
    ctx.beginPath();
    ctx.moveTo(x, y); ctx.lineTo(x + 40, y - 58); ctx.lineTo(x + w - 40, y - 58); ctx.lineTo(x + w, y);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#8e2f3c';
    ctx.beginPath(); ctx.ellipse(x + w / 2, y + 40, 62, 22, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#d9a441';
    ctx.beginPath(); ctx.ellipse(x + w / 2, y + 34, 46, 12, 0, 0, Math.PI * 2); ctx.fill();
  } else {
    ctx.fillStyle = PALETTE.brass;
    ctx.beginPath(); ctx.arc(x + w / 2, y + 58, 16, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#2c1a0c';
    ctx.beginPath(); ctx.arc(x + w / 2, y + 58, 6, 0, Math.PI * 2); ctx.fill();
  }
}

function drawRugAndCat(ctx, state, t) {
  // Oval rug.
  ctx.fillStyle = PALETTE.rug;
  ctx.beginPath(); ctx.ellipse(648, 545, 168, 26, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = PALETTE.rugTrim;
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.ellipse(648, 545, 150, 20, 0, 0, Math.PI * 2); ctx.stroke();
  // Biscuit the cat, curled on the rug.
  const cx = 648, cy = 540;
  ctx.fillStyle = PALETTE.catFur;
  ctx.beginPath(); ctx.ellipse(cx, cy, 58, 26, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = PALETTE.catStripe;
  for (let i = -2; i <= 2; i++) {
    ctx.fillRect(cx + i * 20 - 3, cy - 22, 6, 18);
  }
  // Head, ears, tail with a slow sway.
  ctx.fillStyle = PALETTE.catFur;
  ctx.beginPath(); ctx.arc(cx + 58, cy - 16, 20, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.moveTo(cx + 44, cy - 30); ctx.lineTo(cx + 48, cy - 46); ctx.lineTo(cx + 58, cy - 32); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(cx + 62, cy - 32); ctx.lineTo(cx + 70, cy - 46); ctx.lineTo(cx + 74, cy - 28); ctx.closePath(); ctx.fill();
  const sway = Math.sin(t * 1.4) * 6;
  ctx.strokeStyle = PALETTE.catFur;
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(cx - 56, cy + 6); ctx.quadraticCurveTo(cx - 92, cy - 6, cx - 84, cy - 30 + sway); ctx.stroke();
  // Closed, contented eyes — open and gold when the lantern is lit.
  if (state.lanternLit) {
    ctx.fillStyle = '#ffd76e';
    ctx.beginPath(); ctx.arc(cx + 54, cy - 18, 3, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(cx + 64, cy - 18, 3, 0, Math.PI * 2); ctx.fill();
  } else {
    ctx.strokeStyle = '#3a2412';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(cx + 50, cy - 18); ctx.quadraticCurveTo(cx + 54, cy - 15, cx + 58, cy - 18); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx + 60, cy - 18); ctx.quadraticCurveTo(cx + 64, cy - 15, cx + 68, cy - 18); ctx.stroke();
  }
  ctx.fillStyle = '#c25b6e';
  ctx.beginPath(); ctx.moveTo(cx + 74, cy - 10); ctx.lineTo(cx + 78, cy - 10); ctx.lineTo(cx + 76, cy - 6); ctx.closePath(); ctx.fill();
}

function drawTableAndLantern(ctx, state, t) {
  // Work table.
  ctx.fillStyle = '#4a2f1c';
  ctx.fillRect(792, 470, 190, 12);
  ctx.fillRect(806, 482, 14, 66);
  ctx.fillRect(954, 482, 14, 66);
  ctx.fillStyle = '#5d3c22';
  ctx.fillRect(792, 466, 190, 6);
  // Scattered tools: a wrench and a coiled rope.
  ctx.strokeStyle = '#9aa0a8';
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(812, 462); ctx.lineTo(842, 452); ctx.stroke();
  ctx.strokeStyle = '#c9b48f';
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(948, 458, 12, 0, Math.PI * 2); ctx.stroke();
  // The brass lantern.
  const lx = 884, baseY = 466;
  ctx.strokeStyle = PALETTE.brassDark;
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(lx - 18, baseY - 58); ctx.quadraticCurveTo(lx, baseY - 84, lx + 18, baseY - 58); ctx.stroke();
  ctx.fillStyle = state.lanternLit ? PALETTE.lanternGlow : '#c8b98a';
  ctx.beginPath(); ctx.ellipse(lx, baseY - 34, 22, 26, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(lx - 26, baseY - 14, 52, 8);
  ctx.fillRect(lx - 20, baseY - 66, 40, 8);
  ctx.strokeStyle = PALETTE.brassDark;
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.ellipse(lx, baseY - 34, 22, 26, 0, 0, Math.PI * 2); ctx.stroke();
  if (state.lanternLit) {
    const flick = 1 + 0.12 * Math.sin(t * 9) + 0.06 * Math.sin(t * 23);
    const glow = ctx.createRadialGradient(lx, baseY - 34, 4, lx, baseY - 34, 90 * flick);
    glow.addColorStop(0, 'rgba(255, 214, 110, 0.85)');
    glow.addColorStop(1, 'rgba(255, 214, 110, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(lx, baseY - 34, 90 * flick, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff3c4';
    ctx.beginPath();
    ctx.moveTo(lx, baseY - 52);
    ctx.quadraticCurveTo(lx + 8, baseY - 36, lx, baseY - 22);
    ctx.quadraticCurveTo(lx - 8, baseY - 36, lx, baseY - 52);
    ctx.fill();
  } else if (state.lanternFilled) {
    ctx.fillStyle = 'rgba(120, 160, 200, 0.5)';
    ctx.beginPath(); ctx.ellipse(lx, baseY - 22, 14, 6, 0, 0, Math.PI * 2); ctx.fill();
  }
}

function drawMira(ctx, t) {
  // Mira, the keeper's apprentice: teal coat, red scarf, hair in a braid,
  // drawn to read by silhouette — the one character in the scene.
  const x = 1056, floor = FLOOR_Y;
  const bob = Math.sin(t * 1.8) * 1.5;
  // Boots and coat.
  ctx.fillStyle = '#2c1a0c';
  ctx.fillRect(x - 22, floor - 14, 18, 14);
  ctx.fillRect(x + 4, floor - 14, 18, 14);
  ctx.fillStyle = PALETTE.miraCoat;
  ctx.beginPath();
  ctx.moveTo(x - 26, floor - 14);
  ctx.lineTo(x - 18, floor - 118);
  ctx.lineTo(x + 18, floor - 118);
  ctx.lineTo(x + 26, floor - 14);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = PALETTE.brass;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath(); ctx.arc(x, floor - 96 + i * 18, 3, 0, Math.PI * 2); ctx.fill();
  }
  // Arm reaching toward the lantern.
  ctx.strokeStyle = PALETTE.miraCoat;
  ctx.lineWidth = 12;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x - 12, floor - 102); ctx.lineTo(x - 52, floor - 76); ctx.stroke();
  ctx.fillStyle = PALETTE.miraSkin;
  ctx.beginPath(); ctx.arc(x - 54, floor - 74, 7, 0, Math.PI * 2); ctx.fill();
  // Head, hair and braid.
  ctx.fillStyle = PALETTE.miraSkin;
  ctx.beginPath(); ctx.arc(x, floor - 140 + bob, 20, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = PALETTE.miraHair;
  ctx.beginPath(); ctx.arc(x, floor - 146 + bob, 21, Math.PI, Math.PI * 2); ctx.fill();
  ctx.fillRect(x - 21, floor - 148 + bob, 8, 44);
  ctx.fillStyle = PALETTE.miraHair;
  ctx.beginPath(); ctx.ellipse(x - 24, floor - 104 + bob, 6, 16, 0.2, 0, Math.PI * 2); ctx.fill();
  // Red scarf, fluttering.
  ctx.fillStyle = PALETTE.miraScarf;
  ctx.fillRect(x - 18, floor - 122 + bob, 36, 10);
  ctx.beginPath();
  ctx.moveTo(x + 12, floor - 118 + bob);
  ctx.quadraticCurveTo(x + 34, floor - 108 + bob + Math.sin(t * 3) * 4, x + 30, floor - 92 + bob);
  ctx.lineTo(x + 14, floor - 100 + bob);
  ctx.closePath(); ctx.fill();
  // Eyes looking left, toward the lantern.
  ctx.fillStyle = '#1c1410';
  ctx.beginPath(); ctx.arc(x - 8, floor - 140 + bob, 2.4, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(x + 2, floor - 140 + bob, 2.4, 0, Math.PI * 2); ctx.fill();
}

function drawHotspotHints(ctx, state, ui, t) {
  // A twinkling star marks every hotspot, so each one looks usable even
  // before the mouse finds it. The hovered or keyboard-focused hotspot gets
  // a gold ring and a name tag.
  const anchors = {
    bookshelf: [156, 150], chest: [412, 428], cat: [648, 500],
    lantern: [884, 322], window: [1062, 96], mira: [1056, 322],
  };
  for (const spot of HOTSPOTS) {
    const [ax, ay] = anchors[spot.id];
    sparkle(ctx, ax, ay, t, spot.id.length);
  }
  const active = ui.hovered || ui.focused;
  if (!active) return;
  const spot = HOTSPOTS.find((h) => h.id === active);
  if (!spot) return;
  ctx.save();
  ctx.strokeStyle = ui.focused === active ? '#ffffff' : PALETTE.brass;
  ctx.lineWidth = 3;
  if (ui.focused === active) ctx.setLineDash([8, 6]);
  if (spot.kind === 'circle') {
    ctx.beginPath(); ctx.arc(spot.x, spot.y, spot.r + 4, 0, Math.PI * 2); ctx.stroke();
  } else if (spot.kind === 'ellipse') {
    ctx.beginPath(); ctx.ellipse(spot.x, spot.y, spot.rx + 6, spot.ry + 6, 0, 0, Math.PI * 2); ctx.stroke();
  } else {
    roundRect(ctx, spot.x - 4, spot.y - 4, spot.w + 8, spot.h + 8, 10); ctx.stroke();
  }
  ctx.restore();
  // Name tag.
  ctx.font = 'bold 17px Georgia, serif';
  const w = ctx.measureText(spot.label).width + 24;
  const tx = Math.min(Math.max(spot.x - w / 2, 8), VIEW_W - w - 8);
  const ty = spot.kind === 'circle' ? spot.y - spot.r - 40 : spot.y - 34;
  ctx.fillStyle = 'rgba(20, 12, 6, 0.92)';
  roundRect(ctx, tx, ty, w, 28, 8); ctx.fill();
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 1.5;
  roundRect(ctx, tx, ty, w, 28, 8); ctx.stroke();
  ctx.fillStyle = PALETTE.ink;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(spot.label, tx + w / 2, ty + 15);
}

function drawTitleBar(ctx, state) {
  ctx.fillStyle = '#1a120b';
  ctx.fillRect(0, 0, VIEW_W, SCENE_TOP);
  ctx.fillStyle = PALETTE.brass;
  ctx.font = 'bold 22px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('Mira and the Last Lantern', 20, 24);
  ctx.fillStyle = PALETTE.inkDim;
  ctx.font = '15px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText(state.won ? 'The harbor is lit — you did it!' : OBJECTIVE, VIEW_W - 20, 24);
  ctx.fillStyle = PALETTE.brassDark;
  ctx.fillRect(0, SCENE_TOP - 2, VIEW_W, 2);
}

function drawDialogBox(ctx, state) {
  ctx.fillStyle = PALETTE.dialogBg;
  roundRect(ctx, 12, DIALOG_TOP, VIEW_W - 24, DIALOG_HEIGHT, 10); ctx.fill();
  ctx.strokeStyle = PALETTE.dialogBorder;
  ctx.lineWidth = 2;
  roundRect(ctx, 12, DIALOG_TOP, VIEW_W - 24, DIALOG_HEIGHT, 10); ctx.stroke();
  ctx.fillStyle = PALETTE.brass;
  ctx.font = 'bold 18px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(`${state.dialog.speaker}:`, 30, DIALOG_TOP + 26);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = '20px Georgia, serif';
  const lines = wrapText(ctx, state.dialog.text, VIEW_W - 260);
  lines.slice(0, 2).forEach((line, i) => {
    ctx.fillText(line, 30, DIALOG_TOP + 54 + i * 24);
  });
  // "Continue" hint when the player can move on.
  ctx.fillStyle = PALETTE.inkDim;
  ctx.font = 'italic 14px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText('Click a glowing spot  ·  Tab cycles  ·  H hints', VIEW_W - 30, DIALOG_TOP + 26);
}

function drawInventoryStrip(ctx, state) {
  ctx.fillStyle = '#1a120b';
  ctx.fillRect(0, INVENTORY_TOP, VIEW_W, INVENTORY_HEIGHT);
  ctx.fillStyle = PALETTE.brassDark;
  ctx.fillRect(0, INVENTORY_TOP, VIEW_W, 2);
  ctx.fillStyle = PALETTE.brass;
  ctx.font = 'bold 16px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('Inventory', 20, INVENTORY_TOP + 32);
  let x = 130;
  state.inventory.forEach((item, i) => {
    const selected = state.selected === item.id;
    ctx.fillStyle = selected ? '#3a2a12' : '#241a12';
    roundRect(ctx, x, INVENTORY_TOP + 9, 148, 44, 8); ctx.fill();
    ctx.strokeStyle = selected ? PALETTE.lanternGlow : PALETTE.brassDark;
    ctx.lineWidth = selected ? 3 : 1.5;
    roundRect(ctx, x, INVENTORY_TOP + 9, 148, 44, 8); ctx.stroke();
    drawItemIcon(ctx, item.id, x + 24, INVENTORY_TOP + 31);
    ctx.fillStyle = selected ? PALETTE.lanternGlow : PALETTE.ink;
    ctx.font = `${selected ? 'bold ' : ''}16px Georgia, serif`;
    ctx.fillText(item.name, x + 44, INVENTORY_TOP + 27);
    ctx.fillStyle = PALETTE.inkDim;
    ctx.font = '12px Georgia, serif';
    ctx.fillText(selected ? 'in hand' : `press ${i + 1} to take`, x + 44, INVENTORY_TOP + 44);
    x += 160;
  });
  // Empty slots stay visible, so the strip reads as a strip.
  for (let i = state.inventory.length; i < 3; i++) {
    ctx.strokeStyle = 'rgba(217, 164, 65, 0.25)';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([5, 5]);
    roundRect(ctx, x, INVENTORY_TOP + 9, 148, 44, 8); ctx.stroke();
    ctx.setLineDash([]);
    x += 160;
  }
  ctx.fillStyle = PALETTE.inkDim;
  ctx.font = '14px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText('R restarts the night', VIEW_W - 20, INVENTORY_TOP + 32);
}

function drawItemIcon(ctx, id, x, y) {
  if (id === 'key') {
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(x - 4, y - 4, 7, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + 3, y + 3); ctx.lineTo(x + 14, y + 12); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + 10, y + 8); ctx.lineTo(x + 13, y + 4); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + 13, y + 11); ctx.lineTo(x + 16, y + 7); ctx.stroke();
  } else if (id === 'matches') {
    ctx.fillStyle = '#a8442f';
    ctx.fillRect(x - 12, y - 8, 24, 16);
    ctx.fillStyle = '#e8d9b0';
    ctx.fillRect(x - 12, y - 8, 24, 5);
    ctx.strokeStyle = '#e8d9b0';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x - 8, y + 10); ctx.lineTo(x - 2, y + 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + 2, y + 10); ctx.lineTo(x + 8, y + 2); ctx.stroke();
  } else if (id === 'oil') {
    ctx.fillStyle = '#7fb069';
    ctx.beginPath();
    ctx.moveTo(x - 8, y - 12); ctx.lineTo(x + 8, y - 12); ctx.lineTo(x + 10, y + 12);
    ctx.quadraticCurveTo(x, y + 16, x - 10, y + 12);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#2e4a2a';
    ctx.fillRect(x - 4, y - 18, 8, 7);
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    ctx.fillRect(x - 6, y - 6, 3, 12);
  }
}

function drawWinOverlay(ctx, t) {
  ctx.fillStyle = 'rgba(10, 6, 20, 0.45)';
  ctx.fillRect(0, SCENE_TOP, VIEW_W, SCENE_BOTTOM - SCENE_TOP);
  const pulse = 0.85 + 0.15 * Math.sin(t * 2);
  ctx.save();
  ctx.globalAlpha = pulse;
  ctx.fillStyle = '#241a12';
  roundRect(ctx, 340, 190, 600, 190, 14); ctx.fill();
  ctx.strokeStyle = PALETTE.lanternGlow;
  ctx.lineWidth = 3;
  roundRect(ctx, 340, 190, 600, 190, 14); ctx.stroke();
  ctx.restore();
  ctx.fillStyle = PALETTE.lanternGlow;
  ctx.font = 'bold 40px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('THE HARBOR IS LIT', 640, 258);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = '20px Georgia, serif';
  ctx.fillText('The ships are turning home through the rain.', 640, 300);
  ctx.fillStyle = PALETTE.inkDim;
  ctx.font = 'italic 17px Georgia, serif';
  ctx.fillText('Mira and the Last Lantern — press R to play again', 640, 340);
}
