// render-angler.js — the straw-hat angler on the dock, the bending rod, and
// the taut line whose colour tells the tension story (white, yellow, red).
// Bought gear shows on the body: longer rod, brighter blank, bigger lure.

import { INK, CORAL, GOLD } from './state.js';
import { gearChangesTheCast } from './cast.js';

const ROD_COLORS = ['#8a5a33', '#2e86de', '#e8a812'];
const LURE_COLORS = ['#cfd8dc', '#ffd166', '#ff5d8f'];

// Where the rod tip ends up for the current pose. bend 0..1 pulls it down
// toward the fish; the cover shot lives at bend ~0.85.
export function rodTipFor(state, grip, pose) {
  const len = gearChangesTheCast(state).rodLength * (pose === 'charging' ? 0.66 : 1);
  let ang = -0.42;                       // idle, tip up-right
  if (pose === 'charging') ang = -2.0 + state.power * 0.45;
  if (pose === 'reeling') ang = -0.55 + state.tension * 0.25;
  if (pose === 'waiting' || pose === 'bite') ang = -0.32;
  if (pose === 'caught') ang = -0.28;   // tip clear of the HUD, line drops to the fish
  const bend = pose === 'reeling' ? 0.25 + state.tension * 0.75 : pose === 'charging' ? state.power * 0.6 : 0.12;
  return {
    x: grip.x + Math.cos(ang) * len,
    y: grip.y + Math.sin(ang) * len + bend * 46,
    bend,
  };
}

export function drawAngler(ctx, state, opts = {}) {
  const scale = opts.scale || 1;
  const feetX = opts.x ?? 196;
  const feetY = opts.y ?? 340;
  const pose = opts.pose || state.phase;
  const lean = opts.lean ?? (pose === 'reeling' ? -0.19 - state.tension * 0.1 : pose === 'charging' ? -0.08 : 0.03);
  ctx.save();
  ctx.translate(feetX, feetY);
  ctx.scale(scale, scale);
  ctx.rotate(lean);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  const skin = '#c68642';
  // legs + shorts (braced stance, front leg bent when fighting)
  ctx.strokeStyle = INK;
  ctx.fillStyle = skin;
  ctx.lineWidth = 4;
  const brace = pose === 'reeling' ? 16 : 4;
  for (const [hipX, footX] of [[-14, -34 - brace], [16, 40 + brace]]) {
    const footY = (-8 - footX * Math.sin(lean)) / Math.cos(lean);  // planted despite lean
    ctx.beginPath();
    ctx.moveTo(hipX - 13, -104);
    ctx.lineTo(footX - 11, footY);
    ctx.lineTo(footX + 15, footY);
    ctx.lineTo(hipX + 14, -104);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    // sandal
    ctx.fillStyle = '#7a5230';
    ctx.beginPath(); ctx.roundRect(footX - 13, footY - 3, 34, 11, 5); ctx.fill(); ctx.stroke();
    ctx.fillStyle = skin;
  }
  ctx.fillStyle = '#1d7fb8';           // shorts
  ctx.beginPath();
  ctx.roundRect(-34, -138, 72, 46, 10);
  ctx.fill(); ctx.stroke();
  // coral shirt torso
  ctx.fillStyle = CORAL;
  ctx.beginPath();
  ctx.moveTo(-36, -132);
  ctx.quadraticCurveTo(-42, -196, -26, -216);
  ctx.lineTo(30, -216);
  ctx.quadraticCurveTo(44, -192, 38, -132);
  ctx.quadraticCurveTo(0, -120, -36, -132);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.85)';   // shirt stripe
  ctx.fillRect(-38, -168, 78, 13);
  ctx.strokeStyle = 'rgba(22,50,79,0.35)';
  ctx.lineWidth = 2.5;
  ctx.strokeRect(-38, -168, 78, 13);
  // head
  ctx.fillStyle = skin;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(4, -240, 27, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  // grin + eye (strained when reeling hard)
  ctx.fillStyle = INK;
  ctx.beginPath(); ctx.arc(16, -246, 3.6, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  if (pose === 'reeling' && state.tension > 0.55) ctx.arc(15, -226, 7, Math.PI * 1.15, Math.PI * 1.85);
  else ctx.arc(13, -234, 9, Math.PI * 0.15, Math.PI * 0.75);
  ctx.stroke();
  // wide straw hat
  ctx.fillStyle = '#f2c14e';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.ellipse(2, -262, 58, 15, -0.06, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-30, -262);
  ctx.quadraticCurveTo(-26, -296, 2, -298);
  ctx.quadraticCurveTo(32, -296, 34, -262);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = CORAL;
  ctx.fillRect(-29, -272, 62, 10);
  ctx.strokeRect(-29, -272, 62, 10);
  ctx.restore();

  // arms + rod in unrotated space so the tip maths stays honest
  const grip = { x: feetX + 62 * scale, y: feetY - 168 * scale };
  const shoulder = { x: feetX + 26 * scale, y: feetY - 208 * scale };
  const tip = rodTipFor(state, grip, pose);
  tip.x = grip.x + (tip.x - grip.x) * scale;
  tip.y = grip.y + (tip.y - grip.y) * scale;
  ctx.save();
  ctx.lineCap = 'round';
  // back arm to the reel
  ctx.strokeStyle = INK;
  ctx.lineWidth = 21 * scale;
  ctx.beginPath(); ctx.moveTo(shoulder.x - 8 * scale, shoulder.y + 6 * scale);
  ctx.quadraticCurveTo(grip.x - 34 * scale, grip.y + 26 * scale, grip.x - 14 * scale, grip.y + 12 * scale); ctx.stroke();
  ctx.strokeStyle = skin;
  ctx.lineWidth = 14 * scale;
  ctx.beginPath(); ctx.moveTo(shoulder.x - 8 * scale, shoulder.y + 6 * scale);
  ctx.quadraticCurveTo(grip.x - 34 * scale, grip.y + 26 * scale, grip.x - 14 * scale, grip.y + 12 * scale); ctx.stroke();
  // rod: butt through the grip, blank bending to the tip
  const rodCol = ROD_COLORS[state.gear.rod - 1];
  const butt = { x: grip.x - 44 * scale, y: grip.y + 30 * scale };
  const ctrl = {
    x: grip.x + (tip.x - grip.x) * 0.45,
    y: Math.min(grip.y, tip.y) - 34 * scale - tip.bend * 26 * scale,
  };
  ctx.strokeStyle = INK;
  ctx.lineWidth = 11 * scale;
  ctx.beginPath(); ctx.moveTo(butt.x, butt.y); ctx.quadraticCurveTo(ctrl.x, ctrl.y, tip.x, tip.y); ctx.stroke();
  ctx.strokeStyle = rodCol;
  ctx.lineWidth = 6.5 * scale;
  ctx.beginPath(); ctx.moveTo(butt.x, butt.y); ctx.quadraticCurveTo(ctrl.x, ctrl.y, tip.x, tip.y); ctx.stroke();
  // guides
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.5;
  for (const tt of [0.35, 0.6, 0.82]) {
    const gx = (1 - tt) * (1 - tt) * butt.x + 2 * (1 - tt) * tt * ctrl.x + tt * tt * tip.x;
    const gy = (1 - tt) * (1 - tt) * butt.y + 2 * (1 - tt) * tt * ctrl.y + tt * tt * tip.y;
    ctx.beginPath(); ctx.arc(gx, gy + 7 * scale, 5.5 * scale, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  }
  // reel
  ctx.fillStyle = '#ffd166';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3.5;
  ctx.beginPath(); ctx.arc(grip.x - 16 * scale, grip.y + 20 * scale, 15 * scale, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.arc(grip.x - 16 * scale, grip.y + 20 * scale, 6 * scale, 0, Math.PI * 2);
  ctx.fillStyle = INK; ctx.fill();
  // front arm gripping the rod
  ctx.strokeStyle = INK;
  ctx.lineWidth = 21 * scale;
  ctx.beginPath(); ctx.moveTo(shoulder.x, shoulder.y);
  ctx.quadraticCurveTo(grip.x - 6 * scale, grip.y - 34 * scale, grip.x + 8 * scale, grip.y - 4 * scale); ctx.stroke();
  ctx.strokeStyle = skin;
  ctx.lineWidth = 14 * scale;
  ctx.beginPath(); ctx.moveTo(shoulder.x, shoulder.y);
  ctx.quadraticCurveTo(grip.x - 6 * scale, grip.y - 34 * scale, grip.x + 8 * scale, grip.y - 4 * scale); ctx.stroke();
  ctx.fillStyle = skin;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3.5;
  ctx.beginPath(); ctx.arc(grip.x + 8 * scale, grip.y - 4 * scale, 11 * scale, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  // back hand wrapped on the butt beside the reel: two hands on the rod
  ctx.beginPath(); ctx.arc(grip.x - 27 * scale, grip.y + 19 * scale, 10 * scale, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.restore();
  return tip;
}

// The line itself: slim pale core inside a navy outline, readable at
// thumbnail size without reading as a beam. Tension is told by the bar
// and by the line going straight (slack sags, loaded shivers).
export function drawTautLine(ctx, x1, y1, x2, y2, tension, time = 0) {
  const sag = Math.max(0, 1 - tension * 1.6) * 46;
  const mx = (x1 + x2) / 2, my = (y1 + y2) / 2 + sag;
  const shiver = tension > 0.78 ? Math.sin(time * 70) * 2.2 : 0;
  const core = tension > 0.78 ? '#ffe1e1' : '#ffffff';
  ctx.save();
  ctx.lineCap = 'round';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.quadraticCurveTo(mx + shiver, my, x2, y2); ctx.stroke();
  ctx.strokeStyle = core;
  ctx.lineWidth = 3.4;
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.quadraticCurveTo(mx + shiver, my, x2, y2); ctx.stroke();
  ctx.restore();
}

// The bobber: big red-and-white ball with the lure under it.
export function drawBobber(ctx, state, x, y, r = 17) {
  const sunk = state.bobber.sunk;
  const wob = state.fakeT > 0 ? Math.sin(state.time * 26) * 4 : Math.sin(state.time * 3) * 2;
  const by = y + sunk * 16 + wob;
  ctx.save();
  // rings
  for (const ring of state.rings) {
    const p = ring.t / 0.9;
    if (p > 1) continue;
    ctx.strokeStyle = 'rgba(255,255,255,' + (0.9 * (1 - p)) + ')';
    ctx.lineWidth = 5 - p * 2;
    ctx.beginPath();
    ctx.ellipse(ring.x, ring.y, 14 + p * ring.max, (14 + p * ring.max) * 0.32, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(x, by, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = CORAL;
  ctx.beginPath(); ctx.arc(x, by, r, Math.PI, Math.PI * 2); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = GOLD;
  ctx.beginPath(); ctx.arc(x, by - r - 5, 6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  // lure dangling below
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.moveTo(x, by + r); ctx.lineTo(x, by + r + 20); ctx.stroke();
  ctx.fillStyle = LURE_COLORS[state.gear.lure - 1];
  ctx.beginPath();
  ctx.ellipse(x, by + r + 28, 6 + state.gear.lure * 2, 11 + state.gear.lure * 2, 0.4, 0, Math.PI * 2);
  ctx.fill(); ctx.stroke();
  ctx.restore();
  return { x, y: by - r - 8 };
}
