// Shared constants for Mira and the Last Lantern: canvas size, palette and layout.
// Everything is drawn by hand on one canvas; no image, font or sound file is loaded.

export const VIEW_W = 1280;
export const VIEW_H = 720;

// The playable scene sits between the title bar and the dialog + inventory bars.
export const SCENE_TOP = 46;
export const SCENE_BOTTOM = 552;
export const DIALOG_TOP = 560;
export const DIALOG_HEIGHT = 82;
export const INVENTORY_TOP = 650;
export const INVENTORY_HEIGHT = 62;

export const FLOOR_Y = 548;

export const PALETTE = {
  nightSky: '#1c2340',
  duskSky: '#4a3a63',
  stormCloud: '#2c2f4a',
  wall: '#6b4a2f',
  wallDark: '#54371f',
  beam: '#3e2716',
  floor: '#7a5230',
  floorDark: '#5d3c20',
  rug: '#8e2f3c',
  rugTrim: '#d9a441',
  brass: '#d9a441',
  brassDark: '#9a6f22',
  lanternGlow: '#ffcf6e',
  dialogBg: '#241a12',
  dialogBorder: '#d9a441',
  ink: '#f4e8d0',
  inkDim: '#c9b48f',
  miraCoat: '#2e6f6a',
  miraScarf: '#c0392b',
  miraSkin: '#f0c297',
  miraHair: '#4a2c14',
  catFur: '#c98a4b',
  catStripe: '#8a5a28',
};

// Hotspot hit shapes. x/y are the centre for circles and ellipses, the top-left
// corner for rectangles. label is the name shown on hover and keyboard focus.
export const HOTSPOTS = [
  { id: 'bookshelf', kind: 'rect', x: 58, y: 150, w: 196, h: 330, label: 'Bookshelf' },
  { id: 'chest', kind: 'rect', x: 296, y: 428, w: 232, h: 118, label: 'Sea chest' },
  { id: 'cat', kind: 'ellipse', x: 648, y: 540, rx: 78, ry: 34, label: 'Biscuit the cat' },
  { id: 'lantern', kind: 'circle', x: 884, y: 398, r: 62, label: 'Brass lantern' },
  { id: 'window', kind: 'circle', x: 1062, y: 186, r: 88, label: 'Round window' },
  { id: 'mira', kind: 'rect', x: 1008, y: 330, w: 96, h: 216, label: 'Mira' },
];

export const OBJECTIVE = 'Light the brass lantern before the storm breaks, so the ships can find the harbor.';

export const INTRO_LINE = {
  speaker: 'Mira',
  text: 'The storm is coming, Biscuit. Grandmother\'s lantern is our only light — key, oil, flame, in that order.',
};
