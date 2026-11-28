// Soft sound, made in the browser and nowhere else: a plucked note for
// each settled pin, and a low warm pad that hums under the tune and quiets
// as the room dims. No sound files, no network, and nothing starts until
// the player first touches the game, as browsers require.
import { VOLUME_START } from './config.js';

/** A fresh sound board: no audio context yet, the pad not yet humming. */
export function freshAudio() {
  return { context: null, master: null, pad: null, padGain: null, started: false };
}

/** Open the audio context on the player's first gesture and start the pad. */
export function startAudio(audio) {
  if (audio.started) return;
  try {
    const context = new (window.AudioContext || window.webkitAudioContext)();
    const master = context.createGain();
    master.gain.value = VOLUME_START * 0.5;
    master.connect(context.destination);
    // The pad: two low sines a fifth apart, barely there, like a held breath.
    const padGain = context.createGain();
    padGain.gain.value = 0.05;
    padGain.connect(master);
    for (const freq of [130.81, 196.0]) {
      const osc = context.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = freq;
      osc.connect(padGain);
      osc.start();
    }
    audio.context = context;
    audio.master = master;
    audio.padGain = padGain;
    audio.pad = true;
    audio.started = true;
  } catch {
    // Silence is fine: the game is complete without sound.
    audio.started = false;
  }
}

/** Play one soft plucked note, the pin's own tone, then let it ring out. */
export function pluckNote(audio, freq) {
  if (!audio.started || audio.context === null) return;
  const context = audio.context;
  const osc = context.createOscillator();
  osc.type = 'triangle';
  osc.frequency.value = freq;
  const gain = context.createGain();
  const now = context.currentTime;
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(0.5, now + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.8);
  osc.connect(gain);
  gain.connect(audio.master);
  osc.start(now);
  osc.stop(now + 3);
}

/** Let the master volume and the pad follow the room's quieting. */
export function setAudioVolume(audio, volume) {
  if (!audio.started || audio.context === null || audio.master === null) return;
  const now = audio.context.currentTime;
  audio.master.gain.setTargetAtTime(0.5 * volume, now, 0.8);
  if (audio.padGain !== null) audio.padGain.gain.setTargetAtTime(0.05 * volume, now, 0.8);
}
