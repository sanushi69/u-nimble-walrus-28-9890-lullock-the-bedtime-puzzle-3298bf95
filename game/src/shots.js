// Screenshot presets: the same page, opened with ?shot=start, ?shot=play
// or ?shot=end, shows the session at that moment — the puzzle near its
// start, the scene dimmed and quieted later on, and the closing breathing
// cue. The maker takes the screenshots from these exact states.

import { SHAPES } from './config.js';

export function applyShot(game, params) {
  const shot = params.get('shot');
  if (!shot) return false;
  if (shot === 'start') {
    game.mobile.setState([], 0);
  } else if (shot === 'play') {
    // Four shapes settled, the room already half dimmed, the mobile turned
    // partway towards its next shadow.
    game.mobile.setState(['moon', 'star', 'cloud', 'owl'], 150);
  } else if (shot === 'end') {
    game.mobile.setState(SHAPES.map((s) => s.id), 0);
    game.breath.setState('in', 0.55);
  }
  return true;
}
