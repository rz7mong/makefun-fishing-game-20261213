// render-fish.js — every species drawn from its own silhouette recipe:
// sail + bill for the Sailfish, beak plate for the Parrotfish, whiskers and
// gold patches for the Koi, forked tail for the Trevally, and so on.

import { INK } from './state.js';

const SHAPE = {
  slim:    { h: 0.25, head: 0.50, tail: -0.36, tailLen: 0.17, dorsal: 0.10 },
  deep:    { h: 0.44, head: 0.46, tail: -0.34, tailLen: 0.18, dorsal: 0.16 },
  round:   { h: 0.52, head: 0.44, tail: -0.32, tailLen: 0.16, dorsal: 0.15 },
  torpedo: { h: 0.30, head: 0.50, tail: -0.38, tailLen: 0.16, dorsal: 0.09 },
  beak:    { h: 0.46, head: 0.46, tail: -0.34, tailLen: 0.18, dorsal: 0.14 },
  fork:    { h: 0.40, head: 0.46, tail: -0.32, tailLen: 0.24, dorsal: 0.13 },
  sail:    { h: 0.165, head: 0.42, tail: -0.38, tailLen: 0.23, dorsal: 0.31 },
  mahi:    { h: 0.40, head: 0.46, tail: -0.34, tailLen: 0.20, dorsal: 0.20 },
  koi:     { h: 0.34, head: 0.46, tail: -0.32, tailLen: 0.19, dorsal: 0.12 },
};

function bodyPath(ctx, s, L) {
  const H = s.h * L;
  const hx = s.head * L, tx = s.tail * L;
  ctx.beginPath();
  ctx.moveTo(hx, 0);
  // top edge, head to tail
  ctx.bezierCurveTo(hx - L * 0.16, -H * 0.62, L * 0.05, -H * 0.58, tx, -H * 0.16);
  ctx.lineTo(tx, H * 0.16);
  // bottom edge back to the mouth
  ctx.bezierCurveTo(L * 0.05, H * 0.58, hx - L * 0.16, H * 0.62, hx, 0);
  ctx.closePath();
}

function tailPath(ctx, sp, s, L) {
  const H = s.h * L;
  const tx = s.tail * L, tl = s.tailLen * L;
  ctx.beginPath();
  if (sp.shape === 'fork') {
    ctx.moveTo(tx + 4, -H * 0.14);
    ctx.quadraticCurveTo(tx - tl * 0.7, -H * 0.55, tx - tl, -H * 0.78);
    ctx.quadraticCurveTo(tx - tl * 0.45, -H * 0.1, tx - tl * 0.5, 0);
    ctx.quadraticCurveTo(tx - tl * 0.45, H * 0.1, tx - tl, H * 0.78);
    ctx.quadraticCurveTo(tx - tl * 0.7, H * 0.55, tx + 4, H * 0.14);
  } else if (sp.shape === 'sail') {
    // Deeply forked crescent tail, taller than the slim body.
    ctx.moveTo(tx + 4, -H * 0.14);
    ctx.quadraticCurveTo(tx - tl * 0.65, -L * 0.16, tx - tl, -L * 0.2);
    ctx.quadraticCurveTo(tx - tl * 0.5, -L * 0.03, tx - tl * 0.42, 0);
    ctx.quadraticCurveTo(tx - tl * 0.5, L * 0.03, tx - tl, L * 0.2);
    ctx.quadraticCurveTo(tx - tl * 0.65, L * 0.16, tx + 4, H * 0.14);
  } else if (sp.shape === 'koi') {
    ctx.moveTo(tx + 4, -H * 0.16);
    ctx.bezierCurveTo(tx - tl * 0.9, -H * 0.7, tx - tl * 1.05, -H * 0.2, tx - tl * 0.8, 0);
    ctx.bezierCurveTo(tx - tl * 1.05, H * 0.2, tx - tl * 0.9, H * 0.7, tx + 4, H * 0.16);
  } else {
    ctx.moveTo(tx + 4, -H * 0.15);
    ctx.quadraticCurveTo(tx - tl * 0.75, -H * 0.5, tx - tl, -H * 0.62);
    ctx.quadraticCurveTo(tx - tl * 0.55, 0, tx - tl, H * 0.62);
    ctx.quadraticCurveTo(tx - tl * 0.75, H * 0.5, tx + 4, H * 0.15);
  }
  ctx.closePath();
}

function pattern(ctx, sp, s, L) {
  const H = s.h * L;
  ctx.save();
  bodyPath(ctx, s, L);
  ctx.clip();
  // pale belly
  ctx.fillStyle = sp.belly;
  ctx.beginPath();
  ctx.ellipse(L * 0.02, H * 0.52, L * 0.42, H * 0.42, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = sp.fin;
  ctx.globalAlpha = 0.55;
  if (sp.pattern === 'stripes' || sp.pattern === 'bars') {
    const n = sp.pattern === 'bars' ? 5 : 7;
    for (let i = 0; i < n; i++) {
      const x = L * 0.3 - i * L * 0.11;
      ctx.save();
      ctx.translate(x, 0);
      ctx.rotate(0.18);
      ctx.fillRect(-L * 0.022, -H * 0.62, L * 0.045, H * 0.85);
      ctx.restore();
    }
  } else if (sp.pattern === 'spots') {
    ctx.globalAlpha = 0.75;
    ctx.fillStyle = '#ffffff';
    const spots = [[0.28, -0.2], [0.12, -0.32], [-0.04, -0.18], [-0.2, -0.3], [0.2, 0.05], [0.0, 0.12], [-0.16, 0.02], [0.34, 0.02]];
    for (const [fx, fy] of spots) {
      ctx.beginPath(); ctx.arc(fx * L, fy * H, L * 0.028, 0, Math.PI * 2); ctx.fill();
    }
  } else if (sp.pattern === 'bands') {
    const bands = ['#ffd166', '#ef476f', '#118ab2'];
    bands.forEach((c, i) => {
      ctx.globalAlpha = 0.8;
      ctx.fillStyle = c;
      ctx.fillRect(L * (0.18 - i * 0.17), -H * 0.62, L * 0.09, H * 1.24);
    });
  } else if (sp.pattern === 'lines') {
    ctx.globalAlpha = 0.6;
    for (let i = 0; i < 3; i++) ctx.fillRect(-L * 0.36, -H * 0.28 + i * H * 0.24, L * 0.8, H * 0.07);
  } else if (sp.pattern === 'patches') {
    ctx.globalAlpha = 0.9;
    ctx.fillStyle = '#ff8c42';
    const blobs = [[0.3, -0.18, 0.09], [0.05, -0.3, 0.11], [-0.18, -0.12, 0.08], [0.16, 0.14, 0.07]];
    for (const [fx, fy, fr] of blobs) {
      ctx.beginPath(); ctx.ellipse(fx * L, fy * H, fr * L, fr * L * 0.7, 0.4, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = '#fff7e0';
    ctx.beginPath(); ctx.ellipse(-0.02 * L, 0.22 * H, 0.1 * L, 0.16 * H, -0.3, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
  ctx.globalAlpha = 1;
}

// Draw one fish. dir: 1 faces right, -1 faces left. opts: { angle, silhouette,
// shadow, glow }. Returns the mouth position in canvas coordinates.
export function drawFishBySpecies(ctx, sp, x, y, len, dir = 1, opts = {}) {
  const s = SHAPE[sp.shape];
  const H = s.h * len;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(opts.angle || 0);
  ctx.scale(dir, 1);
  const flat = opts.silhouette ? '#7e8c96' : opts.shadow ? 'rgba(10,38,64,0.72)' : null;
  const bodyCol = flat || sp.body;
  const finCol = flat || sp.fin;
  ctx.lineJoin = 'round';
  if (opts.glow && !flat) {
    ctx.shadowColor = 'rgba(255,201,60,0.9)';
    ctx.shadowBlur = 42;
  }
  // dorsal fin / sail
  ctx.fillStyle = finCol;
  ctx.strokeStyle = opts.shadow ? 'rgba(8,30,52,0.85)' : flat ? 'rgba(13,42,67,0.35)' : INK;
  ctx.lineWidth = Math.max(2.5, len * 0.014);
  ctx.beginPath();
  if (sp.shape === 'sail') {
    // Tall triangular sail: steep front edge, long sloping top to the tail.
    ctx.moveTo(len * 0.34, -H * 0.38);
    ctx.quadraticCurveTo(len * 0.22, -H * 0.38 - s.dorsal * len, len * 0.02, -H * 0.38 - s.dorsal * len * 0.92);
    ctx.quadraticCurveTo(-len * 0.18, -H * 0.38 - s.dorsal * len * 0.55, -len * 0.34, -H * 0.26);
    ctx.quadraticCurveTo(-len * 0.02, -H * 0.5, len * 0.34, -H * 0.38);
  } else if (sp.shape === 'mahi') {
    ctx.moveTo(len * 0.38, -H * 0.4);
    ctx.quadraticCurveTo(len * 0.0, -H * 0.5 - s.dorsal * len * 0.7, -len * 0.32, -H * 0.28);
    ctx.quadraticCurveTo(len * 0.02, -H * 0.55, len * 0.38, -H * 0.4);
  } else {
    ctx.moveTo(len * 0.16, -H * 0.48);
    ctx.quadraticCurveTo(-len * 0.04, -H * 0.48 - s.dorsal * len, -len * 0.26, -H * 0.34);
    ctx.quadraticCurveTo(-len * 0.04, -H * 0.56, len * 0.16, -H * 0.48);
  }
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.shadowBlur = 0;
  // tail
  ctx.fillStyle = finCol;
  tailPath(ctx, sp, s, len);
  ctx.fill(); ctx.stroke();
  // body
  ctx.fillStyle = bodyCol;
  bodyPath(ctx, s, len);
  ctx.fill();
  if (!flat) pattern(ctx, sp, s, len);
  bodyPath(ctx, s, len);
  ctx.stroke();
  // pectoral fin
  ctx.fillStyle = finCol;
  ctx.beginPath();
  ctx.ellipse(len * 0.16, H * 0.22, len * 0.09, H * 0.16, 0.7, 0, Math.PI * 2);
  ctx.fill(); ctx.stroke();
  if (!flat) {
    // gill curve
    ctx.strokeStyle = 'rgba(22,50,79,0.55)';
    ctx.lineWidth = Math.max(2, len * 0.01);
    ctx.beginPath();
    ctx.arc(len * 0.3, 0, H * 0.42, -1.1, 1.1);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(len * 0.27, 0, H * 0.4, -1.0, 1.0);
    ctx.stroke();
    // pectoral fin rays
    ctx.lineWidth = Math.max(1.8, len * 0.007);
    for (const fy of [-0.04, 0.1, 0.24]) {
      ctx.beginPath();
      ctx.moveTo(len * 0.2, H * 0.14);
      ctx.lineTo(len * 0.1, H * (0.14 + fy));
      ctx.stroke();
    }
    // species face details
    if (sp.shape === 'sail') {
      // Long tapered bill, filled so it reads at cover size.
      ctx.fillStyle = sp.fin;
      ctx.strokeStyle = INK;
      ctx.lineWidth = Math.max(2.5, len * 0.011);
      ctx.beginPath();
      ctx.moveTo(s.head * len - len * 0.03, -H * 0.16);
      ctx.lineTo(s.head * len + len * 0.44, -H * 0.2);
      ctx.lineTo(s.head * len - len * 0.02, H * 0.08);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
    }
    if (sp.shape === 'beak') {
      ctx.fillStyle = '#f4f1de';
      ctx.strokeStyle = INK;
      ctx.lineWidth = Math.max(2.5, len * 0.012);
      ctx.beginPath();
      ctx.ellipse(s.head * len - len * 0.02, H * 0.04, len * 0.055, H * 0.2, 0, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
    }
    if (sp.shape === 'koi') {
      ctx.strokeStyle = INK;
      ctx.lineWidth = Math.max(2.5, len * 0.011);
      for (const sgn of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(s.head * len - len * 0.03, sgn * H * 0.12);
        ctx.quadraticCurveTo(s.head * len + len * 0.05, sgn * H * 0.24, s.head * len + len * 0.03, sgn * H * 0.36);
        ctx.stroke();
      }
    }
    // eye
    const ex = len * 0.34, ey = -H * 0.16, er = Math.min(7.5, Math.max(3.5, len * 0.024));
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = INK;
    ctx.lineWidth = Math.max(2, len * 0.009);
    ctx.beginPath(); ctx.arc(ex, ey, er, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = INK;
    ctx.beginPath(); ctx.arc(ex + er * 0.2, ey, er * 0.64, 0, Math.PI * 2); ctx.fill();
    // mouth
    ctx.strokeStyle = INK;
    ctx.lineWidth = Math.max(2.5, len * 0.012);
    ctx.beginPath();
    ctx.arc(s.head * len - len * 0.035, H * 0.1, len * 0.035, -0.4, 1.5);
    ctx.stroke();
  }
  ctx.restore();
  // mouth in canvas space (front tip, rotated)
  const a = opts.angle || 0;
  const mx = dir * s.head * len;
  return { x: x + mx * Math.cos(a), y: y + mx * Math.sin(a) };
}

// A crown of splash where a fish breaks the surface.
export function drawSplash(ctx, x, y, scale = 1, t = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = 'rgba(255,255,255,0.92)';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  for (let i = -3; i <= 3; i++) {
    const hgt = (58 - Math.abs(i) * 11) * (1 + Math.sin(t * 9 + i) * 0.12);
    ctx.beginPath();
    ctx.moveTo(i * 19 - 8, 4);
    ctx.quadraticCurveTo(i * 23, -hgt, i * 27 + 9, 4);
    ctx.quadraticCurveTo(i * 19, -hgt * 0.35, i * 19 - 8, 4);
    ctx.fill(); ctx.stroke();
  }
  for (const [dx, dy, dr] of [[-84, -14, 7], [-54, -34, 6], [60, -36, 6], [90, -12, 7], [0, -50, 5.5], [-24, -44, 5], [30, -46, 5]]) {
    ctx.beginPath(); ctx.arc(dx, dy, dr, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  }
  ctx.restore();
}
