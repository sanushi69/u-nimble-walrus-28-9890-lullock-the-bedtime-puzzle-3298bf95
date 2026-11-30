// Everything the eye sees, drawn on one canvas: the night harbour, the lighthouse and its beam,
// the paper boats, the jetty, and the breathing cue. The scene is painted bright, then a dark
// veil eases over it as boats come home — so the dimming is always smooth, never a jump.

import { BOAT_COUNT, BREATH, DWELL_SECONDS, FIELD, FONT, LAMP, PALETTE } from './config.js';
import { createRandom, range } from './random.js';

const HORIZON_Y = 556;
const SEA_BOTTOM = 720;

function skyGradient(ctx, dim) {
  const gradient = ctx.createLinearGradient(0, 0, 0, HORIZON_Y);
  gradient.addColorStop(0, shade(PALETTE.skyTop, 1 - dim * 0.45));
  gradient.addColorStop(0.7, shade(PALETTE.skyMid, 1 - dim * 0.45));
  gradient.addColorStop(1, shade(PALETTE.horizon, 1 - dim * 0.4));
  return gradient;
}

/** Darken a hex colour by a factor (1 keeps it, 0 makes it black). */
function shade(hex, factor) {
  const n = Number.parseInt(hex.slice(1), 16);
  const r = Math.round(((n >> 16) & 255) * factor);
  const g = Math.round(((n >> 8) & 255) * factor);
  const b = Math.round((n & 255) * factor);
  return `rgb(${r},${g},${b})`;
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  const random = createRandom(20261130);
  const stars = [];
  for (let i = 0; i < 90; i += 1) {
    stars.push({ x: range(random, 20, FIELD.width - 20), y: range(random, 16, HORIZON_Y - 60), r: range(random, 0.6, 1.8), phase: range(random, 0, Math.PI * 2) });
  }
  const waveLines = [];
  for (let i = 0; i < 7; i += 1) {
    waveLines.push({ y: HORIZON_Y + 24 + i * 22, phase: range(random, 0, Math.PI * 2), speed: range(random, 0.12, 0.3) });
  }

  function fit() {
    const scale = Math.min(window.innerWidth / FIELD.width, window.innerHeight / FIELD.height);
    canvas.width = Math.round(FIELD.width * scale * window.devicePixelRatio);
    canvas.height = Math.round(FIELD.height * scale * window.devicePixelRatio);
    ctx.setTransform(canvas.width / FIELD.width, 0, 0, canvas.height / FIELD.height, 0, 0);
  }
  fit();
  window.addEventListener('resize', fit);

  function drawSky(state, time) {
    ctx.fillStyle = skyGradient(ctx, state.dim);
    ctx.fillRect(0, 0, FIELD.width, HORIZON_Y + 2);
    // Stars, twinkling almost too slowly to notice, fading a little as the night deepens.
    for (const star of stars) {
      const twinkle = 0.55 + 0.45 * Math.sin(time * 0.4 + star.phase);
      ctx.globalAlpha = twinkle * (1 - state.dim * 0.35);
      ctx.fillStyle = PALETTE.star;
      ctx.beginPath();
      ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    // The moon, high and soft, dimming with the rest of the sky.
    ctx.globalAlpha = 0.9 * (1 - state.dim * 0.4);
    ctx.fillStyle = PALETTE.moon;
    ctx.beginPath();
    ctx.arc(1120, 108, 34, 0, Math.PI * 2);
    ctx.fill();
    const moonGlow = ctx.createRadialGradient(1120, 108, 30, 1120, 108, 62);
    moonGlow.addColorStop(0, `rgba(233, 223, 196, ${0.22 * (1 - state.dim * 0.4)})`);
    moonGlow.addColorStop(1, 'rgba(233, 223, 196, 0)');
    ctx.globalAlpha = 1;
    ctx.fillStyle = moonGlow;
    ctx.beginPath();
    ctx.arc(1120, 108, 62, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawSea(state, time) {
    ctx.fillStyle = shade(PALETTE.seaDeep, 1 - state.dim * 0.4);
    ctx.fillRect(0, HORIZON_Y, FIELD.width, SEA_BOTTOM - HORIZON_Y);
    ctx.strokeStyle = shade(PALETTE.seaLine, 1 - state.dim * 0.4);
    ctx.lineWidth = 1.5;
    for (const line of waveLines) {
      ctx.globalAlpha = 0.35 * (1 - state.dim * 0.3);
      ctx.beginPath();
      for (let x = 0; x <= FIELD.width; x += 32) {
        const y = line.y + Math.sin(x * 0.012 + time * line.speed + line.phase) * 3;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }

  function drawBeam(state) {
    const lamp = { x: LAMP.x, y: LAMP.y };
    const angle = state.lampAngle;
    const reach = 1120;
    const half = 0.11;
    const glow = 1 - state.dim * 0.75;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const gradient = ctx.createRadialGradient(lamp.x, lamp.y, 10, lamp.x, lamp.y, reach);
    gradient.addColorStop(0, `rgba(255, 217, 160, ${0.38 * glow})`);
    gradient.addColorStop(0.5, `rgba(255, 217, 160, ${0.10 * glow})`);
    gradient.addColorStop(1, 'rgba(255, 217, 160, 0)');
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.moveTo(lamp.x, lamp.y);
    ctx.arc(lamp.x, lamp.y, reach, angle - half, angle + half);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    // The lamp's own warm glow.
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const halo = ctx.createRadialGradient(lamp.x, lamp.y, 2, lamp.x, lamp.y, 46);
    halo.addColorStop(0, `rgba(255, 217, 160, ${0.8 * glow})`);
    halo.addColorStop(1, 'rgba(255, 217, 160, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(lamp.x, lamp.y, 46, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawLighthouse(state) {
    // The rocks the lighthouse stands on.
    ctx.fillStyle = shade(PALETTE.rock, 1 - state.dim * 0.35);
    ctx.beginPath();
    ctx.ellipse(150, 668, 190, 62, 0, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(300, 690, 150, 40, 0, Math.PI, Math.PI * 2);
    ctx.fill();
    // The tower: a tapered cream column with two soft terracotta bands.
    ctx.fillStyle = shade(PALETTE.towerCream, 1 - state.dim * 0.4);
    ctx.beginPath();
    ctx.moveTo(128, 648);
    ctx.lineTo(148, 392);
    ctx.lineTo(188, 392);
    ctx.lineTo(208, 648);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = shade(PALETTE.towerBand, 1 - state.dim * 0.4);
    ctx.fillRect(137, 520, 62, 26);
    ctx.fillRect(143, 446, 50, 24);
    // The gallery and the lamp room.
    ctx.fillStyle = shade(PALETTE.towerRoof, 1 - state.dim * 0.35);
    ctx.fillRect(138, 382, 60, 12);
    ctx.fillStyle = shade(PALETTE.towerCream, 1 - state.dim * 0.4);
    ctx.fillRect(150, 348, 36, 34);
    ctx.fillStyle = `rgba(255, 217, 160, ${0.95 * (1 - state.dim * 0.8)})`;
    ctx.fillRect(156, 354, 24, 22);
    ctx.fillStyle = shade(PALETTE.towerRoof, 1 - state.dim * 0.35);
    ctx.beginPath();
    ctx.moveTo(146, 348);
    ctx.lineTo(168, 326);
    ctx.lineTo(190, 348);
    ctx.closePath();
    ctx.fill();
  }

  function drawJetty(state) {
    // The wooden jetty the boats sail home to, with one small lamp per boat home.
    ctx.fillStyle = shade(PALETTE.jettyWood, 1 - state.dim * 0.35);
    ctx.fillRect(238, 600, 330, 12);
    ctx.fillRect(238, 600, 330, 3);
    for (let x = 260; x <= 548; x += 36) {
      ctx.fillRect(x, 612, 8, 26);
    }
    for (let i = 0; i < BOAT_COUNT; i += 1) {
      const boat = state.boats[i];
      const x = boat.homeX;
      const lit = boat.docked;
      ctx.fillStyle = shade(PALETTE.jettyWood, 1 - state.dim * 0.35);
      ctx.fillRect(x - 2, 584, 4, 18);
      if (lit) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        const glow = ctx.createRadialGradient(x, 580, 1, x, 580, 18);
        glow.addColorStop(0, 'rgba(255, 206, 138, 0.85)');
        glow.addColorStop(1, 'rgba(255, 206, 138, 0)');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(x, 580, 18, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      ctx.fillStyle = lit ? PALETTE.jettyLamp : shade(PALETTE.muted, 0.7);
      ctx.beginPath();
      ctx.arc(x, 580, 4, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawBoat(boat, state, time) {
    const y = boat.y;
    const lit = state.guided === state.boats.indexOf(boat) && !boat.docked && boat.sailing === 0;
    // A paper boat: a folded hull and a little sail, cream against the dark water.
    ctx.save();
    ctx.translate(boat.x, y);
    ctx.scale(1.25, 1.25);
    ctx.fillStyle = shade(PALETTE.boatPaper, 1 - state.dim * 0.35);
    ctx.beginPath();
    ctx.moveTo(-17, 0);
    ctx.lineTo(17, 0);
    ctx.lineTo(9, 11);
    ctx.lineTo(-9, 11);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = shade(PALETTE.boatShade, 1 - state.dim * 0.35);
    ctx.beginPath();
    ctx.moveTo(-17, 0);
    ctx.lineTo(0, -15);
    ctx.lineTo(0, 0);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = shade(PALETTE.boatPaper, 1 - state.dim * 0.3);
    ctx.beginPath();
    ctx.moveTo(0, -15);
    ctx.lineTo(15, 0);
    ctx.lineTo(0, 0);
    ctx.closePath();
    ctx.fill();
    // Its tiny lantern, lit while it waits, warm once it is home.
    ctx.fillStyle = boat.docked ? PALETTE.jettyLamp : `rgba(255, 206, 138, ${0.85 * (1 - state.dim * 0.5)})`;
    ctx.beginPath();
    ctx.arc(2, -4, 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    // The trust ring: while the beam rests on a boat, a soft ring fills around it.
    if (lit && boat.dwell > 0) {
      const fraction = Math.min(1, boat.dwell / DWELL_SECONDS);
      ctx.strokeStyle = 'rgba(240, 231, 211, 0.85)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(boat.x, y - 2, 32, -Math.PI / 2, -Math.PI / 2 + fraction * Math.PI * 2);
      ctx.stroke();
    }
    void time;
  }

  function drawText(state) {
    ctx.textAlign = 'left';
    ctx.fillStyle = PALETTE.text;
    ctx.font = `600 44px ${FONT}`;
    ctx.fillText('Lullock', 36, 64);
    ctx.font = `400 20px ${FONT}`;
    ctx.fillStyle = PALETTE.muted;
    ctx.fillText('the lighthouse keeper', 38, 94);
    // Progress: eight small boat dots, filling in as boats come home.
    const count = state.boats.filter((boat) => boat.docked).length;
    ctx.font = `400 17px ${FONT}`;
    ctx.fillStyle = PALETTE.muted;
    ctx.fillText(`${count} of ${BOAT_COUNT} boats home`, 38, 132);
    for (let i = 0; i < BOAT_COUNT; i += 1) {
      const x = 38 + i * 22;
      ctx.fillStyle = state.boats[i].docked ? PALETTE.jettyLamp : 'rgba(154, 165, 189, 0.45)';
      ctx.beginPath();
      ctx.arc(x, 152, 5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.textAlign = 'center';
    ctx.font = `400 19px ${FONT}`;
    ctx.fillStyle = PALETTE.text;
    if (state.phase === 'play') {
      ctx.fillText('Drag slowly — or hold ← → — to turn the lamp. Rest its light on a boat to guide it home.', FIELD.width / 2, 700);
    } else if (state.phase === 'dusk') {
      ctx.fillText('Every boat is home. The lamp is going dark…', FIELD.width / 2, 700);
    }
    ctx.textAlign = 'left';
  }

  function drawBreath(state) {
    // The whole room is dark now; one soft ring breathes, in and out, three times.
    ctx.fillStyle = 'rgba(10, 14, 26, 0.92)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    const cx = FIELD.width / 2;
    const cy = 330;
    const radius = 46 + state.breathRadius * 120;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const glow = ctx.createRadialGradient(cx, cy, 10, cx, cy, radius + 40);
    glow.addColorStop(0, 'rgba(217, 203, 166, 0.30)');
    glow.addColorStop(1, 'rgba(217, 203, 166, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(cx, cy, radius + 40, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    ctx.strokeStyle = PALETTE.breathRing;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.textAlign = 'center';
    ctx.fillStyle = PALETTE.text;
    ctx.font = `400 34px ${FONT}`;
    ctx.fillText(state.breathIn ? 'Breathe in…' : 'Breathe out…', cx, cy + 12);
    ctx.font = `400 19px ${FONT}`;
    ctx.fillStyle = PALETTE.muted;
    ctx.fillText(`Breath ${Math.min(state.breathIndex + 1, BREATH.count)} of ${BREATH.count}`, cx, 560);
    ctx.textAlign = 'left';
  }

  function drawDone() {
    ctx.fillStyle = 'rgba(10, 14, 26, 0.94)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.textAlign = 'center';
    ctx.fillStyle = PALETTE.text;
    ctx.font = `400 44px ${FONT}`;
    ctx.fillText('Sleep well.', FIELD.width / 2, 330);
    ctx.font = `400 19px ${FONT}`;
    ctx.fillStyle = PALETTE.muted;
    ctx.fillText('Every boat is home, and the lamp is dark. Click, or press R, to keep another watch.', FIELD.width / 2, 380);
    ctx.textAlign = 'left';
  }

  function draw(state, time) {
    ctx.clearRect(0, 0, FIELD.width, FIELD.height);
    if (state.phase === 'breath') {
      drawSky(state, time);
      drawSea(state, time);
      drawLighthouse(state);
      drawBreath(state);
      return;
    }
    if (state.phase === 'done') {
      drawDone();
      return;
    }
    drawSky(state, time);
    drawSea(state, time);
    drawJetty(state);
    drawBeam(state);
    drawLighthouse(state);
    for (const boat of state.boats) drawBoat(boat, state, time);
    // The veil: the room dims one smooth step per boat home.
    if (state.dim > 0.005) {
      ctx.fillStyle = `rgba(8, 12, 26, ${state.dim * 0.5})`;
      ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    }
    drawText(state);
  }

  return { draw };
}
