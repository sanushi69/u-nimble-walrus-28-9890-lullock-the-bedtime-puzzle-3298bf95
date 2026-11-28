// Keyboard and mouse: the player turns the cylinder by dragging sideways
// or by holding an arrow key. Nothing else is needed, and nothing is fast.
import { MAX_TURN_DEG_PER_SEC } from './config.js';

/** A fresh input state: no keys held, no drag in progress. */
export function freshInput() {
  return { leftHeld: false, rightHeld: false, dragging: false, lastX: 0, dragSpeed: 0, lastMoveAt: 0 };
}

/** The turn speed the held keys ask for: slow enough to settle a pin. */
export function keysTurnSpeed(input) {
  const gentle = MAX_TURN_DEG_PER_SEC * 0.25;
  if (input.rightHeld && !input.leftHeld) return gentle;
  if (input.leftHeld && !input.rightHeld) return -gentle;
  return 0;
}

/** The drag's turn speed, fading to still when the pointer stops moving. */
export function dragTurnSpeed(input, now) {
  if (!input.dragging) return 0;
  if (now - input.lastMoveAt > 120) return 0;
  return input.dragSpeed;
}

/**
 * Wire the canvas and keys to `input`, calling `onFirstGesture` once when
 * the player first touches the game (so sound may start), and returning a
 * function that removes the listeners.
 */
export function bindInput(canvas, input, onFirstGesture) {
  let gestured = false;
  const gesture = () => {
    if (gestured) return;
    gestured = true;
    onFirstGesture();
  };
  const onKeyDown = (event) => {
    if (event.key === 'ArrowRight' || event.key === 'd' || event.key === 'D') {
      input.rightHeld = true;
      gesture();
      event.preventDefault();
    }
    if (event.key === 'ArrowLeft' || event.key === 'a' || event.key === 'A') {
      input.leftHeld = true;
      gesture();
      event.preventDefault();
    }
  };
  const onKeyUp = (event) => {
    if (event.key === 'ArrowRight' || event.key === 'd' || event.key === 'D') input.rightHeld = false;
    if (event.key === 'ArrowLeft' || event.key === 'a' || event.key === 'A') input.leftHeld = false;
  };
  const onPointerDown = (event) => {
    input.dragging = true;
    input.lastX = event.clientX;
    input.dragSpeed = 0;
    gesture();
    canvas.setPointerCapture(event.pointerId);
  };
  const onPointerMove = (event) => {
    if (!input.dragging) return;
    const dx = event.clientX - input.lastX;
    input.lastX = event.clientX;
    input.lastMoveAt = performance.now();
    // A sideways drag turns the cylinder: pixels become degrees, gently.
    input.dragSpeed = dx * 0.45;
  };
  const onPointerUp = () => {
    input.dragging = false;
    input.dragSpeed = 0;
  };
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  canvas.addEventListener('pointerdown', onPointerDown);
  canvas.addEventListener('pointermove', onPointerMove);
  canvas.addEventListener('pointerup', onPointerUp);
  canvas.addEventListener('pointercancel', onPointerUp);
  return () => {
    window.removeEventListener('keydown', onKeyDown);
    window.removeEventListener('keyup', onKeyUp);
    canvas.removeEventListener('pointerdown', onPointerDown);
    canvas.removeEventListener('pointermove', onPointerMove);
    canvas.removeEventListener('pointerup', onPointerUp);
    canvas.removeEventListener('pointercancel', onPointerUp);
  };
}
