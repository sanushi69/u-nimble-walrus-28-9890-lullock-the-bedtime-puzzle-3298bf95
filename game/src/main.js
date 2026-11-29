// The session: one slow rotating puzzle that dims and quiets, then a short
// breathing cue. The loop runs the mobile's physics, watches for the moment
// the last shape settles, hands the session to the breathing cue, and keeps
// the lullaby playing at the volume the session has reached.

import { CANVAS_W, CANVAS_H, VOLUME_START, VOLUME_PER_SHAPE } from './config.js';
import { Mobile } from './mobile.js';
import { BreathingCue } from './breath.js';
import { Lullaby } from './audio.js';
import { drawScene } from './render.js';
import { attachInput } from './input.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
canvas.width = CANVAS_W;
canvas.height = CANVAS_H;
const ctx = canvas.getContext('2d');

export const game = {
  mobile: new Mobile(),
  breath: new BreathingCue(),
  lullaby: new Lullaby(),
  time: 0,
  lastSettled: 0,
  reset() {
    this.mobile = new Mobile();
    this.breath = new BreathingCue();
    this.lastSettled = 0;
    this.lullaby.setVolume(VOLUME_START);
  },
};

attachInput(canvas, game);
applyShot(game, new URLSearchParams(window.location.search));
game.lullaby.setVolume(VOLUME_START);

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  game.time += dt;

  if (!game.breath.active) {
    game.mobile.update(dt);
    if (game.mobile.settledCount > game.lastSettled) {
      game.lastSettled = game.mobile.settledCount;
      game.lullaby.settleChime();
      game.lullaby.setVolume(
        Math.max(0.05, VOLUME_START - game.mobile.settledCount * VOLUME_PER_SHAPE),
      );
    }
    if (game.mobile.done) game.breath.begin();
  } else {
    game.breath.update(dt);
  }
  game.lullaby.tick();
  drawScene(ctx, game);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// A small handle for the maker's play-tests: window.__lullock exposes the
// session's live state (angle, velocity, settled shapes, breathing phase).
window.__lullock = game;
