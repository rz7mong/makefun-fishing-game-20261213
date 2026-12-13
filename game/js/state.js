// state.js — the whole game state in one plain object, plus small helpers.
// Everything else reads and mutates this; rendering never owns state.

export const W = 1280;
export const H = 720;
export const RAIL_X = 1130;          // right-hand log rail starts here (150 px wide)
export const SURFACE_Y = 340;        // water surface line; water fills the lower ~53%
export const DAY_START = 360;        // 06:00 in minutes
export const DAY_END = 1200;         // 20:00
export const CAST_MINUTES = 35;      // one cast advances the clock about 35 minutes

export const INK = '#16324f';        // the one outline colour used everywhere
export const CORAL = '#ff6b5e';      // reserved: the angler's shirt + bite marker
export const GOLD = '#ffc93c';       // reserved: legendary fish, coins, epic rarity
export const CREAM = '#fdf3d8';
export const SAND = '#f4e3b2';

export function createState() {
  return {
    day: 1,
    minutes: DAY_START,
    coins: 0,
    spot: 'reef',
    phase: 'idle',        // idle | charging | casting | waiting | bite | reeling | caught | snapped | scared
    view: 'game',         // game | journal | dayend
    shopFocus: false,
    gear: { rod: 1, line: 1, lure: 1, bait: 1 },
    journal: {},          // speciesId -> { count, best }
    log: [],              // today's catches, newest last: { id, weight, value }
    caughtToday: 0,
    weightToday: 0,
    coinsToday: 0,
    newToday: 0,
    biggestToday: null,   // { id, weight }
    power: 0,
    powerDir: 1,
    bobber: { x: 0, y: 0, sx: 0, sy: 0, tx: 0, ty: 0, t: 0, sunk: 0 },
    zone: 'reef',
    pending: null,        // the fish that will bite: { sp, weight, value }
    biteIn: 0,            // seconds until the bite
    biteWindow: 0,        // seconds left to hook once it bites
    fakeIn: -1,           // seconds until a fake telegraph (rare fish), -1 = none
    fakeT: 0,             // fake telegraph animation timer
    shadowX: -200,        // approaching fish shadow under the surface
    tension: 0,           // 0..1, line snaps at 1
    progress: 0,          // 0..1, fish landed at 1
    fishMode: 'calm',     // calm | run | tired
    fishModeT: 0,
    fishX: 700,
    fishY: 470,
    jumpT: -1,            // >=0 while the fish is airborne
    message: '',
    messageT: 0,
    card: null,           // catch card { sp, weight, value, isNew }
    cardT: 0,
    particles: [],
    rings: [],
    time: 0,              // seconds since boot, drives idle animation
    holding: false,
    summary: null,        // end-of-day summary snapshot
    rand: Math.random,
  };
}

export function fmtClock(minutes) {
  const m = Math.max(0, Math.min(1439, Math.round(minutes)));
  const hh = String(Math.floor(m / 60)).padStart(2, '0');
  const mm = String(m % 60).padStart(2, '0');
  return hh + ':' + mm;
}

export function fmtCoins(n) {
  return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

// What part of the day it is; drives both the palette and the species table.
export function dayPart(minutes) {
  if (minutes < 540) return 'morning';    // 06:00–09:00 surface feeders
  if (minutes < 900) return 'midday';     // 09:00–15:00 reef is busy
  if (minutes < 1080) return 'afternoon'; // 15:00–18:00 big predators
  return 'dusk';                          // 18:00+ the legendary window
}

export function say(state, text, seconds = 1.6) {
  state.message = text;
  state.messageT = seconds;
}

export function burst(state, x, y, kind, n = 18) {
  for (let i = 0; i < n; i++) {
    const a = state.rand() * Math.PI * 2;
    const sp = 60 + state.rand() * 260;
    state.particles.push({
      x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 190,
      life: 0.7 + state.rand() * 0.7, t: 0, kind,
      r: kind === 'coin' ? 7 + state.rand() * 5 : 3 + state.rand() * 5,
    });
  }
}

export function ring(state, x, y, big = false) {
  state.rings.push({ x, y, t: 0, max: big ? 120 : 46 });
}

// Snapshot the day, then roll into a fresh morning. Gear, journal and the
// coin purse persist; the log and counters start over.
export function endTheDayWorth(state) {
  state.summary = {
    day: state.day,
    fish: state.caughtToday,
    weight: state.weightToday,
    coins: state.coinsToday,
    biggest: state.biggestToday,
    newSpecies: state.newToday,
  };
  state.view = 'dayend';
  state.phase = 'idle';
  return state.summary;
}

export function startNewDay(state) {
  state.day += 1;
  state.minutes = DAY_START;
  state.log = [];
  state.caughtToday = 0;
  state.weightToday = 0;
  state.coinsToday = 0;
  state.newToday = 0;
  state.biggestToday = null;
  state.summary = null;
  state.view = 'game';
  state.phase = 'idle';
  state.card = null;
}
