// Drawing the nursery: the wall and its window, the crib, the ring of wall
// shadows, the hanging mobile, the dimming overlay and the breathing cue.
// The room is brightest at the start and one step darker with every shape
// that settles, so the screenshots show the session's whole arc.

import {
  CANVAS_W, CANVAS_H, HUB_X, HUB_Y, MOBILE_R, SHADOW_R,
  SHAPES, SHADOW_ANGLE, COLORS, DIM_PER_SHAPE, DIM_MAX,
} from './config.js';
import { drawShape } from './shapes.js';

function degToRad(d) {
  return (d * Math.PI) / 180;
}

function pointOnRing(cx, cy, r, deg) {
  const a = degToRad(deg - 90);
  return [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
}

export function drawScene(ctx, game) {
  const { mobile, breath } = game;
  const w = CANVAS_W;
  const h = CANVAS_H;

  // --- the room: warm cream walls, a window with the moon, a wooden floor.
  const wall = ctx.createLinearGradient(0, 0, 0, h);
  wall.addColorStop(0, COLORS.wallTop);
  wall.addColorStop(1, COLORS.wallBottom);
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, w, h);

  // Window, top right: night sky and a quiet moon.
  ctx.fillStyle = '#6d5b44';
  ctx.fillRect(1000, 56, 190, 150);
  ctx.fillStyle = COLORS.windowNight;
  ctx.fillRect(1010, 66, 170, 130);
  ctx.fillStyle = COLORS.moon;
  ctx.beginPath();
  ctx.arc(1130, 110, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f7efc9';
  ctx.fillRect(1040, 150, 3, 3);
  ctx.fillRect(1100, 90, 3, 3);
  ctx.fillRect(1160, 160, 3, 3);

  // A small framed picture, top left: a sleeping cat, drawn simply.
  ctx.fillStyle = '#8a6b4a';
  ctx.fillRect(76, 70, 150, 110);
  ctx.fillStyle = '#efe3c8';
  ctx.fillRect(84, 78, 134, 94);
  ctx.strokeStyle = '#6b4f36';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(150, 140, 42, 18, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(186, 132, 14, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(178, 120); ctx.lineTo(176, 108); ctx.lineTo(184, 116);
  ctx.moveTo(192, 120); ctx.lineTo(196, 108); ctx.lineTo(198, 118);
  ctx.stroke();

  // The floor and a soft round rug.
  ctx.fillStyle = '#a98f6d';
  ctx.fillRect(0, 610, w, 110);
  ctx.fillStyle = '#b7a586';
  ctx.beginPath();
  ctx.ellipse(640, 665, 300, 34, 0, 0, Math.PI * 2);
  ctx.fill();

  // The crib under the mobile, with a folded blanket.
  ctx.fillStyle = COLORS.cribWood;
  ctx.fillRect(470, 600, 340, 14);
  for (let x = 486; x < 800; x += 28) ctx.fillRect(x, 560, 8, 44);
  ctx.fillRect(470, 556, 14, 58);
  ctx.fillRect(796, 556, 14, 58);
  ctx.fillStyle = COLORS.blanket;
  ctx.beginPath();
  ctx.moveTo(500, 600);
  ctx.quadraticCurveTo(640, 566, 780, 600);
  ctx.lineTo(780, 614);
  ctx.lineTo(500, 614);
  ctx.closePath();
  ctx.fill();

  // --- the ring of wall shadows: where each shape belongs.
  const near = mobile.nearestUnsettled();
  for (const shape of SHAPES) {
    const [x, y] = pointOnRing(HUB_X, HUB_Y, SHADOW_R, SHADOW_ANGLE[shape.id]);
    const isNear = near.shape && near.shape.id === shape.id && near.distance < 22;
    const isSettled = mobile.settled.has(shape.id);
    ctx.save();
    ctx.globalAlpha = isSettled ? 0 : (isNear ? 0.85 : 0.5);
    drawShape(ctx, shape.id, x, y, 58, isNear ? COLORS.shadowNear : COLORS.shadow, 'rgba(0,0,0,0)');
    ctx.restore();
    if (isSettled) {
      // A settled shape rests in its shadow, softly lit.
      const t = mobile.settleAnim.get(shape.id) ?? 1;
      ctx.save();
      ctx.globalAlpha = 0.25 + 0.55 * t;
      ctx.fillStyle = COLORS.glow;
      ctx.beginPath();
      ctx.arc(x, y, 34 + 6 * Math.sin(game.time * 1.2), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      drawShape(ctx, shape.id, x, y, 58, COLORS.shapeFill, COLORS.shapeEdge);
    }
  }

  // --- the mobile: a cord, a wooden ring, and the shapes that still hang.
  if (!breath.active) {
    const sway = mobile.sway;
    ctx.save();
    ctx.translate(sway, 0);
    ctx.strokeStyle = COLORS.string;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(HUB_X, 0);
    ctx.lineTo(HUB_X, HUB_Y - MOBILE_R - 26);
    ctx.stroke();
    // The hub.
    ctx.fillStyle = COLORS.woodDark;
    ctx.beginPath();
    ctx.arc(HUB_X, HUB_Y - MOBILE_R - 26, 10, 0, Math.PI * 2);
    ctx.fill();
    // The ring, turned to the mobile's angle.
    ctx.save();
    ctx.translate(HUB_X, HUB_Y);
    ctx.rotate(degToRad(mobile.angle));
    ctx.strokeStyle = COLORS.wood;
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.arc(0, 0, MOBILE_R, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = COLORS.string;
    ctx.lineWidth = 2;
    for (let i = 0; i < 4; i++) {
      const a = degToRad(i * 90);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(a) * MOBILE_R, Math.sin(a) * MOBILE_R);
      ctx.stroke();
    }
    for (const shape of SHAPES) {
      if (mobile.settled.has(shape.id)) continue;
      const a = degToRad(shape.phi);
      const x = Math.cos(a) * MOBILE_R;
      const y = Math.sin(a) * MOBILE_R;
      ctx.strokeStyle = COLORS.string;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x, y + 26);
      ctx.stroke();
      drawShape(ctx, shape.id, x, y + 58, 56, COLORS.shapeFill, COLORS.shapeEdge);
    }
    ctx.restore();
    ctx.restore();
  }

  // --- the dim: one step darker with every settled shape, never a jump.
  const dimAlpha = Math.min(DIM_MAX, mobile.settledCount * DIM_PER_SHAPE)
    + (breath.active ? 0.12 : 0);
  if (dimAlpha > 0) {
    ctx.fillStyle = `rgba(24, 22, 52, ${dimAlpha.toFixed(3)})`;
    ctx.fillRect(0, 0, w, h);
  }

  // --- the breathing cue: a soft circle that grows and shrinks with the breath.
  if (breath.active) {
    const cx = 640;
    const cy = 330;
    const grow = breath.phase === 'in' ? breath.progress : 1 - breath.progress;
    const r = 70 + grow * 90;
    ctx.save();
    ctx.globalAlpha = 0.9;
    ctx.fillStyle = 'rgba(242, 230, 196, 0.16)';
    ctx.beginPath();
    ctx.arc(cx, cy, r + 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(242, 230, 196, 0.75)';
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f7efc9';
    ctx.font = '32px Georgia, serif';
    ctx.textAlign = 'center';
    if (breath.finished) {
      ctx.font = '40px Georgia, serif';
      ctx.fillText('good night', cx, cy - 8);
      ctx.font = '20px Georgia, serif';
      ctx.fillStyle = '#e8dcc8';
      ctx.fillText('the room is dark and quiet now — sleep well', cx, cy + 34);
      ctx.font = '16px Georgia, serif';
      ctx.fillStyle = '#cdbfa6';
      ctx.fillText('tap anywhere to begin again', cx, cy + 130);
    } else {
      ctx.fillText(breath.phase === 'in' ? 'breathe in' : 'breathe out', cx, cy - 6);
      ctx.font = '18px Georgia, serif';
      ctx.fillStyle = '#e8dcc8';
      ctx.fillText(`slow breath ${Math.floor(breath.breath / 2) + 1} of 3`, cx, cy + 120);
    }
    ctx.restore();
    return;
  }

  // --- the words: a title, one line of guidance, and the shapes still to settle.
  ctx.fillStyle = COLORS.text;
  ctx.font = '34px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('Lullock — the slow mobile', 640, 52);
  ctx.fillStyle = COLORS.textSoft;
  ctx.font = '18px Georgia, serif';
  if (mobile.done) {
    ctx.fillText('every shape has found its shadow…', 640, 82);
  } else if (near.shape && near.distance < 22) {
    ctx.fillText(`nearly there — let the ${near.shape.label} drift into its shadow`, 640, 82);
  } else {
    ctx.fillText('drag slowly to turn the mobile — let each shape find its shadow', 640, 82);
  }
  ctx.font = '15px Georgia, serif';
  ctx.fillStyle = COLORS.textSoft;
  const remaining = SHAPES.length - mobile.settledCount;
  ctx.fillText(
    remaining === 0
      ? ''
      : `${remaining} shape${remaining === 1 ? '' : 's'} still hanging`,
    640, 690,
  );
}
