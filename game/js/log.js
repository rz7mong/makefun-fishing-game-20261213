// log.js — the permanent right-hand log rail (today's haul at a glance) and
// the full journal screen: twelve species cards beside the gear shop, with
// the day's worth written large underneath.

import { W, H, RAIL_X, INK, CREAM, GOLD, fmtCoins } from './state.js';
import { SPECIES, RARITY, byId } from './species.js';
import { drawFishBySpecies } from './render-fish.js';
import { panel, text, coinIcon } from './render-hud.js';
import { drawShop } from './shop.js';

// Records one catch in the rail's data and returns the running day total.
export function logTodaysHaul(state) {
  return state.log.reduce((sum, e) => sum + e.value, 0);
}

export const railButtons = [];

export function drawLogRail(ctx, state) {
  ctx.save();
  ctx.fillStyle = CREAM;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.rect(RAIL_X, -4, W - RAIL_X + 4, H + 8);
  ctx.fill(); ctx.stroke();
  ctx.restore();
  text(ctx, "TODAY'S", RAIL_X + 75, 40, 24, INK, 'center');
  text(ctx, 'LOG', RAIL_X + 75, 70, 24, INK, 'center');
  const entries = state.log.slice(-6).reverse();
  if (!entries.length) {
    text(ctx, 'No fish', RAIL_X + 75, 150, 19, '#8a97a3', 'center');
    text(ctx, 'yet…', RAIL_X + 75, 176, 19, '#8a97a3', 'center');
  }
  entries.forEach((e, i) => {
    const sp = byId(e.id);
    const ey = 118 + i * 74;
    panel(ctx, RAIL_X + 10, ey - 30, 130, 64, i === 0 ? '#fff3cf' : '#ffffff', 12);
    drawFishBySpecies(ctx, sp, RAIL_X + 44, ey + 2, 56, 1, {});
    text(ctx, e.weight.toFixed(1), RAIL_X + 132, ey - 2, 21, INK, 'right');
    text(ctx, 'KG', RAIL_X + 132, ey + 20, 14, '#5a6b7a', 'right');
  });
  // day total pinned to the bottom of the rail
  const ty = 578;
  ctx.strokeStyle = 'rgba(22,50,79,0.25)';
  ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.moveTo(RAIL_X + 14, ty - 34); ctx.lineTo(W - 14, ty - 34); ctx.stroke();
  text(ctx, 'DAY TOTAL', RAIL_X + 75, ty - 8, 17, '#5a6b7a', 'center');
  coinIcon(ctx, RAIL_X + 38, ty + 22, 14);
  text(ctx, fmtCoins(logTodaysHaul(state)), RAIL_X + 60, ty + 34, 30, INK, 'left');
  // journal / shop buttons
  railButtons.length = 0;
  [['JOURNAL  J', 'journal'], ['SHOP  B', 'shop']].forEach(([label, id], i) => {
    const bx = RAIL_X + 12, bw = 126, bh = 36;
    const yy = 622 + i * 44;
    panel(ctx, bx, yy, bw, bh, id === 'journal' ? '#2ec4b6' : GOLD, 12);
    text(ctx, label, bx + bw / 2, yy + 25, 17, id === 'journal' ? '#ffffff' : INK, 'center');
    railButtons.push({ x: bx, y: yy, w: bw, h: bh, id });
  });
}

// Full-screen journal + shop. Caught species in colour with best weight and
// count; the rest are grey silhouettes marked ???.
export function drawJournal(ctx, state) {
  ctx.fillStyle = '#fdf3d8';
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#bfe8f2';
  ctx.fillRect(0, 0, W, 74);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(0, 74); ctx.lineTo(W, 74); ctx.stroke();
  text(ctx, 'SPECIES JOURNAL', 28, 50, 36, INK, 'left');
  const found = Object.keys(state.journal).length;
  text(ctx, found + ' / 12 FOUND', 470, 50, 26, '#1d7fb8', 'left');
  text(ctx, 'ESC / J TO CLOSE', W - 28, 50, 20, '#5a6b7a', 'right');
  const gx = 24, gy = 90, cw = 162, ch = 172, gap = 10;
  SPECIES.forEach((sp, i) => {
    const cx = gx + (i % 4) * (cw + gap);
    const cy = gy + Math.floor(i / 4) * (ch + gap);
    const rec = state.journal[sp.id];
    panel(ctx, cx, cy, cw, ch, rec ? '#ffffff' : '#e8e2cf', 14);
    const rar = RARITY[sp.rarity];
    ctx.fillStyle = rec ? rar.color : '#b9b29a';
    ctx.beginPath(); ctx.roundRect(cx, cy, cw, 26, 12); ctx.fill();
    ctx.fillRect(cx, cy + 14, cw, 12);
    text(ctx, rar.label, cx + cw / 2, cy + 19, 15, '#ffffff', 'center');
    drawFishBySpecies(ctx, sp, cx + cw / 2, cy + 82, 128, 1,
      rec ? { glow: sp.rarity === 'legendary' } : { silhouette: true });
    if (rec) {
      text(ctx, sp.name.toUpperCase(), cx + cw / 2, cy + 132, 17, INK, 'center');
      text(ctx, 'BEST ' + rec.best.toFixed(1) + ' KG · ×' + rec.count, cx + cw / 2, cy + 156, 15, '#1d7fb8', 'center');
    } else {
      text(ctx, '???', cx + cw / 2, cy + 140, 26, '#8a97a3', 'center');
    }
  });
  drawShop(ctx, state, 724, 90, 532, 536);
  // the day's worth, large, under everything
  const wy = 640;
  panel(ctx, 24, wy, W - 48, 62, '#16324f', 16);
  text(ctx, "THE DAY'S WORTH", 52, wy + 41, 27, '#fdf3d8', 'left');
  coinIcon(ctx, 352, wy + 31, 17);
  text(ctx, fmtCoins(state.coinsToday) + '  ·  ' + state.caughtToday + ' FISH  ·  ' +
    state.weightToday.toFixed(1) + ' KG', 380, wy + 44, 38, '#ffffff', 'left');
}
