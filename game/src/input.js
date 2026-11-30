// Pointer and keyboard input: drag slowly to turn the lamp, or hold the arrow keys.
// A fast flick never whips the lamp around — the world caps the turn, so the input only ever
// asks for a direction, and the lamp follows at its own gentle pace.

import { LAMP } from './config.js';

export const ACTION_RESTART = 'restart';

export function createInput(canvas, world, audio) {
  const state = { dragging: false, lastX: 0, left: false, right: false };
  const listeners = [];

  function on(event, fn) {
    listeners.push({ event, fn });
  }
  function emit(event) {
    for (const listener of listeners) {
      if (listener.event === event) listener.fn();
    }
  }

  function wake() {
    if (audio) audio.start();
  }

  canvas.addEventListener('pointerdown', (event) => {
    wake();
    if (world.state.phase === 'done') {
      emit(ACTION_RESTART);
      return;
    }
    state.dragging = true;
    state.lastX = event.clientX;
    canvas.setPointerCapture(event.pointerId);
  });

  canvas.addEventListener('pointermove', (event) => {
    if (!state.dragging) return;
    const dx = event.clientX - state.lastX;
    state.lastX = event.clientX;
    // A sideways drag asks the lamp to turn; the world still caps how fast it may.
    world.state.targetAngle += dx * 0.0016;
    world.state.targetAngle = Math.max(LAMP.minAngle, Math.min(LAMP.maxAngle, world.state.targetAngle));
  });

  function endDrag() {
    state.dragging = false;
  }
  canvas.addEventListener('pointerup', endDrag);
  canvas.addEventListener('pointercancel', endDrag);

  window.addEventListener('keydown', (event) => {
    wake();
    if (event.key === 'ArrowLeft' || event.key === 'a' || event.key === 'A') {
      state.left = true;
      event.preventDefault();
    }
    if (event.key === 'ArrowRight' || event.key === 'd' || event.key === 'D') {
      state.right = true;
      event.preventDefault();
    }
    if ((event.key === 'r' || event.key === 'R') && world.state.phase === 'done') {
      emit(ACTION_RESTART);
    }
  });
  window.addEventListener('keyup', (event) => {
    if (event.key === 'ArrowLeft' || event.key === 'a' || event.key === 'A') state.left = false;
    if (event.key === 'ArrowRight' || event.key === 'd' || event.key === 'D') state.right = false;
  });

  /** Each frame, held keys nudge where the lamp is heading. */
  function applyKeys(dt) {
    const direction = (state.right ? 1 : 0) - (state.left ? 1 : 0);
    if (direction !== 0) {
      world.state.targetAngle += direction * LAMP.maxTurn * dt;
      world.state.targetAngle = Math.max(LAMP.minAngle, Math.min(LAMP.maxAngle, world.state.targetAngle));
    }
  }

  return { applyKeys, on };
}
