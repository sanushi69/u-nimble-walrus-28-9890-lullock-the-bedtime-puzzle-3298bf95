// Staging for screenshots: each named scene puts the world where the dossier's judge needs
// to see it — the puzzle near its start, the scene dimmed and quieted later on, and the closing
// breathing cue — each readable at a glance when shrunk.

import { BOAT_COUNT, LAMP } from './config.js';

/** The screen a staged scene paints as: play, or the breathing cue. */
export function stageShot(name, world) {
  const state = world.state;
  if (name === 'start') {
    state.phase = 'play';
    state.lampAngle = LAMP.startAngle;
    state.targetAngle = LAMP.startAngle;
    state.dim = 0;
    state.dimTarget = 0;
    return { screen: 'play' };
  }
  if (name === 'play') {
    // Half the boats home, the room halfway dark, the beam resting on the next boat.
    state.phase = 'play';
    for (let i = 0; i < 4; i += 1) state.boats[i].docked = true;
    state.lampAngle = state.boats[4].angle;
    state.targetAngle = state.boats[4].angle;
    state.guided = 4;
    state.boats[4].dwell = 0.8;
    state.dim = 0.5;
    state.dimTarget = 0.5;
    return { screen: 'play' };
  }
  if (name === 'late') {
    // Seven boats home, the room nearly dark, the beam on the last boat out.
    state.phase = 'play';
    for (let i = 0; i < BOAT_COUNT - 1; i += 1) state.boats[i].docked = true;
    state.lampAngle = state.boats[BOAT_COUNT - 1].angle;
    state.targetAngle = state.boats[BOAT_COUNT - 1].angle;
    state.guided = BOAT_COUNT - 1;
    state.boats[BOAT_COUNT - 1].dwell = 1.1;
    state.dim = 0.875;
    state.dimTarget = 0.875;
    return { screen: 'play' };
  }
  if (name === 'end') {
    // The closing breathing cue, mid-breath, on the second of three slow breaths.
    state.phase = 'breath';
    for (const boat of state.boats) boat.docked = true;
    state.dim = 1;
    state.dimTarget = 1;
    state.breathIndex = 1;
    state.breathIn = true;
    state.breathRadius = 0.62;
    return { screen: 'breath' };
  }
  return { screen: 'play' };
}
