// reel.js — the fight. Hold to wind in; the fish answers in bursts. Reel
// through a run and tension climbs into the red until the line snaps;
// ease off, let it tire, then wind while it rests. Big fish jump.

import { SURFACE_Y, say, ring, burst } from './state.js';
import { gearChangesTheCast } from './cast.js';

// The fish's behaviour cycle: run (danger), calm, tired (your window).
export function fishRunsAndJumps(state, dt) {
  const sp = state.pending.sp;
  state.fishModeT -= dt;
  if (state.fishModeT <= 0) {
    if (state.fishMode === 'run') {
      state.fishMode = state.rand() < 0.65 ? 'tired' : 'calm';
      state.fishModeT = state.fishMode === 'tired' ? 1.6 + state.rand() : 1.2 + state.rand();
    } else if (state.fishMode === 'tired') {
      state.fishMode = 'calm';
      state.fishModeT = 0.9 + state.rand() * 0.8;
    } else {
      state.fishMode = 'run';
      state.fishModeT = 0.9 + state.rand() * (0.6 + sp.strength);
    }
  }
  // Position: progress pulls the fish toward the dock; runs shove it away.
  const homeX = 400 + (1 - state.progress) * (state.bobber.x - 400);
  const sway = state.fishMode === 'run' ? Math.sin(state.time * 9) * 26 : Math.sin(state.time * 2.2) * 12;
  state.fishX += (homeX + sway - state.fishX) * Math.min(1, dt * 3.2);
  const depthY = SURFACE_Y + 120 + sp.strength * 130;
  state.fishY += (depthY + Math.sin(state.time * 2.6) * 16 - state.fishY) * Math.min(1, dt * 2.4);
  // Airborne arc for strong fish once they are near the surface.
  if (state.jumpT >= 0) {
    state.jumpT += dt / 0.85;
    if (state.jumpT >= 1) {
      state.jumpT = -1;
      ring(state, state.fishX, SURFACE_Y + 12, true);
      burst(state, state.fishX, SURFACE_Y + 10, 'drop', 16);
    }
  } else if (sp.strength > 0.5 && state.progress > 0.45 && state.fishMode === 'run' && state.rand() < dt * 0.55) {
    state.jumpT = 0;
    burst(state, state.fishX, SURFACE_Y + 10, 'drop', 14);
  }
}

// Red-zone tension held too long parts the line. Returns true if it snapped.
export function lineSnapsWhenRed(state) {
  if (state.tension >= 1) {
    state.phase = 'snapped';
    say(state, 'LINE SNAPPED!', 1.8);
    return true;
  }
  return false;
}

// One frame of the fight. Returns 'caught' | 'snapped' | null.
export function reelAgainstTension(state, dt, holding) {
  const sp = state.pending.sp;
  const tol = gearChangesTheCast(state).tensionTolerance;
  fishRunsAndJumps(state, dt);
  if (holding) {
    const windRate = state.fishMode === 'tired' ? 0.30 : state.fishMode === 'calm' ? 0.19 : 0.07;
    state.progress += dt * windRate * (1.15 - sp.strength * 0.55);
    const load = state.fishMode === 'run' ? 0.62 : state.fishMode === 'calm' ? 0.16 : 0.05;
    state.tension += (dt * load * (0.7 + sp.strength)) / tol;
  } else {
    state.tension -= dt * 0.55;
    if (state.fishMode === 'run') state.progress -= dt * 0.045 * (0.5 + sp.strength);
  }
  state.tension = Math.max(0, Math.min(1.05, state.tension));
  state.progress = Math.max(0, state.progress);
  if (lineSnapsWhenRed(state)) return 'snapped';
  if (state.progress >= 1) return 'caught';
  return null;
}
