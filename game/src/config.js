// Tuning and palette for Lullock: one slow music-box session.
// Everything here is a calm constant: nothing moves fast, nothing flashes.
export const VIEW = { width: 1280, height: 800 };

// The lullaby: eight gentle notes, an original little falling phrase.
// Frequencies in Hz (C major, soft and low so the plucks stay warm).
export const TUNE = [
  { name: 'C', freq: 261.63 },
  { name: 'E', freq: 329.63 },
  { name: 'G', freq: 392.0 },
  { name: 'E', freq: 329.63 },
  { name: 'A', freq: 440.0 },
  { name: 'G', freq: 392.0 },
  { name: 'E', freq: 329.63 },
  { name: 'C', freq: 261.63 },
];
export const NOTE_COUNT = TUNE.length;

// One full turn of the cylinder settles the whole tune: each pin sits
// NOTE_STEP degrees from the next, and the comb line is at the top.
export const NOTE_STEP_DEG = 360 / NOTE_COUNT;

// The cylinder never hurries: the fastest a drag or a held key can turn it.
export const MAX_TURN_DEG_PER_SEC = 42;
// Within this many degrees of a pin the cylinder eases into its detent.
export const DETENT_WINDOW_DEG = 7;
// The cylinder only settles a note while it is turning this slowly.
export const SETTLE_MAX_DEG_PER_SEC = 12;

// Light and sound fade with the settled notes: bright and full at the
// start, nearly dark and nearly silent by the last note. Never a jump.
export const LIGHT_START = 1.0;
export const LIGHT_END = 0.16;
export const VOLUME_START = 1.0;
export const VOLUME_END = 0.12;
// How quickly the room catches up to its target light (per second).
export const DIM_SMOOTHING = 0.55;

// The closing breathing cue: four slow breaths, in for this long, out longer.
export const BREATH_IN_SECONDS = 4;
export const BREATH_OUT_SECONDS = 6;
export const BREATH_COUNT = 4;
// A short hush between the last note and the first breath.
export const BREATH_DELAY_SECONDS = 1.6;

// Warm brass, cream paper and deep plum dusk: low contrast, readable dark.
export const PALETTE = {
  wallTop: '#f3e6d4',
  wallBottom: '#e8cdb4',
  wallTopDark: '#2c2138',
  wallBottomDark: '#191224',
  wood: '#8a5a3b',
  woodDark: '#5f3a26',
  brass: '#c9a35c',
  brassBright: '#e8cd8f',
  brassDark: '#8a6d33',
  paper: '#f7efdd',
  ink: '#4a3a52',
  inkSoft: '#7a6880',
  lampGlow: '#ffdf9e',
  star: '#f7ead0',
  breathCircle: '#cdb9e6',
  breathText: '#e9ddf5',
};
