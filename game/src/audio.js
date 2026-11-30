// The sea's sound, made in the browser: soft waves and a faint dock chime, nothing loaded.
// The sea quiets as boats come home — its gain follows the dim level, easing, never jumping.

/** The master volume of the sea at the start, before any boat is home. */
const SEA_START_GAIN = 0.11;
/** How much of the sea is left when every boat is home. */
const SEA_END_FRACTION = 0.15;

export function createAudio() {
  let context = null;
  let seaGain = null;
  let waveSource = null;
  let started = false;

  /** Build the graph on the first gesture, when the browser allows sound. */
  function ensure() {
    if (context) return true;
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return false;
      context = new AudioContext();
      seaGain = context.createGain();
      seaGain.gain.value = 0;
      seaGain.connect(context.destination);
      // Two seconds of brown noise, looped through a low pass: the wash of the sea.
      const length = context.sampleRate * 2;
      const buffer = context.createBuffer(1, length, context.sampleRate);
      const data = buffer.getChannelData(0);
      let last = 0;
      for (let i = 0; i < length; i += 1) {
        const white = Math.random() * 2 - 1;
        last = (last + 0.02 * white) / 1.02;
        data[i] = last * 3.2;
      }
      waveSource = context.createBufferSource();
      waveSource.buffer = buffer;
      waveSource.loop = true;
      const filter = context.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 420;
      waveSource.connect(filter);
      filter.connect(seaGain);
      waveSource.start();
      return true;
    } catch {
      context = null;
      return false;
    }
  }

  function start() {
    if (started) return;
    if (!ensure()) return;
    started = true;
    if (context.state === 'suspended') context.resume().catch(() => {});
    seaGain.gain.setTargetAtTime(SEA_START_GAIN, context.currentTime, 1.5);
  }

  /** The sea's volume follows the dim level: 1 at the start, SEA_END_FRACTION at the end. */
  function setDim(dim) {
    if (!context || !seaGain) return;
    const target = SEA_START_GAIN * (1 - dim * (1 - SEA_END_FRACTION));
    seaGain.gain.setTargetAtTime(target, context.currentTime, 1.2);
  }

  /** One soft chime when a boat docks: two low sine notes, barely there. */
  function chime() {
    if (!context) return;
    const now = context.currentTime;
    const notes = [523.25, 392.0];
    notes.forEach((frequency, index) => {
      const oscillator = context.createOscillator();
      oscillator.type = 'sine';
      oscillator.frequency.value = frequency;
      const gain = context.createGain();
      const startAt = now + index * 0.35;
      gain.gain.setValueAtTime(0, startAt);
      gain.gain.linearRampToValueAtTime(0.05, startAt + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.0001, startAt + 1.6);
      oscillator.connect(gain);
      gain.connect(context.destination);
      oscillator.start(startAt);
      oscillator.stop(startAt + 1.8);
    });
  }

  /** A slow swell under the breathing cue, one soft rise per breath in. */
  function breathTone() {
    if (!context) return;
    const now = context.currentTime;
    const oscillator = context.createOscillator();
    oscillator.type = 'sine';
    oscillator.frequency.value = 196.0;
    const gain = context.createGain();
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(0.035, now + 3.5);
    gain.gain.linearRampToValueAtTime(0, now + 5.5);
    oscillator.connect(gain);
    gain.connect(context.destination);
    oscillator.start(now);
    oscillator.stop(now + 5.6);
  }

  return { start, setDim, chime, breathTone };
}
