// The closing breathing cue: after the last shape settles, the mobile fades
// and a single soft circle breathes with the player — in for four slow
// seconds, out for six — three breaths, then good night. No counting, no
// score, just the cue.

import { BREATH_IN_S, BREATH_OUT_S, BREATH_COUNT } from './config.js';

export class BreathingCue {
  constructor() {
    this.active = false;
    this.phaseTime = 0; // seconds inside the current breath phase
    this.breath = 0; // breaths finished
    this.finished = false;
  }

  begin() {
    this.active = true;
    this.phaseTime = 0;
    this.breath = 0;
    this.finished = false;
  }

  get phase() {
    if (!this.active) return 'idle';
    if (this.finished) return 'goodnight';
    return this.breath % 2 === 0 ? 'in' : 'out';
  }

  // 0..1: how far the circle has grown in the current phase.
  get progress() {
    if (!this.active) return 0;
    if (this.finished) return 0;
    const dur = this.phase === 'in' ? BREATH_IN_S : BREATH_OUT_S;
    return Math.min(1, this.phaseTime / dur);
  }

  update(dt) {
    if (!this.active || this.finished) return;
    this.phaseTime += dt;
    const dur = this.phase === 'in' ? BREATH_IN_S : BREATH_OUT_S;
    if (this.phaseTime >= dur) {
      this.phaseTime = 0;
      this.breath += 1;
      if (this.breath >= BREATH_COUNT * 2) this.finished = true;
    }
  }

  // For screenshots: jump straight to a chosen moment of the cue.
  setState(phase, progress) {
    this.active = true;
    this.finished = false;
    this.breath = phase === 'in' ? 0 : 1;
    this.phaseTime = progress * (phase === 'in' ? BREATH_IN_S : BREATH_OUT_S);
  }
}
