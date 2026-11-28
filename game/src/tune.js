// The lullaby's progress: which notes have settled, and which pin the
// cylinder is turning toward next. A note settles only when its pin rests
// exactly on the comb line, so progress is always a whole, quiet step.
import { NOTE_COUNT, TUNE } from './config.js';

/** A fresh tune: no notes settled, the first pin waiting at the comb. */
export function freshTune() {
  return { settled: 0, notes: TUNE.map((note) => ({ ...note, settled: false })) };
}

/** The note the player is turning toward, or null when the tune is done. */
export function nextNote(tune) {
  return tune.settled < NOTE_COUNT ? tune.notes[tune.settled] : null;
}

/** Mark the current note settled and return it; null when the tune is done. */
export function settleNextNote(tune) {
  const note = nextNote(tune);
  if (note === null) return null;
  note.settled = true;
  tune.settled += 1;
  return note;
}

/** Progress from 0 (first note waiting) to 1 (the whole tune settled). */
export function tuneProgress(tune) {
  return tune.settled / NOTE_COUNT;
}

/** True once every note of the lullaby has settled. */
export function tuneComplete(tune) {
  return tune.settled >= NOTE_COUNT;
}
