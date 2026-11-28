// Drawing the room: the wall and window, the bedside table, the lamp whose
// glow fades, the brass music box with its turning cylinder and comb, the
// row of note dots, and, at the end, the breathing circle. Every colour is
// mixed toward night as the room's light falls, so the scene stays readable
// even nearly dark.
import { NOTE_COUNT, PALETTE, VIEW } from './config.js';
import { breathFullness, breathWords, BREATH_DONE } from './breath.js';

/** Mix two hex colours by `t` (0 keeps `a`, 1 keeps `b`). */
export function mixHex(a, b, t) {
  const pa = parseInt(a.slice(1), 16);
  const pb = parseInt(b.slice(1), 16);
  const r = Math.round(((pa >> 16) & 255) + (((pb >> 16) & 255) - ((pa >> 16) & 255)) * t);
  const g = Math.round(((pa >> 8) & 255) + (((pb >> 8) & 255) - ((pa >> 8) & 255)) * t);
  const bl = Math.round((pa & 255) + ((pb & 255) - (pa & 255)) * t);
  return `rgb(${r},${g},${bl})`;
}

/** The wall at this light level, warm cream by lamplight, plum by night. */
function wallColours(light) {
  const dark = 1 - light;
  return {
    top: mixHex(PALETTE.wallTop, PALETTE.wallTopDark, dark),
    bottom: mixHex(PALETTE.wallBottom, PALETTE.wallBottomDark, dark),
    ink: mixHex(PALETTE.ink, '#d8cbe0', dark),
    soft: mixHex(PALETTE.inkSoft, '#9a8ba8', dark),
  };
}

/** A few fixed stars in the window, brighter as the room darkens. */
const STARS = [
  [0.22, 0.18, 1.6], [0.3, 0.3, 1.1], [0.16, 0.38, 1.3], [0.36, 0.14, 1.0],
  [0.26, 0.48, 1.4], [0.4, 0.36, 1.2], [0.12, 0.26, 1.0], [0.34, 0.52, 1.1],
];

function drawWindow(ctx, colours, light) {
  const x = 90, y = 148, w = 330, h = 280;
  const dark = 1 - light;
  ctx.save();
  ctx.fillStyle = mixHex('#6b4a35', '#241a30', dark);
  roundRect(ctx, x - 12, y - 12, w + 24, h + 24, 10);
  ctx.fill();
  const sky = ctx.createLinearGradient(0, y, 0, y + h);
  sky.addColorStop(0, mixHex('#e8c9a8', '#1c1428', dark));
  sky.addColorStop(1, mixHex('#d9a97e', '#2e2138', dark));
  ctx.fillStyle = sky;
  ctx.fillRect(x, y, w, h);
  // Stars come out as the lamp fades.
  ctx.fillStyle = PALETTE.star;
  for (const [sx, sy, sr] of STARS) {
    ctx.globalAlpha = 0.25 + 0.75 * dark;
    ctx.beginPath();
    ctx.arc(x + sx * w, y + sy * h, sr, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  // A low hill, asleep under the window.
  ctx.fillStyle = mixHex('#7a5a44', '#171022', dark);
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.quadraticCurveTo(x + w * 0.5, y + h * 0.62, x + w, y + h);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = mixHex('#5f3a26', '#0f0a18', dark);
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x + w / 2, y);
  ctx.lineTo(x + w / 2, y + h);
  ctx.moveTo(x, y + h / 2);
  ctx.lineTo(x + w, y + h / 2);
  ctx.stroke();
  ctx.restore();
}

function drawLamp(ctx, colours, light) {
  const x = 250, y = 560;
  const glow = 0.25 + 0.75 * light;
  const gradient = ctx.createRadialGradient(x, y - 60, 8, x, y - 60, 150 * glow + 30);
  gradient.addColorStop(0, `rgba(255,223,158,${0.55 * glow})`);
  gradient.addColorStop(1, 'rgba(255,223,158,0)');
  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.arc(x, y - 60, 180, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = mixHex('#8a5a3b', '#3a2a3a', 1 - light);
  ctx.fillRect(x - 4, y - 60, 8, 60);
  ctx.fillStyle = mixHex('#ffdf9e', '#6b5a7a', 1 - light);
  ctx.beginPath();
  ctx.moveTo(x - 46, y - 58);
  ctx.lineTo(x + 46, y - 58);
  ctx.lineTo(x + 30, y - 118);
  ctx.lineTo(x - 30, y - 118);
  ctx.closePath();
  ctx.fill();
}

function drawTable(ctx, colours, light) {
  const dark = 1 - light;
  ctx.fillStyle = mixHex(PALETTE.wood, '#2e1f28', dark);
  ctx.fillRect(0, 560, VIEW.width, 240);
  ctx.fillStyle = mixHex(PALETTE.woodDark, '#241820', dark);
  ctx.fillRect(0, 560, VIEW.width, 10);
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/**
 * The music box: a wooden box on the table, the brass cylinder turning
 * above it, the comb's teeth over the top pin, and a small crank at the
 * side that turns with the cylinder.
 */
function drawMusicBox(ctx, colours, light, cylinder, settled) {
  const cx = 830, cy = 400, radius = 148;
  const dark = 1 - light;
  // The box.
  ctx.fillStyle = mixHex(PALETTE.wood, '#33222e', dark);
  roundRect(ctx, cx - 210, cy + 108, 420, 96, 12);
  ctx.fill();
  ctx.fillStyle = mixHex(PALETTE.woodDark, '#241820', dark);
  roundRect(ctx, cx - 210, cy + 108, 420, 16, 8);
  ctx.fill();
  // The comb: a brass bar with teeth above the cylinder's top.
  ctx.fillStyle = mixHex(PALETTE.brassDark, '#4a3a52', dark);
  ctx.fillRect(cx - 96, cy - radius - 34, 192, 14);
  ctx.fillStyle = mixHex(PALETTE.brassBright, '#8a7a9a', dark);
  for (let i = 0; i < 8; i += 1) {
    ctx.fillRect(cx - 88 + i * 24, cy - radius - 20, 10, 18);
  }
  // The cylinder, end on: brass, with a darker rim and a small axle.
  const drum = ctx.createRadialGradient(cx - 40, cy - 50, 20, cx, cy, radius);
  drum.addColorStop(0, mixHex(PALETTE.brassBright, '#7a6a8a', dark));
  drum.addColorStop(0.7, mixHex(PALETTE.brass, '#5a4a6a', dark));
  drum.addColorStop(1, mixHex(PALETTE.brassDark, '#3a2a4a', dark));
  ctx.fillStyle = drum;
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = mixHex(PALETTE.brassDark, '#241a30', dark);
  ctx.lineWidth = 5;
  ctx.stroke();
  // The pins around the rim: settled ones glow soft gold, the next one
  // brightest, the rest quiet brass. The pin at the top sits on the comb.
  for (let i = 0; i < NOTE_COUNT; i += 1) {
    const angle = ((i * 45 - cylinder.angleDeg) * Math.PI) / 180 - Math.PI / 2;
    const px = cx + Math.cos(angle) * (radius - 14);
    const py = cy + Math.sin(angle) * (radius - 14);
    const isNext = i === settled;
    const isSettled = i < settled;
    ctx.fillStyle = isNext
      ? mixHex('#fff3c4', '#e8d8a8', dark)
      : isSettled
        ? mixHex(PALETTE.brassBright, '#8a7a9a', dark)
        : mixHex(PALETTE.brassDark, '#4a3a5a', dark);
    ctx.beginPath();
    ctx.arc(px, py, isNext ? 11 : 8, 0, Math.PI * 2);
    ctx.fill();
    if (isNext) {
      ctx.strokeStyle = 'rgba(255,243,196,0.5)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(px, py, 17, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
  // The axle and a small winding crank at the cylinder's side.
  ctx.fillStyle = mixHex(PALETTE.brassDark, '#2e2238', dark);
  ctx.beginPath();
  ctx.arc(cx, cy, 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = mixHex(PALETTE.brass, '#6a5a7a', dark);
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(cx + radius - 4, cy);
  ctx.lineTo(cx + radius + 48, cy);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx + radius + 52, cy, 10, 0, Math.PI * 2);
  ctx.fillStyle = mixHex(PALETTE.wood, '#3a2a3a', dark);
  ctx.fill();
  // The maker's mark, small, on the box.
  ctx.fillStyle = colours.soft;
  ctx.font = 'italic 20px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('Lullock · the little brass music box', cx, cy + 168);
}

/** The row of note dots: one filled for each settled note of the tune. */
function drawNoteDots(ctx, colours, light, settled) {
  const y = 700;
  const gap = 34;
  const startX = 640 - ((NOTE_COUNT - 1) * gap) / 2;
  ctx.textAlign = 'center';
  ctx.font = '18px Georgia, serif';
  ctx.fillStyle = colours.soft;
  ctx.fillText('the lullaby, note by note', 640, y - 26);
  for (let i = 0; i < NOTE_COUNT; i += 1) {
    const x = startX + i * gap;
    ctx.fillStyle = i < settled
      ? mixHex(PALETTE.brassBright, '#c9b8d8', 1 - light)
      : mixHex('#c9b8a8', '#4a3a52', 1 - light);
    ctx.beginPath();
    ctx.arc(x, y, i < settled ? 9 : 7, 0, Math.PI * 2);
    ctx.fill();
  }
}

/** The breathing close: a dark room, one soft circle, and slow words. */
function drawBreath(ctx, breath, light) {
  const fullness = breathFullness(breath);
  ctx.fillStyle = 'rgba(16,10,24,0.82)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  const cx = VIEW.width / 2, cy = 360;
  const radius = 60 + fullness * 150;
  const glow = ctx.createRadialGradient(cx, cy, 10, cx, cy, radius + 60);
  glow.addColorStop(0, 'rgba(205,185,230,0.55)');
  glow.addColorStop(1, 'rgba(205,185,230,0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(cx, cy, radius + 60, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(233,221,245,0.9)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = PALETTE.breathText;
  ctx.textAlign = 'center';
  ctx.font = '34px Georgia, serif';
  ctx.fillText(breathWords(breath), cx, cy + 250);
  if (breath.phase === BREATH_DONE) {
    ctx.font = '20px Georgia, serif';
    ctx.fillStyle = '#b8a8c8';
    ctx.fillText('click or press an arrow key to turn the cylinder again', cx, cy + 292);
  } else {
    ctx.font = '18px Georgia, serif';
    ctx.fillStyle = '#b8a8c8';
    ctx.fillText(`breath ${breath.breath} of 4`, cx, cy + 292);
  }
}

/** Draw the whole scene for the current state of the session. */
export function drawScene(ctx, state) {
  const { dimming, cylinder, tune, breath, breathing } = state;
  const light = dimming.light;
  const colours = wallColours(light);
  const wall = ctx.createLinearGradient(0, 0, 0, VIEW.height);
  wall.addColorStop(0, colours.top);
  wall.addColorStop(1, colours.bottom);
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  drawWindow(ctx, colours, light);
  drawLamp(ctx, colours, light);
  drawTable(ctx, colours, light);
  drawMusicBox(ctx, colours, light, cylinder, tune.settled);
  // During the breathing close the room is the cue: no dots, no hint.
  if (!breathing) {
    drawNoteDots(ctx, colours, light, tune.settled);
    ctx.textAlign = 'center';
    ctx.font = '19px Georgia, serif';
    ctx.fillStyle = colours.soft;
    ctx.fillText('drag slowly to turn the cylinder — or use the arrow keys', 640, 762);
  }
  // Title and subtitle, readable at any light.
  ctx.textAlign = 'left';
  ctx.fillStyle = colours.ink;
  ctx.font = '44px Georgia, serif';
  ctx.fillText('Lullock', 90, 70);
  ctx.font = 'italic 20px Georgia, serif';
  ctx.fillStyle = colours.soft;
  ctx.fillText('the little brass music box', 92, 100);
  if (breathing) drawBreath(ctx, breath, light);
}
