// bite.js — the wait, the telegraph, and the hook window. A shadow slides
// under the surface toward the bobber; rare fish fake a dip first; the real
// bite sinks the bobber, throws rings and a giant coral "!", and gives the
// player about 0.7 seconds to strike. Early = scared off, late = bait eaten.

import { say, ring } from './state.js';
import { gearChangesTheCast } from './cast.js';

export const HOOK_WINDOW = 0.7;

// After splashdown: schedule the bite (bait tier shortens the wait) and,
// for rare-or-better fish, one fake telegraph before the real thing.
export function waitForBiteSignal(state) {
  const gear = gearChangesTheCast(state);
  const base = 2.4 + state.rand() * 2.6;
  state.biteIn = base * gear.biteDelayScale;
  state.fakeIn = state.pending.sp.rarity === 'common'
    ? -1
    : state.biteIn * (0.45 + state.rand() * 0.25);
  state.fakeT = 0;
  state.bobber.sunk = 0;
  state.shadowX = state.bobber.x + 420;
  state.phase = 'waiting';
}

// The bite moment itself: bobber plunges, rings spread, "!" goes up.
export function telegraphTheBite(state) {
  state.phase = 'bite';
  state.biteWindow = HOOK_WINDOW;
  state.bobber.sunk = 1;
  ring(state, state.bobber.x, state.bobber.y + 6, true);
  ring(state, state.bobber.x, state.bobber.y + 6, false);
  return 'bite';
}

// Returns 'fake' | 'bite' | null for sound cues while waiting.
export function updateWaiting(state, dt) {
  // The shadow glides in and circles the bobber.
  const target = state.bobber.x + Math.sin(state.time * 1.7) * 46;
  state.shadowX += (target - state.shadowX) * Math.min(1, dt * 0.55);
  if (state.fakeT > 0) state.fakeT -= dt;
  if (state.fakeIn > 0) {
    state.fakeIn -= dt;
    if (state.fakeIn <= 0) {
      state.fakeT = 0.45;               // bobber wobbles but does not sink
      ring(state, state.bobber.x, state.bobber.y + 6, false);
      return 'fake';
    }
  }
  state.biteIn -= dt;
  if (state.biteIn <= 0) return telegraphTheBite(state);
  return null;
}

// The player pressed during waiting/bite. Three honest outcomes.
export function hookOnBiteWindow(state) {
  if (state.phase === 'waiting') {
    state.phase = 'scared';
    state.messageT = 1.5;
    say(state, 'TOO SOON — IT BOLTED!', 1.5);
    return 'too-soon';
  }
  if (state.phase === 'bite') {
    state.phase = 'reeling';
    state.tension = 0.32;
    state.progress = 0;
    state.fishMode = 'run';
    state.fishModeT = 1.1;
    state.fishX = state.bobber.x;
    state.fishY = 470;
    state.jumpT = -1;
    say(state, 'HOOKED! HOLD TO REEL', 1.4);
    return 'hooked';
  }
  return null;
}

// Window expired: the bait is gone and so is the fish.
export function updateBiteWindow(state, dt) {
  state.biteWindow -= dt;
  if (state.biteWindow <= 0) {
    state.phase = 'scared';
    say(state, 'TOO LATE — BAIT EATEN', 1.5);
    return 'eaten';
  }
  return null;
}
