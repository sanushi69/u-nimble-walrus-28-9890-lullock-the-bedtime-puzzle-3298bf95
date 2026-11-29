// The mobile itself: one slow rotating ring, and the rules for settling.
// The player turns the ring; a shape settles into its wall shadow only when
// it is close to its shadow AND the ring is turning slowly. Rushing past a
// shadow does nothing — the puzzle rewards slowness, never speed.

import {
  SHAPES,
  SHADOW_ANGLE,
  SETTLE_TOLERANCE_DEG,
  SETTLE_MAX_SPEED_DEG,
  FRICTION,
} from './config.js';

function normDeg(a) {
  let v = a % 360;
  if (v > 180) v -= 360;
  if (v < -180) v += 360;
  return v;
}

export class Mobile {
  constructor() {
    this.angle = 0; // degrees, where the ring is turned to
    this.velocity = 0; // degrees per second, eases to a stop
    this.dragging = false;
    this.settled = new Set(); // shape ids that found their shadow
    this.settleAnim = new Map(); // shape id -> 0..1 settle animation
    this.sway = 0; // gentle pendulum sway, visual only
    this.time = 0;
  }

  get settledCount() {
    return this.settled.size;
  }

  get done() {
    return this.settled.size === SHAPES.length;
  }

  // Where shape `shape` hangs on the ring right now, in degrees.
  worldAngle(shape) {
    return normDeg(this.angle + shape.phi);
  }

  // How far shape `shape` is from its own shadow, in degrees.
  distanceToShadow(shape) {
    return Math.abs(normDeg(this.worldAngle(shape) - SHADOW_ANGLE[shape.id]));
  }

  // The nearest shape that has not settled yet, and its distance.
  nearestUnsettled() {
    let best = null;
    let bestDist = Infinity;
    for (const shape of SHAPES) {
      if (this.settled.has(shape.id)) continue;
      const d = this.distanceToShadow(shape);
      if (d < bestDist) {
        bestDist = d;
        best = shape;
      }
    }
    return { shape: best, distance: bestDist };
  }

  turnBy(deg) {
    this.angle = normDeg(this.angle + deg);
  }

  nudge(deg) {
    this.velocity = deg * 12;
    this.turnBy(deg);
  }

  update(dt) {
    this.time += dt;
    this.sway = Math.sin(this.time * 0.45) * 1.6;
    // Friction always applies, so the ring glides to a stop whether it was
    // dragged or nudged — and a slow drag never builds up speed.
    this.velocity *= Math.pow(FRICTION, dt * 60);
    if (Math.abs(this.velocity) < 0.02) this.velocity = 0;
    if (!this.dragging) this.turnBy(this.velocity * dt);
    // Settle: close to the shadow, and turning slowly enough to notice it.
    for (const shape of SHAPES) {
      if (this.settled.has(shape.id)) continue;
      if (this.distanceToShadow(shape) <= SETTLE_TOLERANCE_DEG
        && Math.abs(this.velocity) <= SETTLE_MAX_SPEED_DEG) {
        this.settled.add(shape.id);
        this.settleAnim.set(shape.id, 0);
      }
    }
    for (const [id, t] of this.settleAnim) {
      if (t < 1) this.settleAnim.set(id, Math.min(1, t + dt / 0.9));
    }
  }

  // For screenshots and testing: put the session in a chosen state at once.
  setState(settledIds, angle) {
    this.settled = new Set(settledIds);
    this.settleAnim = new Map(settledIds.map((id) => [id, 1]));
    this.angle = angle;
    this.velocity = 0;
  }
}
