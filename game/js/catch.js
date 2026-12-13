// catch.js — landing the fish: count it, pay the coins, write it in the
// journal and today's log, and stamp NEW SPECIES! the first time.

import { burst } from './state.js';

// First-ever catch of a species gets the stamp (and counts for the summary).
export function stampNewSpecies(state, sp) {
  const isNew = !state.journal[sp.id];
  if (isNew) state.newToday += 1;
  return isNew;
}

// The catch lands with weight: counters, coins, journal, log rail, card.
export function countTheCatch(state) {
  const { sp, weight, value } = state.pending;
  const isNew = stampNewSpecies(state, sp);
  const entry = state.journal[sp.id] || { count: 0, best: 0 };
  entry.count += 1;
  entry.best = Math.max(entry.best, weight);
  state.journal[sp.id] = entry;
  state.log.push({ id: sp.id, weight, value });
  state.caughtToday += 1;
  state.weightToday = Math.round((state.weightToday + weight) * 10) / 10;
  state.coins += value;
  state.coinsToday += value;
  if (!state.biggestToday || weight > state.biggestToday.weight) {
    state.biggestToday = { id: sp.id, weight };
  }
  state.card = { sp, weight, value, isNew };
  state.cardT = 3.2;
  state.phase = 'caught';
  burst(state, 470, 300, 'coin', sp.rarity === 'legendary' || sp.rarity === 'epic' ? 30 : 16);
  burst(state, 400, 350, 'drop', 18);
  return state.card;
}
