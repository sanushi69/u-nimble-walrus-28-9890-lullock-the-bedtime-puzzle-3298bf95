// The lullaby: a slow original melody played on soft sine tones, generated
// with WebAudio — no sound files. It starts only after the player's first
// touch, and it quiets a step every time a shape settles. Nothing here is
// sudden: notes fade in and out, and the volume only ever moves downwards.

// An original lullaby in C major, one slow note a bar, no repeats of any
// known tune.
const MELODY = [
  523.25, 587.33, 659.25, 783.99, 659.25, 587.33, 523.25, 0,
  440.0, 523.25, 587.33, 659.25, 587.33, 523.25, 440.0, 0,
  523.25, 659.25, 783.99, 880.0, 783.99, 659.25, 587.33, 523.25,
  587.33, 523.25, 440.0, 392.0, 440.0, 0, 0, 0,
];
const NOTE_S = 1.15; // a slow, unhurried bar

export class Lullaby {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.volume = 0;
    this.targetVolume = 0;
    this.noteIndex = 0;
    this.nextNoteAt = 0;
    this.started = false;
  }

  // Call from a user gesture: browsers only allow sound after one.
  begin() {
    if (this.started) return;
    this.started = true;
    try {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0;
      this.master.connect(this.ctx.destination);
      this.nextNoteAt = this.ctx.currentTime + 0.2;
    } catch {
      this.ctx = null;
    }
  }

  setVolume(v) {
    this.targetVolume = v;
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(v, this.ctx.currentTime, 1.5);
    }
  }

  // One soft tone with a slow attack and a long, gentle release.
  playNote(freq, when, dur) {
    if (!this.ctx || freq === 0) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0, when);
    gain.gain.linearRampToValueAtTime(0.5, when + 0.25);
    gain.gain.setTargetAtTime(0, when + dur * 0.55, 0.5);
    osc.connect(gain);
    gain.connect(this.master);
    osc.start(when);
    osc.stop(when + dur + 1.2);
    // A faint octave shimmer above the note, much quieter.
    const shimmer = this.ctx.createOscillator();
    const shimmerGain = this.ctx.createGain();
    shimmer.type = 'triangle';
    shimmer.frequency.value = freq * 2;
    shimmerGain.gain.setValueAtTime(0, when);
    shimmerGain.gain.linearRampToValueAtTime(0.06, when + 0.3);
    shimmerGain.gain.setTargetAtTime(0, when + dur * 0.5, 0.6);
    shimmer.connect(shimmerGain);
    shimmerGain.connect(this.master);
    shimmer.start(when);
    shimmer.stop(when + dur + 1.0);
  }

  // A soft two-note chime when a shape settles into its shadow.
  settleChime() {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    this.playNote(783.99, now, 1.4);
    this.playNote(1046.5, now + 0.35, 1.8);
  }

  tick() {
    if (!this.ctx || !this.started) return;
    if (this.ctx.state === 'suspended') void this.ctx.resume();
    const now = this.ctx.currentTime;
    while (this.nextNoteAt < now + 0.6) {
      const freq = MELODY[this.noteIndex % MELODY.length];
      this.playNote(freq, this.nextNoteAt, NOTE_S);
      this.noteIndex += 1;
      this.nextNoteAt += NOTE_S;
    }
  }
}
