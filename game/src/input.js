// Input: drag to turn the mobile, arrow keys to nudge it, tap to begin
// again after the breathing cue. Dragging is deliberately slow — one long
// drag across the screen turns the ring about once — and the ring glides to
// a stop on its own, so nothing ever jerks or rushes.

import { DRAG_DEG_PER_PX, KEY_NUDGE_DEG } from './config.js';

export function attachInput(canvas, game) {
  let lastX = 0;
  let lastMoveAt = 0;
  let dragging = false;

  function canvasX(e) {
    const rect = canvas.getBoundingClientRect();
    return ((e.clientX - rect.left) / rect.width) * canvas.width;
  }

  canvas.addEventListener('pointerdown', (e) => {
    game.lullaby.begin();
    if (game.breath.finished) {
      game.reset();
      return;
    }
    dragging = true;
    game.mobile.dragging = true;
    game.mobile.velocity = 0;
    lastX = canvasX(e);
    lastMoveAt = performance.now();
    canvas.setPointerCapture(e.pointerId);
  });

  canvas.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    const x = canvasX(e);
    const now = performance.now();
    const dx = x - lastX;
    const dt = Math.max(0.016, (now - lastMoveAt) / 1000);
    lastX = x;
    lastMoveAt = now;
    game.mobile.turnBy(dx * DRAG_DEG_PER_PX);
    // Velocity from the real pace of the drag, so a slow drag stays slow
    // and a fast flick still glides — never an instant jump in speed.
    const v = (dx * DRAG_DEG_PER_PX) / dt;
    game.mobile.velocity = Math.max(-140, Math.min(140, v));
  });

  function endDrag() {
    dragging = false;
    game.mobile.dragging = false;
  }
  canvas.addEventListener('pointerup', endDrag);
  canvas.addEventListener('pointercancel', endDrag);

  window.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault();
      game.lullaby.begin();
      if (game.breath.finished) return;
      game.mobile.nudge(e.key === 'ArrowLeft' ? -KEY_NUDGE_DEG : KEY_NUDGE_DEG);
    }
  });
}
