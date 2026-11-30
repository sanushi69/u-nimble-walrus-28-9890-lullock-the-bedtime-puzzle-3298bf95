// Every tuning number and colour in one place. The playfield is a fixed 1280x720 logical area;
// the renderer scales it to the window, so no rule below depends on the screen size.

export const FIELD = { width: 1280, height: 720 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

/** How many paper boats must come home before the lamp goes dark. */
export const BOAT_COUNT = 8;

/** The lamp room: where the beam leaves from, and how far the beam may sweep. */
export const LAMP = {
  x: 168,
  y: 332,
  /** Beam angle, radians from the horizontal: 0 points right, positive points down. */
  minAngle: 0.14,
  maxAngle: 0.98,
  startAngle: 0.16,
  /** The slowest, calmest turn: radians per second, whatever the player does. */
  maxTurn: 0.22,
  /** Half-width of the beam's glow on the water, in radians: just wider than the beam looks. */
  halfWidth: 0.13,
};

/** How long the beam must rest on a boat before it trusts the light and sails home. */
export const DWELL_SECONDS = 1.4;

/** Seconds a guided boat takes to glide to the jetty. */
export const SAIL_SECONDS = 3.2;

/** The breathing cue that closes the session: in, out, and how many breaths. */
export const BREATH = { inSeconds: 4, outSeconds: 6, count: 3, pauseAfterLast: 2.5 };

/** The lamp fades to dark this many seconds after the last boat docks. */
export const DUSK_SECONDS = 2.0;

/** The dim level eases toward its target at this rate (per second), never jumping. */
export const DIM_EASE = 0.25;

export const PALETTE = {
  skyTop: '#131a2e',
  skyMid: '#1d2742',
  horizon: '#2e3d5c',
  seaDeep: '#16223c',
  seaLine: '#33456b',
  moon: '#e9dfc4',
  star: '#cfd6e8',
  rock: '#232c42',
  towerCream: '#e3d5bd',
  towerBand: '#a86f57',
  towerRoof: '#33415e',
  lampGlow: '#ffd9a0',
  beam: '#ffdfae',
  boatPaper: '#f0e7d3',
  boatShade: '#c9bda2',
  jettyWood: '#5d4a35',
  jettyLamp: '#ffce8a',
  text: '#e6ddc9',
  muted: '#9aa5bd',
  breathRing: '#d9cba6',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';
