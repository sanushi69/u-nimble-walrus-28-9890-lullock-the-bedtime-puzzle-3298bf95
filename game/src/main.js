// Lullock: the little brass music box. One session is one slow rotating
// puzzle — the player turns the brass cylinder of a music box, pin by pin,
// to settle each note of a lullaby; with every settled note the lamplit
// room dims a little and the sound quiets a little, and when the last note
// has settled the session closes on a short breathing cue. No score, no
// timer, no fail state, no fast action: the whole point is a calm wind down.
// The game is plain static files (this index.html and its ES modules, no
// library and no network request) that open in desktop Chrome.
//
// Serve it locally with `node serve.ts`, then open http://localhost:8080.
// Screenshots: open ?shot=start, ?shot=turning, ?shot=dimmed, ?shot=breath.
import { VIEW } from './config.js';
import { freshTune, nextNote, settleNextNote, tuneComplete, tuneProgress } from './tune.js';
import { freshCylinder, releaseCylinder, turnCylinder } from './cylinder.js';
import { easeDimming, freshDimming } from './dimming.js';
import { freshAudio, pluckNote, setAudioVolume, startAudio } from './audio.js';
import { freshBreath, stepBreath, BREATH_DONE } from './breath.js';
import { bindInput, dragTurnSpeed, freshInput, keysTurnSpeed } from './input.js';
import { drawScene } from './render.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const ctx = canvas.getContext('2d');

const state = {
  tune: freshTune(),
  cylinder: freshCylinder(),
  dimming: freshDimming(),
  audio: freshAudio(),
  input: freshInput(),
  breath: freshBreath(),
  breathing: false,
  finished: false,
};

/** Fit the canvas to the window while keeping the scene's proportions. */
function fitCanvas() {
  const scale = Math.min(window.innerWidth / VIEW.width, window.innerHeight / VIEW.height);
  const ratio = window.devicePixelRatio || 1;
  canvas.width = Math.round(VIEW.width * scale * ratio);
  canvas.height = Math.round(VIEW.height * scale * ratio);
  canvas.style.width = `${Math.round(VIEW.width * scale)}px`;
  canvas.style.height = `${Math.round(VIEW.height * scale)}px`;
  ctx.setTransform(canvas.width / VIEW.width, 0, 0, canvas.height / VIEW.height, 0, 0);
}

function announce(words) {
  status.textContent = words;
}

/** Begin again from the start, the cylinder waiting for its first turn. */
function restartSession() {
  state.tune = freshTune();
  state.cylinder = freshCylinder();
  state.dimming = freshDimming();
  state.breath = freshBreath();
  state.breathing = false;
  state.finished = false;
  announce('Lullock: turn the cylinder slowly to settle the first note.');
}

bindInput(canvas, state.input, () => startAudio(state.audio));
canvas.addEventListener('pointerdown', () => {
  if (state.finished) restartSession();
});
window.addEventListener('keydown', (event) => {
  if (state.finished && (event.key === 'ArrowLeft' || event.key === 'ArrowRight')) restartSession();
});
window.addEventListener('resize', fitCanvas);
fitCanvas();

// A screenshot scene (?shot=start|turning|dimmed|breath) stages the real
// state and holds it still, so the frame is a true moment of the session.
const shot = new URLSearchParams(window.location.search).get('shot');
if (shot !== null) {
  announce(stageShot(shot, state));
  drawScene(ctx, state);
} else {
  announce('Lullock: turn the cylinder slowly to settle the first note.');
  let last = performance.now();
  const frame = (now) => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (!state.breathing) {
      const wanted = state.input.dragging ? dragTurnSpeed(state.input, now) : keysTurnSpeed(state.input);
      let settledNow = false;
      if (wanted !== 0) {
        settledNow = turnCylinder(state.cylinder, wanted, state.tune.settled, dt);
      } else {
        settledNow = releaseCylinder(state.cylinder, state.tune.settled, dt);
      }
      if (settledNow && !tuneComplete(state.tune)) {
        const note = settleNextNote(state.tune);
        if (note !== null) pluckNote(state.audio, note.freq);
        announce(`Note ${state.tune.settled} of the lullaby settled; the room dims a little.`);
      }
      easeDimming(state.dimming, tuneProgress(state.tune), dt);
      setAudioVolume(state.audio, state.dimming.volume);
      if (tuneComplete(state.tune) && state.cylinder.resting) {
        state.breathing = true;
        state.breath = freshBreath();
        announce('The tune is done. Breathe in…');
      }
    } else {
      stepBreath(state.breath, dt);
      if (state.breath.phase === BREATH_DONE) state.finished = true;
    }
    drawScene(ctx, state);
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}
