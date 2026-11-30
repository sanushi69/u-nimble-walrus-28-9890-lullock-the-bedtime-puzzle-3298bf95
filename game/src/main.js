// Boot and the one loop: input is read every frame, the world advances in fixed 1/60 s steps
// (several in a slow frame, none in a fast one), and the renderer paints what is there.
// The session moves between three screens: the harbour, the breathing cue, and sleep.
// ?seed=N fixes the boats' layout. ?shot=start|play|late|end (with &seed=N) stages that scene
// instead of running the loop, paints it twice and sets window.__shotReady for a screenshot.

import { STEP } from './config.js';
import { createRandom } from './random.js';
import { createWorld, EVENT_BREATH, EVENT_DOCK, EVENT_DONE } from './world.js';
import { ACTION_RESTART, createInput } from './input.js';
import { createAudio } from './audio.js';
import { createRenderer } from './render.js';
import { stageShot } from './shots.js';

/** The longest frame the loop catches up on; a longer stall (a hidden tab) is dropped, not replayed. */
const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const audio = createAudio();
let world = createWorld(createRandom(seed));
const renderer = createRenderer(canvas);
const input = createInput(canvas, world, audio);

function setStatus(text) {
  status.textContent = text;
}

function describe(world) {
  const count = world.dockedCount();
  if (world.state.phase === 'play') {
    return count === 0
      ? 'Lullock, the lighthouse keeper. Turn the lamp slowly to guide the first paper boat home.'
      : `Lullock, the lighthouse keeper. ${count} of 8 boats home. Turn the lamp slowly to guide the next one.`;
  }
  if (world.state.phase === 'dusk') return 'Every boat is home. The lamp is going dark.';
  if (world.state.phase === 'breath') {
    return `Breathe ${world.state.breathIn ? 'in' : 'out'}, slowly. Breath ${Math.min(world.state.breathIndex + 1, 3)} of 3.`;
  }
  return 'Sleep well. Every boat is home, and the lamp is dark.';
}

world.on(EVENT_DOCK, () => setStatus(describe(world)));
world.on(EVENT_BREATH, () => setStatus(describe(world)));
world.on(EVENT_DONE, () => setStatus(describe(world)));
input.on(ACTION_RESTART, () => {
  world = createWorld(createRandom(seed));
  setStatus(describe(world));
});

setStatus(describe(world));

function runShot(name) {
  const scene = stageShot(name, world);
  void scene;
  let painted = 0;
  function paint() {
    renderer.draw(world.state, world.state.time);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  let last = performance.now();
  let accumulator = 0;
  function frame(now) {
    const elapsed = Math.min(MAX_FRAME, (now - last) / 1000);
    last = now;
    accumulator += elapsed;
    input.applyKeys(elapsed);
    while (accumulator >= STEP) {
      world.update(STEP, audio);
      accumulator -= STEP;
    }
    renderer.draw(world.state, world.state.time);
    if (world.state.phase === 'play') {
      const count = world.dockedCount();
      const text = describe(world);
      if (status.textContent !== text) setStatus(text);
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
