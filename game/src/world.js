// The session's state: one slow lamp, eight paper boats, the dimming, the breathing cue.
// Nothing here hurries: the lamp turns at one gentle pace, a boat trusts the beam only after
// it has rested on it a while, and the dark comes on one eased step at a time.

import {
  BOAT_COUNT, BREATH, DIM_EASE, DUSK_SECONDS, DWELL_SECONDS, LAMP, SAIL_SECONDS,
} from './config.js';
import { range } from './random.js';

export const EVENT_DOCK = 'dock';
export const EVENT_BREATH = 'breath';
export const EVENT_DONE = 'done';

/** Jetty slots the boats sail home to, left to right along the wooden jetty. */
const JETTY = { x0: 292, x1: 540, y: 606 };

function boatSpot(random, index) {
  // Eight boats spread across the open water, right of the jetty, nearest first: the angle
  // grows with the index and the height on the water grows with it, so the far boats sit near
  // the horizon and the near ones low in front — every boat floats on the water, in frame,
  // and none ever sits on the jetty or in the sky.
  const angle = 0.22 + (index / (BOAT_COUNT - 1)) * 0.47 + range(random, -0.015, 0.015);
  const height = 566 + (index / (BOAT_COUNT - 1)) * 94 + Math.sin(index * 1.7) * 16 + range(random, -6, 6);
  const distance = Math.min((height - LAMP.y) / Math.sin(angle), (1200 - LAMP.x) / Math.cos(angle));
  return {
    angle,
    distance,
    homeX: JETTY.x0 + (index / (BOAT_COUNT - 1)) * (JETTY.x1 - JETTY.x0),
    homeY: JETTY.y + 22 + range(random, -3, 3),
    bobPhase: range(random, 0, Math.PI * 2),
    dwell: 0,
    sailing: 0,
    docked: false,
    x: 0,
    y: 0,
  };
}

export function createWorld(random) {
  const boats = [];
  for (let i = 0; i < BOAT_COUNT; i += 1) boats.push(boatSpot(random, i));
  const state = {
    phase: 'play',
    lampAngle: LAMP.startAngle,
    targetAngle: LAMP.startAngle,
    dim: 0,
    dimTarget: 0,
    time: 0,
    duskTimer: 0,
    breathTime: 0,
    breathIndex: 0,
    breathIn: true,
    breathRadius: 0.25,
    boats,
    guided: -1,
  };
  const listeners = [];

  function on(event, fn) {
    listeners.push({ event, fn });
  }
  function emit(event, detail) {
    for (const listener of listeners) {
      if (listener.event === event) listener.fn(detail);
    }
  }

  function placeBoat(boat, time) {
    const bob = Math.sin(time * 0.5 + boat.bobPhase) * 2;
    if (boat.docked) {
      boat.x = boat.homeX;
      boat.y = boat.homeY + bob * 0.4;
      return;
    }
    if (boat.sailing > 0) {
      const t = boat.sailing;
      const ease = t * t * (3 - 2 * t);
      const fromX = LAMP.x + Math.cos(boat.angle) * boat.distance;
      const fromY = LAMP.y + Math.sin(boat.angle) * boat.distance;
      // A gentle arc home: out across the water, then in to the jetty.
      const midX = (fromX + boat.homeX) / 2;
      const midY = Math.min(fromY, boat.homeY) - 26 * Math.sin(Math.PI * ease);
      boat.x = (1 - ease) * (1 - ease) * fromX + 2 * (1 - ease) * ease * midX + ease * ease * boat.homeX;
      boat.y = (1 - ease) * (1 - ease) * fromY + 2 * (1 - ease) * ease * midY + ease * ease * boat.homeY + bob * 0.4;
      return;
    }
    boat.x = LAMP.x + Math.cos(boat.angle) * boat.distance;
    boat.y = LAMP.y + Math.sin(boat.angle) * boat.distance + bob;
  }

  function dockedCount() {
    return boats.filter((boat) => boat.docked).length;
  }

  function update(dt, audio) {
    state.time += dt;
    // The lamp eases toward where the player asked, never faster than its calm pace.
    const diff = state.targetAngle - state.lampAngle;
    const step = Math.max(-LAMP.maxTurn * dt, Math.min(LAMP.maxTurn * dt, diff));
    state.lampAngle += step;
    state.lampAngle = Math.max(LAMP.minAngle, Math.min(LAMP.maxAngle, state.lampAngle));

    // The dark eases toward its step, never jumping.
    state.dim += (state.dimTarget - state.dim) * Math.min(1, DIM_EASE * dt);
    if (audio) audio.setDim(state.dim);

    if (state.phase === 'play') {
      // The boat nearest the middle of the beam, if any, gathers trust while lit.
      let nearest = -1;
      let nearestGap = Infinity;
      for (let i = 0; i < boats.length; i += 1) {
        const boat = boats[i];
        if (boat.docked || boat.sailing > 0) continue;
        const gap = Math.abs(boat.angle - state.lampAngle);
        if (gap < LAMP.halfWidth && gap < nearestGap) {
          nearest = i;
          nearestGap = gap;
        }
      }
      state.guided = nearest;
      for (let i = 0; i < boats.length; i += 1) {
        const boat = boats[i];
        if (boat.docked || boat.sailing > 0) continue;
        if (i === nearest) {
          boat.dwell += dt;
          if (boat.dwell >= DWELL_SECONDS) {
            boat.sailing = 0.0001;
            boat.dwell = 0;
          }
        } else {
          boat.dwell = Math.max(0, boat.dwell - dt * 2);
        }
      }
      // Sailing boats glide home; one that arrives docks and dims the room a step.
      for (const boat of boats) {
        if (boat.sailing > 0 && !boat.docked) {
          boat.sailing += dt / SAIL_SECONDS;
          if (boat.sailing >= 1) {
            boat.sailing = 0;
            boat.docked = true;
            const count = dockedCount();
            state.dimTarget = count / BOAT_COUNT;
            emit(EVENT_DOCK, { count, total: BOAT_COUNT });
            if (audio) audio.chime();
            if (count === BOAT_COUNT) {
              state.phase = 'dusk';
              state.duskTimer = 0;
            }
          }
        }
      }
    } else if (state.phase === 'dusk') {
      state.duskTimer += dt;
      state.dimTarget = 1;
      if (state.duskTimer >= DUSK_SECONDS) {
        state.phase = 'breath';
        state.breathTime = 0;
        state.breathIndex = 0;
        state.breathIn = true;
        emit(EVENT_BREATH, {});
        if (audio) audio.breathTone();
      }
    } else if (state.phase === 'breath') {
      state.breathTime += dt;
      const cycle = BREATH.inSeconds + BREATH.outSeconds;
      const index = Math.floor(state.breathTime / cycle);
      const within = state.breathTime - index * cycle;
      const wasIn = state.breathIn;
      if (index !== state.breathIndex) {
        state.breathIndex = index;
        if (index >= BREATH.count) {
          state.phase = 'done';
          emit(EVENT_DONE, {});
          return;
        }
      }
      if (within < BREATH.inSeconds) {
        state.breathIn = true;
        const t = within / BREATH.inSeconds;
        state.breathRadius = 0.25 + 0.75 * (t * t * (3 - 2 * t));
      } else {
        state.breathIn = false;
        const t = (within - BREATH.inSeconds) / BREATH.outSeconds;
        state.breathRadius = 1 - 0.75 * (t * t * (3 - 2 * t));
      }
      if (state.breathIn !== wasIn && state.breathIn) {
        if (audio) audio.breathTone();
      }
    }

    for (const boat of boats) placeBoat(boat, state.time);
  }

  for (const boat of boats) placeBoat(boat, 0);

  return { state, update, on, dockedCount };
}
