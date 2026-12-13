// main.js — bootstrap, game loop, input, and scene composition.
// Mouse hold/release or Space: charge + cast, strike on the bite, reel.
// Keys 1/2/3 pick a spot, J opens the journal, B the shop.

import {
  createState, SURFACE_Y, RAIL_X, DAY_END, INK, CORAL, GOLD,
  say, ring, burst, endTheDayWorth, startNewDay,
} from './state.js';
import { SPOTS, chooseSpotAndTime } from './spots.js';
import { castLineWithPower, updateCastFlight } from './cast.js';
import { waitForBiteSignal, updateWaiting, hookOnBiteWindow, updateBiteWindow } from './bite.js';
import { reelAgainstTension } from './reel.js';
import { countTheCatch } from './catch.js';
import { sellCatchBuyGear, shopButtons } from './shop.js';
import { drawWaterAndSky, drawDock } from './render-water.js';
import { drawFishBySpecies, drawSplash } from './render-fish.js';
import { drawAngler, drawTautLine, drawBobber } from './render-angler.js';
import {
  panel, text, drawHud, drawTensionBar, drawPowerArc,
  drawMessage, drawBiteMark, drawCatchCard, drawDaySummary,
} from './render-hud.js';
import { drawLogRail, drawJournal, railButtons } from './log.js';
import { byId } from './species.js';
import { sfx } from './audio.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const state = createState();
state.stage = null;
state.frozen = false;

const shotParam = new URLSearchParams(location.search).get('shot');
if (shotParam) stageShot(state, Number(shotParam));

// ------------------------------------------------------------------ actions
function afterResolve() {
  state.card = null;
  state.pending = null;
  state.phase = 'idle';
  if (state.minutes >= DAY_END) endTheDayWorth(state);
}

function press() {
  sfx.unlock();
  if (state.view === 'dayend') { startNewDay(state); return; }
  if (state.view === 'journal') return;
  state.holding = true;
  if (state.phase === 'idle') {
    state.phase = 'charging';
    state.power = 0;
    state.powerDir = 1;
  } else if (state.phase === 'waiting' || state.phase === 'bite') {
    const result = hookOnBiteWindow(state);
    if (result === 'hooked') { sfx.hook(); burst(state, state.bobber.x, SURFACE_Y + 8, 'drop', 16); }
    if (result === 'too-soon') sfx.splash();
  } else if (state.phase === 'caught') {
    afterResolve();
  } else if (state.phase === 'scared' || state.phase === 'snapped') {
    afterResolve();
  }
}

function release() {
  const wasHolding = state.holding;
  state.holding = false;
  if (state.view !== 'game') return;
  if (state.phase === 'charging' && wasHolding) {
    castLineWithPower(state, state.power);
    sfx.cast();
  }
}

function openJournal(focusShop) {
  if (state.view === 'game') {
    state.view = 'journal';
    state.shopFocus = focusShop;
  } else if (state.view === 'journal') {
    state.view = 'game';
  }
}

// ------------------------------------------------------------------- update
let resolveT = 0;
let reelClickT = 0;

function update(dt) {
  state.time += dt;
  if (state.messageT > 0) state.messageT -= dt;
  for (const p of state.particles) {
    p.t += dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 620 * dt;
  }
  state.particles = state.particles.filter((p) => p.t < p.life);
  for (const r of state.rings) r.t += dt;
  state.rings = state.rings.filter((r) => r.t < 0.95);
  if (state.view !== 'game') return;

  if (state.phase === 'charging') {
    state.power += state.powerDir * dt * 0.85;
    if (state.power >= 1) { state.power = 1; state.powerDir = -1; }
    if (state.power <= 0) { state.power = 0; state.powerDir = 1; }
  } else if (state.phase === 'casting') {
    if (updateCastFlight(state, dt)) {
      sfx.splash();
      ring(state, state.bobber.x, SURFACE_Y + 14, true);
      burst(state, state.bobber.x, SURFACE_Y + 10, 'drop', 14);
      waitForBiteSignal(state);
    }
  } else if (state.phase === 'waiting') {
    const ev = updateWaiting(state, dt);
    if (ev === 'fake') sfx.fake();
    if (ev === 'bite') sfx.plip();
  } else if (state.phase === 'bite') {
    if (updateBiteWindow(state, dt) === 'eaten') resolveT = 1.5;
  } else if (state.phase === 'reeling') {
    const result = reelAgainstTension(state, dt, state.holding);
    if (state.holding) {
      reelClickT -= dt;
      if (reelClickT <= 0) { sfx.reel(); reelClickT = 0.09; }
    }
    if (result === 'caught') {
      const card = countTheCatch(state);
      sfx.fanfare(card.sp.rarity === 'epic' || card.sp.rarity === 'legendary');
      sfx.coin();
    } else if (result === 'snapped') {
      sfx.snap();
      resolveT = 1.7;
    }
  } else if (state.phase === 'caught') {
    state.cardT -= dt;
    if (state.cardT <= 0) afterResolve();
  } else if (state.phase === 'scared' || state.phase === 'snapped') {
    resolveT -= dt;
    if (state.phase === 'scared' && resolveT <= 0 && state.messageT <= 0) afterResolve();
    if (state.phase === 'snapped' && resolveT <= 0) afterResolve();
  }
}

// --------------------------------------------------------------------- draw
const spotTabs = [];
function drawSpotTabs() {
  spotTabs.length = 0;
  Object.values(SPOTS).forEach((spot, i) => {
    const x = 16 + i * 148, y = 668, w = 138, h = 38;
    const active = state.spot === spot.id;
    const locked = state.gear.rod < spot.rodNeeded;
    panel(ctx, x, y, w, h, active ? '#2ec4b6' : 'rgba(253,243,216,0.92)', 12);
    text(ctx, spot.key + ' ' + spot.name, x + w / 2, y + 26, 16,
      active ? '#ffffff' : locked ? '#9aa7b1' : INK, 'center');
    spotTabs.push({ x, y, w, h, id: spot.id });
  });
  const hints = {
    idle: 'HOLD to charge the cast · J journal · B shop',
    charging: 'RELEASE to throw!',
    casting: '',
    waiting: 'Wait for the bite… do not strike early',
    bite: 'STRIKE NOW!',
    reeling: '',
    caught: 'Click to keep fishing',
    scared: '', snapped: '',
  };
  const hint = hints[state.phase];
  if (hint) text(ctx, hint, 712, 702, 20, '#ffffff', 'center');
}

function drawParticles() {
  for (const p of state.particles) {
    const fade = Math.max(0, 1 - p.t / p.life);
    if (p.kind === 'coin') {
      ctx.save();
      ctx.globalAlpha = Math.min(1, fade + 0.25);
      ctx.fillStyle = GOLD;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = 'rgba(22,50,79,0.5)';
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 0.6, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
    } else {
      ctx.save();
      ctx.globalAlpha = fade;
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = 'rgba(22,50,79,0.6)';
      ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.restore();
    }
  }
}

function fishLenFor(pending) {
  return 120 + pending.sp.strength * 230 + Math.min(60, pending.weight * 2);
}

function drawScene() {
  drawWaterAndSky(ctx, state);
  drawDock(ctx, state);
  const stage = state.stage || {};
  let lineTarget = null;

  // approaching shadow while waiting / biting
  if ((state.phase === 'waiting' || state.phase === 'bite') && state.pending) {
    const len = stage.shadowLen || fishLenFor(state.pending);
    const sy = stage.shadowY || 478;
    drawFishBySpecies(ctx, state.pending.sp, state.shadowX, sy, len,
      state.shadowX > state.bobber.x ? -1 : 1,
      { shadow: true, angle: Math.sin(state.time * 2) * 0.05 });
  }

  // the hooked fish: underwater, or airborne in a jump
  if (state.phase === 'reeling' && state.pending) {
    if (stage.jump) {
      const j = stage.jump;
      const mouth = drawFishBySpecies(ctx, byId(j.id), j.x, j.y, j.len, j.dir, { angle: j.angle });
      drawSplash(ctx, j.x + 130, SURFACE_Y + 8, 1.25, state.time);
      drawSplash(ctx, j.x - 150, SURFACE_Y + 10, 0.8, state.time + 2);
      lineTarget = mouth;
    } else if (state.jumpT >= 0) {
      const jt = state.jumpT;
      const jx = state.fishX;
      const jy = SURFACE_Y - Math.sin(jt * Math.PI) * 150 + 30;
      const mouth = drawFishBySpecies(ctx, state.pending.sp, jx, jy,
        fishLenFor(state.pending), -1, { angle: 0.7 - jt * 1.3 });
      if (jt < 0.25 || jt > 0.75) drawSplash(ctx, jx, SURFACE_Y + 8, 0.9, state.time);
      lineTarget = mouth;
    } else {
      const mouth = drawFishBySpecies(ctx, state.pending.sp, state.fishX, state.fishY,
        fishLenFor(state.pending), -1,
        { angle: Math.sin(state.time * 6) * 0.08 });
      lineTarget = mouth;
    }
  }

  // held-up legendary for the catch moment
  if (stage.held && state.phase === 'caught') {
    const h = stage.held;
    lineTarget = drawFishBySpecies(ctx, byId(h.id), h.x, h.y, h.len, h.dir,
      { angle: h.angle, glow: true });
    drawSplash(ctx, 400, SURFACE_Y + 12, 0.9, state.time);
  } else if (state.phase === 'caught' && state.card) {
    lineTarget = drawFishBySpecies(ctx, state.card.sp, 468, 268, Math.min(300, fishLenFor(state.card)),
      -1, { angle: 0.35 + Math.sin(state.time * 7) * 0.06, glow: state.card.sp.rarity === 'legendary' });
  }

  // bobber + bite marker
  let bobberTop = null;
  if (['casting', 'waiting', 'bite'].includes(state.phase)) {
    bobberTop = drawBobber(ctx, state, state.bobber.x, state.bobber.y, stage.bobberR || 17);
    lineTarget = bobberTop;
    if (state.phase === 'bite') {
      drawBiteMark(ctx, state.bobber.x, state.bobber.y - 96, stage.bobberR ? 124 : 104);
    }
  }

  const tip = drawAngler(ctx, state, {
    scale: stage.anglerScale || 1,
    x: stage.anglerX ?? 196,
    pose: state.phase === 'caught' ? 'caught' : state.phase,
  });

  if (lineTarget && state.phase !== 'idle' && state.phase !== 'charging') {
    // Caught fish still hangs on a near-taut line from rod tip to mouth.
    const tension = state.phase === 'reeling' ? state.tension
      : state.phase === 'caught' ? 0.55 : 0.12;
    drawTautLine(ctx, tip.x, tip.y, lineTarget.x, lineTarget.y, tension, state.time);
  } else if (state.phase === 'idle' || state.phase === 'charging') {
    // lure dangling from the rod tip
    drawTautLine(ctx, tip.x, tip.y, tip.x + 6, tip.y + 64, 0, state.time);
    ctx.fillStyle = CORAL;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(tip.x + 6, tip.y + 76, 11, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(tip.x + 6, tip.y + 71, 11, Math.PI, Math.PI * 2); ctx.fill(); ctx.stroke();
  }

  drawParticles();
  drawHud(ctx, state);
  drawLogRail(ctx, state);
  if (state.phase === 'charging') drawPowerArc(ctx, state, 210, 318);
  if (state.phase === 'reeling') drawTensionBar(ctx, state);
  drawMessage(ctx, state);
  if (state.phase !== 'caught') drawSpotTabs();
  if (state.phase === 'caught') drawCatchCard(ctx, state);
}

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  if (state.view === 'journal') {
    drawJournal(ctx, state);
    return;
  }
  drawScene();
  if (state.view === 'dayend') drawDaySummary(ctx, state);
}

// -------------------------------------------------------------------- input
function canvasPos(ev) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (ev.clientX - rect.left) * (canvas.width / rect.width),
    y: (ev.clientY - rect.top) * (canvas.height / rect.height),
  };
}
const hit = (p, b) => p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h;

canvas.addEventListener('pointerdown', (ev) => {
  const p = canvasPos(ev);
  sfx.unlock();
  if (state.view === 'journal') {
    for (const b of shopButtons) {
      if (hit(p, b)) {
        const result = sellCatchBuyGear(state, b.track);
        if (result === 'bought') sfx.buy(); else sfx.denied();
        return;
      }
    }
    if (p.y < 74 && p.x > 1000) state.view = 'game';
    return;
  }
  if (state.view === 'game') {
    for (const b of railButtons) {
      if (hit(p, b)) { openJournal(b.id === 'shop'); return; }
    }
    for (const b of spotTabs) {
      if (hit(p, b) && state.phase === 'idle') { chooseSpotAndTime(state, b.id); return; }
    }
  }
  press();
});
window.addEventListener('pointerup', release);

window.addEventListener('keydown', (ev) => {
  if (ev.repeat) return;
  const k = ev.key.toLowerCase();
  if (k === ' ') { ev.preventDefault(); press(); }
  else if (k === '1' || k === '2' || k === '3') {
    const spot = Object.values(SPOTS).find((s) => s.key === k);
    if (spot && state.phase === 'idle' && state.view === 'game') chooseSpotAndTime(state, spot.id);
  } else if (k === 'j') openJournal(false);
  else if (k === 'b') openJournal(true);
  else if (k === 'escape' && state.view === 'journal') state.view = 'game';
});
window.addEventListener('keyup', (ev) => {
  if (ev.key === ' ') release();
});

// --------------------------------------------------------------------- loop
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.033, (now - last) / 1000);
  last = now;
  if (!state.frozen) update(dt);
  draw();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// Small handle for automated smoke tests; harmless in normal play.
window.SUNSPILL = { state, press, release, openJournal, chooseSpotAndTime, sellCatchBuyGear };
