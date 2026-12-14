// render-water.js — sky, sun, islands, the graded lagoon, depth-zone bands,
// spot scenery (sand, coral, deep rocks) and the wooden dock. The palette
// slides with the clock: cream morning, turquoise midday, coral dusk.

import { W, H, RAIL_X, SURFACE_Y, INK } from './state.js';
import { ZONES } from './spots.js';

function hexRgb(hex) {
  return [parseInt(hex.slice(1, 3), 16), parseInt(hex.slice(3, 5), 16), parseInt(hex.slice(5, 7), 16)];
}
function mix(a, b, t) {
  const A = hexRgb(a), B = hexRgb(b);
  return 'rgb(' + A.map((v, i) => Math.round(v + (B[i] - v) * t)).join(',') + ')';
}

// Palette keyframes across the day: [minute, skyTop, skyLow, shallow, deep, sun]
const KEYS = [
  [360, '#ffe9c4', '#fdf3d8', '#5fd3c4', '#2b8fc4', '#ffd98a'],
  [600, '#bfe8f2', '#fdf3d8', '#2ec4b6', '#1d7fb8', '#fff3b0'],
  [960, '#a8dcf0', '#fdeec9', '#27b8ad', '#1a74ad', '#ffe9a3'],
  [1110, '#c86b98', '#f4845f', '#2a9d8f', '#155e86', '#ffb35c'],
  [1200, '#7b5ea7', '#f4845f', '#1f7a8c', '#0f4c6e', '#ff8c69'],
];

export function paletteAt(minutes) {
  let a = KEYS[0], b = KEYS[KEYS.length - 1];
  for (let i = 0; i < KEYS.length - 1; i++) {
    if (minutes >= KEYS[i][0] && minutes <= KEYS[i + 1][0]) { a = KEYS[i]; b = KEYS[i + 1]; break; }
  }
  const t = a === b ? 0 : (minutes - a[0]) / (b[0] - a[0]);
  return {
    skyTop: mix(a[1], b[1], t), skyLow: mix(a[2], b[2], t),
    shallow: mix(a[3], b[3], t), deep: mix(a[4], b[4], t), sun: mix(a[5], b[5], t),
  };
}

function cloud(ctx, x, y, s) {
  ctx.fillStyle = 'rgba(255,255,255,0.92)';
  ctx.beginPath();
  ctx.ellipse(x, y, 58 * s, 20 * s, 0, 0, Math.PI * 2);
  ctx.ellipse(x - 38 * s, y + 6 * s, 36 * s, 15 * s, 0, 0, Math.PI * 2);
  ctx.ellipse(x + 40 * s, y + 6 * s, 40 * s, 16 * s, 0, 0, Math.PI * 2);
  ctx.fill();
}

function palm(ctx, x, y, s, flip) {
  ctx.strokeStyle = '#7a5230';
  ctx.lineWidth = 9 * s;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.quadraticCurveTo(x + 14 * s * flip, y - 52 * s, x + 34 * s * flip, y - 86 * s);
  ctx.stroke();
  ctx.strokeStyle = '#2e9e6b';
  ctx.lineWidth = 7 * s;
  const tx = x + 34 * s * flip, ty = y - 86 * s;
  for (let i = 0; i < 6; i++) {
    const a = Math.PI * (0.08 + i * 0.17);
    ctx.beginPath();
    ctx.moveTo(tx, ty);
    ctx.quadraticCurveTo(tx + Math.cos(a) * 44 * s, ty - Math.sin(a) * 30 * s - 8 * s,
      tx + Math.cos(a) * 66 * s, ty - Math.sin(a) * 16 * s + 18 * s);
    ctx.stroke();
  }
}

function coralHead(ctx, x, y, s, color) {
  ctx.fillStyle = color;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath();
    ctx.moveTo(x + i * 13 * s, y);
    ctx.quadraticCurveTo(x + i * 17 * s, y - 30 * s, x + i * 22 * s, y - (44 - Math.abs(i) * 7) * s);
    ctx.lineWidth = 9 * s;
    ctx.strokeStyle = color;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x + i * 22 * s, y - (44 - Math.abs(i) * 7) * s, 6.5 * s, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = INK;
    ctx.stroke();
  }
}

function seaweed(ctx, x, y, s, t, phase) {
  ctx.strokeStyle = '#1e7d5a';
  ctx.lineWidth = 7 * s;
  ctx.lineCap = 'round';
  for (let i = -1; i <= 1; i++) {
    const sway = Math.sin(t * 1.6 + phase + i) * 10 * s;
    ctx.beginPath();
    ctx.moveTo(x + i * 14 * s, y);
    ctx.quadraticCurveTo(x + i * 14 * s + sway, y - 44 * s, x + i * 14 * s - sway, y - 84 * s);
    ctx.stroke();
  }
}

// A background fish silhouette (body, forked tail, dorsal fin) so the
// mid-water reads as inhabited even at contact-sheet scale.
function ambientFish(ctx, x, y, len, dir, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir, 1);
  ctx.fillStyle = color;
  ctx.beginPath();   // tail
  ctx.moveTo(-len * 0.42, 0);
  ctx.lineTo(-len * 0.68, -len * 0.24);
  ctx.quadraticCurveTo(-len * 0.56, 0, -len * 0.68, len * 0.24);
  ctx.closePath(); ctx.fill();
  ctx.beginPath();   // dorsal fin
  ctx.moveTo(len * 0.12, -len * 0.13);
  ctx.quadraticCurveTo(-len * 0.08, -len * 0.34, -len * 0.3, -len * 0.12);
  ctx.quadraticCurveTo(-len * 0.08, -len * 0.2, len * 0.12, -len * 0.13);
  ctx.closePath(); ctx.fill();
  ctx.beginPath();   // body
  ctx.ellipse(0, 0, len * 0.5, len * 0.17, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawWaterAndSky(ctx, state) {
  const pal = paletteAt(state.minutes);
  const t = state.time;
  // sky
  const sky = ctx.createLinearGradient(0, 0, 0, SURFACE_Y);
  sky.addColorStop(0, pal.skyTop);
  sky.addColorStop(1, pal.skyLow);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, RAIL_X, SURFACE_Y);
  // sun travels the arc of the day
  const sunT = (state.minutes - 360) / 840;
  const sunX = 180 + sunT * 780 + Math.sin(sunT * Math.PI) * 165;  // midday sun clears the rod tip
  const sunY = 288 - Math.sin(sunT * Math.PI) * 138;
  ctx.fillStyle = pal.sun;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(sunX, sunY, 42, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,201,60,0.65)';
  ctx.lineWidth = 6;
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + t * 0.05;
    ctx.beginPath();
    ctx.moveTo(sunX + Math.cos(a) * 54, sunY + Math.sin(a) * 54);
    ctx.lineTo(sunX + Math.cos(a) * 70, sunY + Math.sin(a) * 70);
    ctx.stroke();
  }
  cloud(ctx, 300 + Math.sin(t * 0.07) * 14, 96, 1);
  cloud(ctx, 760 + Math.cos(t * 0.05) * 18, 70, 0.8);
  cloud(ctx, 1010, 140, 0.65);
  // distant islands
  ctx.fillStyle = '#7fc8a9';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(430, SURFACE_Y);
  ctx.quadraticCurveTo(540, SURFACE_Y - 64, 660, SURFACE_Y);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(880, SURFACE_Y);
  ctx.quadraticCurveTo(970, SURFACE_Y - 44, 1070, SURFACE_Y);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  palm(ctx, 545, SURFACE_Y - 40, 0.62, 1);
  palm(ctx, 965, SURFACE_Y - 26, 0.5, -1);
  // water body
  const water = ctx.createLinearGradient(0, SURFACE_Y, 0, H);
  water.addColorStop(0, pal.shallow);
  water.addColorStop(1, pal.deep);
  ctx.fillStyle = water;
  ctx.fillRect(0, SURFACE_Y, RAIL_X, H - SURFACE_Y);
  // depth-zone bands so the cast target reads at a glance
  const bandCols = ['rgba(255,255,255,0.09)', 'rgba(255,255,255,0.03)', 'rgba(10,40,80,0.16)'];
  Object.values(ZONES).forEach((z, i) => {
    ctx.fillStyle = bandCols[i];
    ctx.fillRect(z.x0, SURFACE_Y, Math.min(z.x1, RAIL_X) - z.x0, H - SURFACE_Y);
  });
  // horizontal depth strata so the mid-water is graded, not flat teal
  for (const [y0, y1, col] of [[SURFACE_Y + 58, SURFACE_Y + 118, 'rgba(255,255,255,0.07)'],
      [SURFACE_Y + 178, SURFACE_Y + 252, 'rgba(10,52,92,0.10)'],
      [SURFACE_Y + 252, H, 'rgba(8,40,78,0.14)']]) {
    ctx.fillStyle = col;
    ctx.fillRect(0, y0, RAIL_X, y1 - y0);
  }
  // spot scenery under the surface
  if (state.spot === 'sandbar') {
    ctx.fillStyle = '#f4e3b2';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(0, H);
    ctx.quadraticCurveTo(420, 612, RAIL_X, 664);
    ctx.lineTo(RAIL_X, H);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    seaweed(ctx, 620, 668, 0.9, t, 1);
    seaweed(ctx, 930, 690, 1.1, t, 4);
    // starfish
    ctx.fillStyle = '#ff9f6e';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.5;
    for (const [sx, sy] of [[480, 676], [820, 700]]) {
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
        const r = i % 2 ? 8 : 19;
        const px = sx + Math.cos(a) * r, py = sy + Math.sin(a) * r * 0.7;
        i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
      }
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }
  } else if (state.spot === 'reef') {
    // sandy reef floor the coral sits on
    ctx.fillStyle = 'rgba(244,227,178,0.38)';
    ctx.beginPath();
    ctx.moveTo(340, H);
    ctx.quadraticCurveTo(720, 648, RAIL_X, 676);
    ctx.lineTo(RAIL_X, H);
    ctx.closePath(); ctx.fill();
    // background fish + bubbles fill the mid-water
    ambientFish(ctx, 472, 498, 124, 1, 'rgba(13,74,99,0.46)');
    ambientFish(ctx, 566, 554, 88, 1, 'rgba(13,74,99,0.36)');
    ambientFish(ctx, 992, 522, 100, -1, 'rgba(13,74,99,0.40)');
    ambientFish(ctx, 1062, 458, 70, -1, 'rgba(13,74,99,0.32)');
    // a small school crossing the mid-frame, silhouettes only
    for (const [sx, sy, sl] of [[688, 472, 66], [752, 500, 54], [706, 526, 48],
        [812, 462, 58], [858, 502, 44], [640, 512, 42]]) {
      ambientFish(ctx, sx, sy, sl, 1, 'rgba(11,64,92,0.42)');
    }
    ctx.strokeStyle = 'rgba(255,255,255,0.55)';
    ctx.lineWidth = 2.5;
    for (const [bx, by, br] of [[648, 470, 7], [662, 512, 5], [640, 548, 6],
      [1046, 560, 6], [1060, 602, 8], [420, 578, 5], [434, 614, 7]]) {
      ctx.beginPath(); ctx.arc(bx, by + Math.sin(t * 1.4 + bx) * 4, br, 0, Math.PI * 2); ctx.stroke();
    }
    coralHead(ctx, 455, 714, 1.9, '#ff7b9c');
    coralHead(ctx, 620, 714, 1.7, '#ff9f6e');
    coralHead(ctx, 760, 718, 2.0, '#ff7b9c');
    coralHead(ctx, 900, 712, 1.6, '#c084fc');
    coralHead(ctx, 1030, 716, 1.85, '#ffd166');
    seaweed(ctx, 520, 716, 1.7, t, 2);
    seaweed(ctx, 960, 718, 1.5, t, 5);
    // anemone puffs
    for (const [ax, ay, c] of [[665, 700, '#7be0d3'], [945, 696, '#ffb3c7']]) {
      ctx.fillStyle = c;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.5;
      for (let i = 0; i < 7; i++) {
        ctx.beginPath();
        ctx.arc(ax + (i - 3) * 11, ay - Math.abs(i - 3) * -3 - 6, 9, 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();
      }
    }
  } else {
    // deep drop: dark rocks, sparse glow
    ctx.fillStyle = '#274b63';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3.5;
    for (const [rx, rw, rh] of [[480, 220, 74], [760, 300, 104], [1020, 200, 64]]) {
      ctx.beginPath();
      ctx.moveTo(rx - rw / 2, H);
      ctx.quadraticCurveTo(rx - rw / 4, H - rh, rx, H - rh * 0.82);
      ctx.quadraticCurveTo(rx + rw / 4, H - rh * 1.05, rx + rw / 2, H);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }
    seaweed(ctx, 590, 716, 1.2, t, 3);
    ctx.fillStyle = 'rgba(255,243,207,0.85)';
    for (let i = 0; i < 14; i++) {
      const gx = 430 + ((i * 173) % 640);
      const gy = 560 + ((i * 97) % 130) + Math.sin(t * 2 + i * 1.7) * 5;
      ctx.beginPath(); ctx.arc(gx, gy, 3.2, 0, Math.PI * 2); ctx.fill();
    }
  }
  // light rays + surface sparkle
  ctx.fillStyle = 'rgba(255,255,255,0.05)';
  for (let i = 0; i < 4; i++) {
    const rx = 470 + i * 180 + Math.sin(t * 0.4 + i) * 16;
    ctx.beginPath();
    ctx.moveTo(rx, SURFACE_Y);
    ctx.lineTo(rx + 54, SURFACE_Y);
    ctx.lineTo(rx + 130, H);
    ctx.lineTo(rx + 40, H);
    ctx.closePath(); ctx.fill();
  }
  ctx.strokeStyle = 'rgba(255,255,255,0.75)';
  ctx.lineWidth = 3.5;
  ctx.lineCap = 'round';
  for (let i = 0; i < 9; i++) {
    const wx = 380 + i * 84 + Math.sin(t * 1.8 + i * 2.1) * 12;
    const wy = SURFACE_Y + 16 + (i % 3) * 26;
    ctx.beginPath();
    ctx.arc(wx, wy, 22, Math.PI * 1.08, Math.PI * 1.72);
    ctx.stroke();
  }
  // surface line
  ctx.strokeStyle = INK;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(0, SURFACE_Y);
  for (let x = 0; x <= RAIL_X; x += 28) {
    ctx.lineTo(x, SURFACE_Y + Math.sin(t * 2.4 + x * 0.02) * 3);
  }
  ctx.stroke();
  // zone labels at the surface
  ctx.font = '900 17px "Trebuchet MS", Verdana, sans-serif';
  ctx.textAlign = 'center';
  for (const z of Object.values(ZONES)) {
    // DEEP sits left of its zone centre so a jumping fish's tail and the
    // splash never clip the label.
    const cx = (z.x0 + Math.min(z.x1, RAIL_X)) / 2 - (z.name === 'DEEP' ? 42 : 0);
    const label = z.name;
    const wpx = ctx.measureText(label).width + 22;
    ctx.fillStyle = 'rgba(253,243,216,0.88)';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.roundRect(cx - wpx / 2, SURFACE_Y + 36, wpx, 27, 13);
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = INK;
    ctx.fillText(label, cx, SURFACE_Y + 56);
  }
}

export function drawDock(ctx, state) {
  const deckY = 356;
  // posts into the water
  ctx.fillStyle = '#8a5a33';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3.5;
  for (const px of [46, 196, 322]) {
    ctx.beginPath();
    ctx.rect(px, deckY, 24, 150);
    ctx.fill(); ctx.stroke();
  }
  // planks
  ctx.fillStyle = '#b07d4f';
  ctx.beginPath();
  ctx.rect(-6, deckY - 16, 372, 22);
  ctx.fill(); ctx.stroke();
  ctx.strokeStyle = 'rgba(22,50,79,0.45)';
  ctx.lineWidth = 2.5;
  for (let x = 34; x < 360; x += 42) {
    ctx.beginPath(); ctx.moveTo(x, deckY - 16); ctx.lineTo(x, deckY + 6); ctx.stroke();
  }
  // bucket + tackle box on the dock
  ctx.fillStyle = '#2e86de';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(38, deckY - 16);
  ctx.lineTo(46, deckY - 58);
  ctx.lineTo(92, deckY - 58);
  ctx.lineTo(100, deckY - 16);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = INK;
  ctx.beginPath(); ctx.arc(69, deckY - 58, 23, Math.PI, 0); ctx.stroke();
  ctx.fillStyle = '#e4572e';
  ctx.beginPath();
  ctx.roundRect(112, deckY - 48, 66, 32, 6);
  ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#ffd166';
  ctx.fillRect(136, deckY - 56, 18, 10);
  ctx.strokeRect(136, deckY - 56, 18, 10);
  // palm shade at the back of the dock
  palm(ctx, 26, deckY - 12, 1.15, 1);
  // the lagoon sign nailed to the dock posts
  ctx.fillStyle = '#8a5a33';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3.5;
  ctx.beginPath(); ctx.roundRect(16, 452, 218, 60, 10); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#fdf3d8';
  ctx.font = '900 20px "Trebuchet MS", Verdana, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('SUNSPILL LAGOON', 125, 490);
}
