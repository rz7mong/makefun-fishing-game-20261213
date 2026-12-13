// spots.js — the three fishing spots and the table that decides what bites.
// Spot, time of day, depth zone and lure tier all bend the odds, so where
// and when you cast genuinely matters.

import { SPECIES, RARITY, rollFish } from './species.js';
import { dayPart, say } from './state.js';

export const SPOTS = {
  sandbar: {
    id: 'sandbar', name: 'SANDBAR', key: '1', rodNeeded: 1,
    blurb: 'Warm shallows, quick small fish.',
  },
  reef: {
    id: 'reef', name: 'CORAL REEF', key: '2', rodNeeded: 1,
    blurb: 'Tropical colour over the coral heads.',
  },
  deep: {
    id: 'deep', name: 'DEEP DROP', key: '3', rodNeeded: 2,
    blurb: 'Dark water, slow giants. Needs a tier-2 rod.',
  },
};

export const ZONES = {
  shallows: { name: 'SHALLOWS', x0: 350, x1: 560 },
  reef:     { name: 'REEF',     x0: 560, x1: 850 },
  deep:     { name: 'DEEP',     x0: 850, x1: 1120 },
};

// Move to a spot (keys 1/2/3 or click). Deep Drop refuses a tier-1 rod.
export function chooseSpotAndTime(state, spotId) {
  const spot = SPOTS[spotId];
  if (!spot) return false;
  if (state.gear.rod < spot.rodNeeded) {
    say(state, 'DEEP DROP NEEDS A TIER-2 ROD', 2.0);
    return false;
  }
  state.spot = spotId;
  return true;
}

// Weighted pick from the species table for this spot / time / zone.
// Lure tier multiplies rare-and-up weights; the Sunspill Koi only ever
// appears at dusk over the Deep Drop, exactly as its table entry says.
export function pickSpecies(state) {
  const part = dayPart(state.minutes);
  const lureBoost = [1, 1.7, 2.6][state.gear.lure - 1] || 1;
  let total = 0;
  const weighted = [];
  for (const sp of SPECIES) {
    if (!sp.spots.includes(state.spot)) continue;
    let w = RARITY[sp.rarity].weight;
    if (!sp.times.includes(part)) w *= sp.rarity === 'legendary' ? 0 : 0.22;
    if (!sp.zones.includes(state.zone)) w *= 0.3;
    if (sp.rarity !== 'common') w *= lureBoost;
    if (w > 0) { weighted.push([sp, w]); total += w; }
  }
  let roll = state.rand() * total;
  for (const [sp, w] of weighted) {
    roll -= w;
    if (roll <= 0) return rollFish(sp, state.rand);
  }
  return rollFish(weighted[weighted.length - 1][0], state.rand);
}
