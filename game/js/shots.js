// shots.js — deterministic staging for the four store screenshots (?shot=1..4).
// Each shot freezes a real game state mid-action so the pictures are honest
// renders of the game, not mock-ups. Numbers agree across shots: the cover's
// 7 fish / 1,240 coins / 23.6 kg are the journal shot's day worth.

import { byId } from './species.js';

function seededRand(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Seven catches worth exactly 1,240 coins and 23.6 kg.
const DAY_LOG = [
  { id: 'perch', weight: 0.4, value: 30 },
  { id: 'mackerel', weight: 0.9, value: 50 },
  { id: 'bream', weight: 1.9, value: 70 },
  { id: 'parrot', weight: 2.8, value: 130 },
  { id: 'trout', weight: 3.6, value: 200 },
  { id: 'snapper', weight: 4.2, value: 240 },
  { id: 'sailfish', weight: 9.8, value: 520 },
];

const JOURNAL = {
  sardine: { count: 6, best: 0.6 }, mackerel: { count: 5, best: 1.4 },
  perch: { count: 3, best: 1.1 }, bream: { count: 4, best: 1.9 },
  trout: { count: 3, best: 3.6 }, parrot: { count: 2, best: 2.8 },
  snapper: { count: 2, best: 4.2 }, sailfish: { count: 1, best: 9.8 },
};

function base(state) {
  state.rand = seededRand(20261213);
  state.frozen = true;
  state.time = 4.2;
  state.day = 3;
  state.gear = { rod: 2, line: 1, lure: 2, bait: 1 };
  state.journal = JSON.parse(JSON.stringify(JOURNAL));
  state.log = DAY_LOG.map((e) => ({ ...e }));
  state.caughtToday = 7;
  state.weightToday = 23.6;
  state.coins = 1240;
  state.coinsToday = 1240;
  state.newToday = 1;
  state.biggestToday = { id: 'sailfish', weight: 9.8 };
  state.messageT = 0;
}

export function stageShot(state, n) {
  base(state);
  if (n === 1) {
    // Cover: midday reef fight, Sailfish airborne on a taut diagonal line.
    state.minutes = 680;                    // 11:20
    state.spot = 'reef';
    state.phase = 'reeling';
    state.pending = { sp: byId('sailfish'), weight: 14.2, value: 520 };
    state.tension = 0.62;                   // yellow zone
    state.progress = 0.58;
    state.fishMode = 'run';
    // Fish sits right and flatter so the taut line runs a long diagonal
    // clear of the bill and the sun instead of merging with both.
    state.stage = { jump: { id: 'sailfish', x: 845, y: 300, len: 425, dir: -1, angle: 0.32 } };
  } else if (n === 2) {
    // Dusk bite at the Deep Drop, closer framing, giant shadow below.
    state.minutes = 1120;                   // 18:40
    state.spot = 'deep';
    state.phase = 'bite';
    state.pending = { sp: byId('koi'), weight: 18.4, value: 900 };
    state.caughtToday = 9;
    state.coins = 1610;
    state.coinsToday = 1610;
    state.log.push({ id: 'mackerel', weight: 1.2, value: 90 });
    state.log.push({ id: 'snapper', weight: 3.1, value: 280 });
    state.bobber = { x: 880, y: 356, sx: 0, sy: 0, tx: 880, ty: 356, t: 1, sunk: 1 };
    state.shadowX = 725;   // head reaches the bobber, tail trails left
    state.rings = [
      { x: 880, y: 368, t: 0.18, max: 150 },
      { x: 880, y: 368, t: 0.5, max: 110 },
    ];
    state.stage = { anglerScale: 1.08, anglerX: 176, bobberR: 26, shadowLen: 430, shadowY: 502 };
  } else if (n === 3) {
    // Journal + shop, same day's numbers as the cover.
    state.minutes = 680;
    state.spot = 'reef';
    state.view = 'journal';
    state.shopFocus = false;
  } else if (n === 4) {
    // The legendary Sunspill Koi, landed after a full day's work.
    state.minutes = 1175;                   // 19:35
    state.spot = 'deep';
    state.phase = 'caught';
    state.pending = { sp: byId('koi'), weight: 18.4, value: 900 };
    state.caughtToday = 14;
    state.coins = 2480;
    state.coinsToday = 2480;
    state.weightToday = 41.2;
    state.journal.koi = { count: 1, best: 18.4 };
    state.journal.mahi = { count: 1, best: 7.4 };
    state.log.push({ id: 'mahi', weight: 7.4, value: 340 });
    state.log.push({ id: 'koi', weight: 18.4, value: 900 });
    state.card = { sp: byId('koi'), weight: 18.4, value: 900, isNew: true };
    state.cardT = 99;
    state.stage = { held: { id: 'koi', x: 575, y: 296, len: 485, dir: -1, angle: 0.3 } };
    // a deterministic fountain of coins around the fish
    const rand = seededRand(777);
    for (let i = 0; i < 20; i++) {
      const above = i % 2 === 0;
      state.particles.push({
        x: 330 + rand() * 580, y: above ? 120 + rand() * 70 : 420 + rand() * 60,
        vx: 0, vy: 0, life: 99, t: 0, kind: 'coin', r: 8 + rand() * 6,
      });
    }
  }
  return state;
}
