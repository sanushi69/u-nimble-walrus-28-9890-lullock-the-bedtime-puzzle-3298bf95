// One wooden shape, drawn by hand on a canvas: each shape is a small flat
// path in its own local coordinates, centred on (0, 0), about 64 px across.
// The same paths draw the hanging shapes and their wall shadows.

function path(ctx, points) {
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
  ctx.closePath();
}

function circle(ctx, x, y, r) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
}

export function drawShape(ctx, id, x, y, size, fill, stroke) {
  const s = size / 64; // scale: every shape is drawn in a 64 px box
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = fill;
  ctx.strokeStyle = stroke;
  ctx.lineWidth = 2.5;
  ctx.lineJoin = 'round';
  switch (id) {
    case 'moon': {
      // A crescent moon.
      ctx.beginPath();
      ctx.arc(0, 0, 26, -1.1, 1.1, false);
      ctx.arc(12, -6, 22, 1.35, -1.35, true);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      break;
    }
    case 'star': {
      const pts = [];
      for (let i = 0; i < 10; i++) {
        const r = i % 2 === 0 ? 28 : 12;
        const a = -Math.PI / 2 + (i * Math.PI) / 5;
        pts.push([Math.cos(a) * r, Math.sin(a) * r]);
      }
      path(ctx, pts);
      ctx.fill();
      ctx.stroke();
      break;
    }
    case 'cloud': {
      circle(ctx, -14, 6, 13); circle(ctx, 0, -6, 16); circle(ctx, 15, 5, 13);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(-27, 8);
      ctx.lineTo(28, 8);
      ctx.lineTo(24, 18);
      ctx.lineTo(-24, 18);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      break;
    }
    case 'owl': {
      // A round little owl: body, two ear tufts, two eyes.
      circle(ctx, 0, 2, 24); ctx.fill(); ctx.stroke();
      path(ctx, [[-22, -12], [-14, -28], [-6, -14]]);
      ctx.fill(); ctx.stroke();
      path(ctx, [[22, -12], [14, -28], [6, -14]]);
      ctx.fill(); ctx.stroke();
      circle(ctx, -9, -2, 6); ctx.fillStyle = '#fff8e6'; ctx.fill();
      circle(ctx, 9, -2, 6); ctx.fill();
      circle(ctx, -9, -2, 2.5); ctx.fillStyle = '#3a2c1e'; ctx.fill();
      circle(ctx, 9, -2, 2.5); ctx.fill();
      break;
    }
    case 'fish': {
      ctx.beginPath();
      ctx.ellipse(0, 0, 26, 13, 0, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
      path(ctx, [[-20, 0], [-32, -12], [-32, 12]]);
      ctx.fill(); ctx.stroke();
      circle(ctx, 13, -3, 3); ctx.fillStyle = '#3a2c1e'; ctx.fill();
      break;
    }
    case 'bird': {
      // A small bird in profile: round body, wing, beak, tail.
      circle(ctx, 0, 2, 20); ctx.fill(); ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(-4, 2, 12, 8, -0.4, 0, Math.PI * 2);
      ctx.fillStyle = fill; ctx.fill(); ctx.stroke();
      path(ctx, [[18, -2], [28, 1], [18, 5]]);
      ctx.fillStyle = '#d98a4a'; ctx.fill(); ctx.stroke();
      path(ctx, [[-16, 6], [-28, 14], [-20, 2]]);
      ctx.fillStyle = fill; ctx.fill(); ctx.stroke();
      circle(ctx, 8, -4, 2.5); ctx.fillStyle = '#3a2c1e'; ctx.fill();
      break;
    }
    case 'leaf': {
      ctx.beginPath();
      ctx.moveTo(0, -28);
      ctx.quadraticCurveTo(24, -6, 0, 26);
      ctx.quadraticCurveTo(-24, -6, 0, -28);
      ctx.fill(); ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, -24); ctx.lineTo(0, 22);
      ctx.stroke();
      break;
    }
    case 'bell': {
      ctx.beginPath();
      ctx.moveTo(-20, 14);
      ctx.quadraticCurveTo(-20, -14, 0, -16);
      ctx.quadraticCurveTo(20, -14, 20, 14);
      ctx.lineTo(24, 20);
      ctx.lineTo(-24, 20);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      circle(ctx, 0, -20, 4); ctx.fill(); ctx.stroke();
      circle(ctx, 0, 24, 4); ctx.fill(); ctx.stroke();
      break;
    }
    default:
      circle(ctx, 0, 0, 22); ctx.fill(); ctx.stroke();
  }
  ctx.restore();
}
