// shop.js — the gear shop: four tracks, three tiers each. Coins from the
// catch buy real mechanical change, and the angler visibly wears the upgrade
// (longer, brighter rod; bigger lure).

import { INK, CREAM, GOLD, fmtCoins } from './state.js';
import { panel, text } from './render-hud.js';

export const GEAR = [
  { id: 'rod', name: 'ROD', tiers: [
    { name: 'Bamboo Rod', price: 0, effect: 'Cast range 100%' },
    { name: 'Carbon Rod', price: 350, effect: 'Cast +50% · unlocks DEEP DROP' },
    { name: 'Sunspill Rod', price: 900, effect: 'Cast +90% · golden blank' },
  ] },
  { id: 'line', name: 'LINE', tiers: [
    { name: 'Cotton Line', price: 0, effect: 'Tension tolerance 100%' },
    { name: 'Braided Line', price: 260, effect: 'Tension tolerance +35%' },
    { name: 'Titan Line', price: 700, effect: 'Tension tolerance +80%' },
  ] },
  { id: 'lure', name: 'LURE', tiers: [
    { name: 'Plain Hook', price: 0, effect: 'Rare fish rate 100%' },
    { name: 'Shiny Lure', price: 300, effect: 'Rare fish rate +70%' },
    { name: 'Prism Lure', price: 800, effect: 'Rare fish rate +160%' },
  ] },
  { id: 'bait', name: 'BAIT', tiers: [
    { name: 'Bread Crust', price: 0, effect: 'Bite wait 100%' },
    { name: 'Shrimp Bait', price: 200, effect: 'Bites 28% faster' },
    { name: 'Glow Bait', price: 550, effect: 'Bites 50% faster' },
  ] },
];

// Buy the next tier of a track. Returns 'bought' | 'max' | 'poor'.
export function sellCatchBuyGear(state, trackId) {
  const track = GEAR.find((g) => g.id === trackId);
  const tier = state.gear[trackId];
  if (tier >= 3) return 'max';
  const price = track.tiers[tier].price;
  if (state.coins < price) return 'poor';
  state.coins -= price;
  state.gear[trackId] = tier + 1;
  return 'bought';
}

// Clickable rectangles for the buy buttons, filled by drawShop each frame.
export const shopButtons = [];

export function drawShop(ctx, state, x, y, w, h) {
  panel(ctx, x, y, w, h, state.shopFocus ? '#fff8e2' : CREAM);
  text(ctx, 'GEAR SHOP', x + 22, y + 40, 30, INK, 'left');
  // coin purse
  ctx.fillStyle = GOLD;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(x + w - 118, y + 32, 13, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  text(ctx, fmtCoins(state.coins), x + w - 96, y + 42, 28, INK, 'left');
  shopButtons.length = 0;
  const rowH = (h - 66) / 4;
  GEAR.forEach((track, i) => {
    const ry = y + 58 + i * rowH;
    const tier = state.gear[track.id];
    text(ctx, track.name, x + 22, ry + 30, 24, INK, 'left');
    // tier pips
    for (let p = 0; p < 3; p++) {
      ctx.fillStyle = p < tier ? '#2ec4b6' : '#d8cfae';
      ctx.strokeStyle = INK; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.arc(x + 132 + p * 26, ry + 22, 9, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
    const next = tier < 3 ? track.tiers[tier] : null;
    text(ctx, track.tiers[tier - 1].name, x + 22, ry + 58, 19, '#5a6b7a', 'left');
    if (next) {
      text(ctx, next.effect, x + 22, ry + 82, 17, '#1d7fb8', 'left');
      const bw = 148, bh = 52, bx = x + w - bw - 18, by = ry + 8;
      const afford = state.coins >= next.price;
      panel(ctx, bx, by, bw, bh, afford ? '#2ec4b6' : '#cfc7ab');
      text(ctx, 'BUY ' + fmtCoins(next.price), bx + bw / 2, by + 34, 22, afford ? '#ffffff' : '#7a7260', 'center');
      shopButtons.push({ x: bx, y: by, w: bw, h: bh, track: track.id });
    } else {
      text(ctx, 'MAX TIER', x + w - 92, ry + 42, 22, '#b8860b', 'center');
    }
    if (i < 3) {
      ctx.strokeStyle = 'rgba(22,50,79,0.18)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(x + 18, ry + rowH - 4); ctx.lineTo(x + w - 18, ry + rowH - 4); ctx.stroke();
    }
  });
}
