// The closing breathing cue: after the last note, a short hush, then slow
// breaths — in for four seconds, out for six — four times, then sleep well.
// The circle grows as the player breathes in and shrinks as they breathe out.
import { BREATH_COUNT, BREATH_DELAY_SECONDS, BREATH_IN_SECONDS, BREATH_OUT_SECONDS } from './config.js';

export const BREATH_HUSH = 'hush';
export const BREATH_IN = 'in';
export const BREATH_OUT = 'out';
export const BREATH_DONE = 'done';

/** A fresh breathing cue: still in its hush, before the first breath. */
export function freshBreath() {
  return { phase: BREATH_HUSH, elapsed: 0, breath: 0 };
}

/** Advance the cue by `dt` seconds; returns the phase it is in now. */
export function stepBreath(breath, dt) {
  breath.elapsed += dt;
  if (breath.phase === BREATH_HUSH) {
    if (breath.elapsed >= BREATH_DELAY_SECONDS) {
      breath.phase = BREATH_IN;
      breath.elapsed = 0;
      breath.breath = 1;
    }
    return breath.phase;
  }
  if (breath.phase === BREATH_IN) {
    if (breath.elapsed >= BREATH_IN_SECONDS) {
      breath.phase = BREATH_OUT;
      breath.elapsed = 0;
    }
    return breath.phase;
  }
  if (breath.phase === BREATH_OUT) {
    if (breath.elapsed >= BREATH_OUT_SECONDS) {
      if (breath.breath >= BREATH_COUNT) {
        breath.phase = BREATH_DONE;
        breath.elapsed = 0;
      } else {
        breath.breath += 1;
        breath.phase = BREATH_IN;
        breath.elapsed = 0;
      }
    }
    return breath.phase;
  }
  return breath.phase;
}

/** How full the breath circle is, 0 (empty) to 1 (full), for the current phase. */
export function breathFullness(breath) {
  if (breath.phase === BREATH_HUSH) return 0.12;
  if (breath.phase === BREATH_IN) return 0.12 + 0.88 * (breath.elapsed / BREATH_IN_SECONDS);
  if (breath.phase === BREATH_OUT) return 1 - 0.88 * (breath.elapsed / BREATH_OUT_SECONDS);
  return 0.12;
}

/** The words the cue shows right now: breathe in, breathe out, or sleep well. */
export function breathWords(breath) {
  if (breath.phase === BREATH_HUSH) return 'the tune is done…';
  if (breath.phase === BREATH_IN) return 'breathe in…';
  if (breath.phase === BREATH_OUT) return 'breathe out…';
  return 'sleep well';
}
