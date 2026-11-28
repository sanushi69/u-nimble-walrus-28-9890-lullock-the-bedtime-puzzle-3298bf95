// The brass cylinder: one slow rotating piece. The player turns it by
// dragging or by holding an arrow key, never faster than a gentle pace,
// and it eases into a detent when a pin nears the comb line, so each note
// settles with a soft click rather than a snap.
import { DETENT_WINDOW_DEG, MAX_TURN_DEG_PER_SEC, NOTE_COUNT, NOTE_STEP_DEG, SETTLE_MAX_DEG_PER_SEC } from './config.js';

/** A fresh cylinder: half a step before the first pin, so the player turns to settle it. */
export function freshCylinder() {
  return { angleDeg: -NOTE_STEP_DEG / 2, speedDegPerSec: 0, resting: false };
}

/** The angle (degrees) the cylinder must reach to settle the next note. */
export function nextPinTargetDeg(settledCount) {
  return settledCount * NOTE_STEP_DEG;
}

/** The angle (degrees) of the pin `index` places ahead of the comb. */
export function pinAngleDeg(cylinder, index) {
  return cylinder.angleDeg + index * NOTE_STEP_DEG;
}

/** How far, in degrees, the next pin sits from the comb line. */
export function distanceToNextPinDeg(cylinder, settledCount) {
  const target = settledCount * NOTE_STEP_DEG;
  return target - cylinder.angleDeg;
}

/**
 * Turn the cylinder by `wantedDegPerSec` for `dt` seconds, capped to the
 * gentle maximum, and ease into the next pin's detent when close and slow.
 * Returns true when the cylinder has just come to rest exactly on a pin.
 */
export function turnCylinder(cylinder, wantedDegPerSec, settledCount, dt) {
  const capped = Math.max(-MAX_TURN_DEG_PER_SEC, Math.min(MAX_TURN_DEG_PER_SEC, wantedDegPerSec));
  cylinder.speedDegPerSec = capped;
  cylinder.angleDeg += capped * dt;
  cylinder.resting = false;
  const target = nextPinTargetDeg(settledCount);
  const distance = target - cylinder.angleDeg;
  const slowEnough = Math.abs(capped) <= SETTLE_MAX_DEG_PER_SEC;
  if (Math.abs(distance) <= DETENT_WINDOW_DEG && slowEnough) {
    cylinder.angleDeg = target;
    cylinder.speedDegPerSec = 0;
    cylinder.resting = true;
    return true;
  }
  // Never turn past the last pin or back before the start: the tune ends
  // where it ends, and a pin turned past too fast can be turned back to.
  const lastPin = (NOTE_COUNT - 1) * NOTE_STEP_DEG;
  if (cylinder.angleDeg > lastPin) {
    cylinder.angleDeg = lastPin;
    cylinder.speedDegPerSec = 0;
  }
  if (cylinder.angleDeg < -NOTE_STEP_DEG / 2) {
    cylinder.angleDeg = -NOTE_STEP_DEG / 2;
    cylinder.speedDegPerSec = 0;
  }
  return false;
}

/** Let the cylinder drift to rest when the player lets go of it. */
export function releaseCylinder(cylinder, settledCount, dt) {
  const distance = distanceToNextPinDeg(cylinder, settledCount);
  if (Math.abs(distance) <= DETENT_WINDOW_DEG) {
    cylinder.angleDeg += distance * Math.min(1, dt * 6);
    if (Math.abs(distance) < 0.05) {
      cylinder.angleDeg = settledCount * NOTE_STEP_DEG;
      cylinder.speedDegPerSec = 0;
      cylinder.resting = true;
      return true;
    }
  }
  cylinder.speedDegPerSec = 0;
  return false;
}
