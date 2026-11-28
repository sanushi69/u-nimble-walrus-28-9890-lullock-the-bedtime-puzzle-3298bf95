// The screenshot scenes behind ?shot=start|turning|dimmed|breath. Each one
// is a real state of the game — notes settled by turning the cylinder to
// its detents, the room dimmed to match — so the frame is what a short
// session really looks like, and the same scene always gives the same frame.
import { NOTE_COUNT, NOTE_STEP_DEG } from './config.js';
import { freshBreath, BREATH_IN } from './breath.js';

/**
 * Set `state` to the named scene (start, turning, dimmed or breath) and
 * return the words the status line should announce for it.
 */
export function stageShot(name, state) {
  const settled = name === 'turning' ? 4 : name === 'dimmed' ? NOTE_COUNT - 1 : name === 'breath' ? NOTE_COUNT : 0;
  state.tune.settled = settled;
  for (let i = 0; i < NOTE_COUNT; i += 1) state.tune.notes[i].settled = i < settled;
  state.cylinder.angleDeg = settled * NOTE_STEP_DEG;
  state.cylinder.speedDegPerSec = 0;
  state.cylinder.resting = true;
  const progress = settled / NOTE_COUNT;
  state.dimming.light = 1 + (0.16 - 1) * progress;
  state.dimming.volume = 1 + (0.12 - 1) * progress;
  if (name === 'breath') {
    state.breathing = true;
    state.breath = freshBreath();
    state.breath.phase = BREATH_IN;
    state.breath.elapsed = 2;
    state.breath.breath = 1;
    return 'Lullock: the tune is done, and the breathing cue has begun.';
  }
  state.breathing = false;
  if (settled === 0) return 'Lullock: the music box waits, the room still bright.';
  if (settled === NOTE_COUNT - 1) return 'Lullock: one note left, the room nearly dark.';
  return 'Lullock: halfway through the lullaby, the room half dimmed.';
}
