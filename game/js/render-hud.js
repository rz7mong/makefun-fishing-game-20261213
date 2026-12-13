// render-hud.js — top bar, tension bar, power arc, message banner, catch
// card and the end-of-day summary. The interface stays out of the water:
// everything lives in the sky band, the dock corner, or the log rail.

import { W, H, RAIL_X, INK, CORAL, GOLD, CREAM, fmtClock, fmtCoins } from './state.js';
import { SPOTS } from './spots.js';
import { RARITY, byId } from './species.js';
import { drawFishBySpecies } from './render-fish.js';

export function panel(ctx, x, y, w, h, fill = CREAM, r = 16) {
  ctx.save();
  ctx.fillStyle = fill;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill(); ctx.stroke();
  ctx.restore();
}

export function text(ctx, str, x, y, size, color = INK, align = 'left', weight = 900) {
  ctx.save();
  ctx.font = weight + ' ' + size + 'px "Trebuchet MS", Verdana, sans-serif';
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = color;
  ctx.fillText(str, x, y);
  ctx.restore();
}

export function coinIcon(ctx, x, y, r = 14) {
  ctx.save();
  ctx.fillStyle = GOLD;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3.5;
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = 'rgba(22,50,79,0.55)';
  ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.arc(x, y, r * 0.62, 0, Math.PI * 2); ctx.stroke();
  ctx.restore();
}

export function drawHud(ctx, state) {
  panel(ctx, 368, 12, RAIL_X - 382, 62, 'rgba(253,243,216,0.94)');
  text(ctx, 'DAY', 392, 38, 19, '#5a6b7a', 'left');
  text(ctx, String(state.day), 392, 72, 46, INK, 'left');
  // caught counter — big enough to read across the room
  text(ctx, 'CAUGHT', 502, 38, 19, '#5a6b7a', 'left');
  text(ctx, String(state.caughtToday), 502, 72, 46, INK, 'left');
  // coins
  coinIcon(ctx, 652, 43, 17);
  text(ctx, fmtCoins(state.coins), 680, 60, 40, INK, 'left');
  // clock + spot
  text(ctx, fmtClock(state.minutes), 806, 60, 40, INK, 'left');
  const spotName = SPOTS[state.spot].name;
  ctx.save();
  ctx.font = '900 24px "Trebuchet MS", Verdana, sans-serif';
  const sw = ctx.measureText(spotName).width + 34;
  ctx.fillStyle = '#2ec4b6';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3.5;
  ctx.beginPath(); ctx.roundRect(RAIL_X - 30 - sw, 24, sw, 40, 20); ctx.fill(); ctx.stroke();
  ctx.restore();
  text(ctx, spotName, RAIL_X - 30 - sw / 2, 53, 24, '#ffffff', 'center');
}

// Big tension bar: green safe, yellow warning, red about to snap.
export function drawTensionBar(ctx, state) {
  const x = 500, y = 632, w = 440, h = 30;
  panel(ctx, x - 14, y - 34, w + 28, h + 50, 'rgba(253,243,216,0.94)', 14);
  const mode = state.fishMode === 'tired' ? 'TIRED — REEL NOW!'
    : state.fishMode === 'run' ? 'IT RUNS — EASE OFF!' : 'STEADY…';
  const modeCol = state.fishMode === 'tired' ? '#1e9e6b' : state.fishMode === 'run' ? CORAL : '#5a6b7a';
  text(ctx, 'TENSION', x, y - 10, 19, INK, 'left');
  text(ctx, mode, x + w, y - 10, 19, modeCol, 'right');
  const zones = [[0, 0.5, '#35c759'], [0.5, 0.78, '#ffd93c'], [0.78, 1, '#ff4757']];
  for (const [a, b, c] of zones) {
    ctx.fillStyle = c;
    ctx.fillRect(x + a * w, y, (b - a) * w, h);
  }
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3.5;
  ctx.strokeRect(x, y, w, h);
  const nx = x + Math.min(1, state.tension) * w;
  ctx.fillStyle = INK;
  ctx.beginPath();
  ctx.moveTo(nx - 11, y - 4); ctx.lineTo(nx + 11, y - 4); ctx.lineTo(nx, y + 12);
  ctx.closePath(); ctx.fill();
  ctx.fillRect(nx - 3, y, 6, h);
  // progress to landing
  ctx.fillStyle = 'rgba(22,50,79,0.18)';
  ctx.fillRect(x, y + h + 6, w, 8);
  ctx.fillStyle = '#1d7fb8';
  ctx.fillRect(x, y + h + 6, w * Math.min(1, state.progress), 8);
}

// Curved power meter arcing over the angler while charging a cast.
export function drawPowerArc(ctx, state, cx, cy) {
  const r = 168;
  const a0 = Math.PI * 1.08, a1 = Math.PI * 1.92;
  ctx.save();
  ctx.lineCap = 'round';
  const segs = [[0, 0.45, '#35c759'], [0.45, 0.75, '#ffd93c'], [0.75, 1, '#ff4757']];
  for (const [a, b, c] of segs) {
    ctx.strokeStyle = c;
    ctx.lineWidth = 26;
    ctx.beginPath();
    ctx.arc(cx, cy, r, a0 + (a1 - a0) * a, a0 + (a1 - a0) * b);
    ctx.stroke();
  }
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3.5;
  ctx.beginPath(); ctx.arc(cx, cy, r + 14, a0, a1); ctx.stroke();
  ctx.beginPath(); ctx.arc(cx, cy, r - 14, a0, a1); ctx.stroke();
  const na = a0 + (a1 - a0) * state.power;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(cx + Math.cos(na) * (r - 26), cy + Math.sin(na) * (r - 26));
  ctx.lineTo(cx + Math.cos(na) * (r + 26), cy + Math.sin(na) * (r + 26));
  ctx.stroke();
  ctx.restore();
  text(ctx, 'POWER', cx, cy - r - 26, 24, INK, 'center');
  text(ctx, 'SHALLOWS', cx - r - 6, cy - 66, 16, INK, 'right');
  text(ctx, 'DEEP', cx + r + 6, cy - 66, 16, INK, 'left');
}

export function drawMessage(ctx, state) {
  if (state.messageT <= 0 || !state.message) return;
  ctx.save();
  ctx.font = '900 34px "Trebuchet MS", Verdana, sans-serif';
  const w = ctx.measureText(state.message).width + 52;
  const x = 730 - w / 2, y = 88;
  panel(ctx, x, y, w, 54, state.message.includes('!') ? '#fff3cf' : 'rgba(253,243,216,0.95)');
  ctx.restore();
  text(ctx, state.message, 730, y + 39, 34, INK, 'center');
}

// The giant coral bite marker.
export function drawBiteMark(ctx, x, y, size = 110) {
  ctx.save();
  ctx.font = '900 ' + size + 'px "Trebuchet MS", Verdana, sans-serif';
  ctx.textAlign = 'center';
  ctx.lineWidth = size * 0.16;
  ctx.strokeStyle = INK;
  ctx.lineJoin = 'round';
  ctx.strokeText('!', x, y);
  ctx.fillStyle = CORAL;
  ctx.fillText('!', x, y);
  ctx.restore();
}

export function drawCatchCard(ctx, state) {
  const card = state.card;
  if (!card) return;
  const w = 620, h = 188;   // extra row so the stamp never covers the coin value
  const x = (RAIL_X - w) / 2, y = H - h - 26;
  const rar = RARITY[card.sp.rarity];
  panel(ctx, x, y, w, h, '#fff8e2', 20);
  ctx.fillStyle = rar.color;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3.5;
  ctx.beginPath(); ctx.roundRect(x, y, w, 40, 18); ctx.fill(); ctx.stroke();
  ctx.fillRect(x, y + 22, w, 18);
  text(ctx, rar.label + (card.sp.rarity === 'legendary' ? ' CATCH!' : ''), x + w / 2, y + 30, 25, '#ffffff', 'center');
  drawFishBySpecies(ctx, card.sp, x + 128, y + 104, 196, 1, { glow: card.sp.rarity === 'legendary' });
  text(ctx, card.sp.name.toUpperCase(), x + 248, y + 92, 34, INK, 'left');
  text(ctx, card.weight.toFixed(1) + ' KG', x + 248, y + 132, 30, '#1d7fb8', 'left');
  coinIcon(ctx, x + 420, y + 120, 15);
  text(ctx, fmtCoins(card.value), x + 444, y + 132, 30, INK, 'left');
  if (card.isNew) {
    ctx.save();
    ctx.translate(x + w - 122, y + 158);
    ctx.rotate(-0.10);
    ctx.strokeStyle = CORAL;
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.roundRect(-104, -20, 208, 40, 10); ctx.stroke();
    text(ctx, 'NEW SPECIES!', 0, 8, 25, CORAL, 'center');
    ctx.restore();
  }
}

export function drawDaySummary(ctx, state) {
  const s = state.summary;
  if (!s) return;
  ctx.fillStyle = 'rgba(22,50,79,0.45)';
  ctx.fillRect(0, 0, W, H);
  const w = 640, h = 470, x = (W - w) / 2, y = (H - h) / 2;
  panel(ctx, x, y, w, h, '#fff8e2', 24);
  text(ctx, "THE DAY'S WORTH", W / 2, y + 66, 44, INK, 'center');
  text(ctx, 'DAY ' + s.day + ' · SUNSPILL LAGOON', W / 2, y + 100, 20, '#5a6b7a', 'center');
  coinIcon(ctx, W / 2 - 108, y + 158, 24);
  text(ctx, fmtCoins(s.coins), W / 2 - 72, y + 176, 62, INK, 'left');
  const rows = [
    ['FISH CAUGHT', String(s.fish)],
    ['TOTAL WEIGHT', s.weight.toFixed(1) + ' KG'],
    ['NEW SPECIES', String(s.newSpecies)],
  ];
  rows.forEach(([label, val], i) => {
    const ry = y + 238 + i * 52;
    text(ctx, label, x + 70, ry, 24, '#5a6b7a', 'left');
    text(ctx, val, x + w - 70, ry, 30, INK, 'right');
  });
  if (s.biggest) {
    const sp = byId(s.biggest.id);
    drawFishBySpecies(ctx, sp, x + 130, y + 408, 170, 1, {});
    text(ctx, 'BIGGEST: ' + sp.name.toUpperCase() + ' ' + s.biggest.weight.toFixed(1) + ' KG',
      x + 240, y + 420, 23, INK, 'left');
  }
  text(ctx, 'CLICK OR PRESS SPACE FOR A NEW DAY', W / 2, y + h - 22, 19, '#1d7fb8', 'center');
}
