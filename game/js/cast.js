// cast.js — charging the power meter and throwing the line. Power plus rod
// tier decide how far the bobber flies, and the landing x decides which
// depth zone (Shallows / Reef / Deep) the bait settles in.

import { SURFACE_Y, CAST_MINUTES, RAIL_X, say } from './state.js';
import { ZONES, pickSpecies } from './spots.js';

export const ROD_TIP = { x: 452, y: 84 };   // where the line leaves the rod

// How gear bends the cast: rod = distance, lure = rarity (in spots.js),
// line = tension tolerance (reel.js), bait = bite speed (bite.js).
export function gearChangesTheCast(state) {
  return {
    maxDistance: [360, 540, 680][state.gear.rod - 1],
    rodLength: [190, 235, 280][state.gear.rod - 1],
    tensionTolerance: [1, 1.35, 1.8][state.gear.line - 1],
    biteDelayScale: [1, 0.72, 0.5][state.gear.bait - 1],
  };
}

export function landInDepthZone(x) {
  if (x < ZONES.shallows.x1) return 'shallows';
  if (x < ZONES.reef.x1) return 'reef';
  return 'deep';
}

// Release the cast: advance the clock, arc the bobber to its landing spot,
// and secretly roll which fish will come for the bait.
export function castLineWithPower(state, power) {
  const gear = gearChangesTheCast(state);
  const tx = Math.min(RAIL_X - 55, 380 + power * gear.maxDistance);
  state.minutes += CAST_MINUTES;
  state.zone = landInDepthZone(tx);
  state.pending = pickSpecies(state);
  state.bobber = {
    x: ROD_TIP.x, y: ROD_TIP.y, sx: ROD_TIP.x, sy: ROD_TIP.y,
    tx, ty: SURFACE_Y + 14, t: 0, sunk: 0,
  };
  state.phase = 'casting';
  state.power = 0;
  say(state, ZONES[state.zone].name + ' ZONE', 1.1);
  return state.zone;
}

// Advance the bobber's flight; returns true on splashdown.
export function updateCastFlight(state, dt) {
  const b = state.bobber;
  b.t += dt / 0.75;
  if (b.t >= 1) {
    b.x = b.tx; b.y = b.ty;
    return true;
  }
  const t = b.t;
  b.x = b.sx + (b.tx - b.sx) * t;
  b.y = b.sy + (b.ty - b.sy) * t - Math.sin(t * Math.PI) * 190;
  return false;
}
