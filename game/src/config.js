// Lullock: the slow mobile — one calm session.
// The player turns a wooden nursery mobile, slowly, and lets each of its eight
// shapes find its own shadow on the wall. Every settled shape dims the room a
// step and quiets the lullaby a step. When all eight have settled, a short
// breathing cue closes the session. No score, no timer, no fail state.

export const CANVAS_W = 1280;
export const CANVAS_H = 720;

// The mobile hangs from this point; the wall-shadow ring shares its centre.
export const HUB_X = 640;
export const HUB_Y = 330;
export const MOBILE_R = 170; // radius of the ring the shapes hang from
export const SHADOW_R = 225; // radius of the shadow silhouettes on the wall

// Eight wooden shapes, hung 45 degrees apart around the mobile ring.
export const SHAPES = [
  { id: 'moon',  label: 'moon',  phi: 0 },
  { id: 'star',  label: 'star',  phi: 45 },
  { id: 'cloud', label: 'cloud', phi: 90 },
  { id: 'owl',   label: 'owl',   phi: 135 },
  { id: 'fish',  label: 'fish',  phi: 180 },
  { id: 'bird',  label: 'bird',  phi: 225 },
  { id: 'leaf',  label: 'leaf',  phi: 270 },
  { id: 'bell',  label: 'bell',  phi: 315 },
];

// The wall shadow each shape must find. Chosen so the rotation each shape needs
// (psi - phi) is spread around the whole circle: no two shapes settle at the
// same turn, and the player must keep turning, slowly, to find them all.
export const SHADOW_ANGLE = {
  moon: 35, star: 105, cloud: 195, owl: 285,
  fish: 20, bird: 130, leaf: 200, bell: 290,
};

export const SETTLE_TOLERANCE_DEG = 6; // how close a shape must be to settle
export const SETTLE_MAX_SPEED_DEG = 9; // turn slower than this or it slips past
export const DRAG_DEG_PER_PX = 0.22; // one slow drag across the screen ~ one turn
export const FRICTION = 0.94; // the arm glides, then rests
export const KEY_NUDGE_DEG = 1.6; // one arrow-key press

// Dim and quiet: each settled shape takes the room one step darker and softer.
export const DIM_PER_SHAPE = 0.062;
export const DIM_MAX = 0.55;
export const VOLUME_START = 0.42;
export const VOLUME_PER_SHAPE = 0.045;

// The breathing cue: slow breaths in and out, three of them, then good night.
export const BREATH_IN_S = 4;
export const BREATH_OUT_S = 6;
export const BREATH_COUNT = 3;

// Soft, low-contrast dusk palette that stays readable as it darkens.
export const COLORS = {
  wallTop: '#e8dcc8',
  wallBottom: '#cdbfa6',
  windowNight: '#2e3a55',
  moon: '#f2e6c4',
  wood: '#8a6b4a',
  woodDark: '#6b4f36',
  string: '#a08a6a',
  shapeFill: '#f0e2c0',
  shapeEdge: '#7a5c3e',
  shadow: '#8d7c62',
  shadowNear: '#b39a72',
  glow: '#ffe9a8',
  text: '#4a3b2c',
  textSoft: '#6d5b44',
  cribWood: '#7d5f42',
  blanket: '#9db3a0',
};
