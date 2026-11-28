// The room's light and the sound's volume: both follow the tune's progress
// and both move only gradually, so the session dims and quiets smoothly
// with no sudden jump in light or volume.
import { DIM_SMOOTHING, LIGHT_END, LIGHT_START, VOLUME_END, VOLUME_START } from './config.js';

/** A fresh room: full lamplight, full soft sound. */
export function freshDimming() {
  return { light: LIGHT_START, volume: VOLUME_START };
}

/** The light level the room is easing toward at this progress (0 to 1). */
export function targetLight(progress) {
  return LIGHT_START + (LIGHT_END - LIGHT_START) * progress;
}

/** The volume level the sound is easing toward at this progress (0 to 1). */
export function targetVolume(progress) {
  return VOLUME_START + (VOLUME_END - VOLUME_START) * progress;
}

/** Ease the room's light and volume toward their targets for `dt` seconds. */
export function easeDimming(dimming, progress, dt) {
  const rate = Math.min(1, DIM_SMOOTHING * dt);
  dimming.light += (targetLight(progress) - dimming.light) * rate;
  dimming.volume += (targetVolume(progress) - dimming.volume) * rate;
}
