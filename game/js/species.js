// species.js — the twelve fish of the lagoon. Each one carries its own
// silhouette recipe (shape), pattern, colours, weight range and coin value,
// so no two species are the same sprite recoloured.

export const RARITY = {
  common:    { label: 'COMMON',    color: '#7fb069', weight: 100 },
  rare:      { label: 'RARE',      color: '#2e86de', weight: 34 },
  epic:      { label: 'EPIC',      color: '#ffc93c', weight: 9 },
  legendary: { label: 'LEGENDARY', color: '#ff9f1c', weight: 2.2 },
};

// spots: where it lives. times: when it feeds. zones: depth band it prefers.
// shape/pattern drive render-fish.js. strength: how hard it fights (0..1).
export const SPECIES = [
  { id: 'sardine', name: 'Sardine', rarity: 'common', shape: 'slim', pattern: 'plain',
    body: '#b8d8e8', belly: '#eef7fa', fin: '#7fb3c8', minKg: 0.2, maxKg: 0.8, value: 12,
    strength: 0.08, spots: ['sandbar', 'reef'], times: ['morning', 'midday'], zones: ['shallows', 'reef'] },
  { id: 'mackerel', name: 'Mackerel', rarity: 'common', shape: 'slim', pattern: 'stripes',
    body: '#3e7cb1', belly: '#dceef5', fin: '#2b5a82', minKg: 0.5, maxKg: 1.8, value: 26,
    strength: 0.18, spots: ['sandbar', 'reef', 'deep'], times: ['morning', 'afternoon'], zones: ['reef', 'deep'] },
  { id: 'perch', name: 'Perch', rarity: 'common', shape: 'deep', pattern: 'bars',
    body: '#e0a458', belly: '#f7e3bd', fin: '#c47b3a', minKg: 0.4, maxKg: 1.6, value: 30,
    strength: 0.16, spots: ['sandbar'], times: ['morning', 'midday', 'afternoon'], zones: ['shallows'] },
  { id: 'bream', name: 'Bream', rarity: 'common', shape: 'round', pattern: 'plain',
    body: '#c9b458', belly: '#f2e8c4', fin: '#a08c3e', minKg: 0.6, maxKg: 2.4, value: 38,
    strength: 0.2, spots: ['sandbar', 'reef'], times: ['midday', 'afternoon'], zones: ['shallows', 'reef'] },
  { id: 'mullet', name: 'Mullet', rarity: 'common', shape: 'torpedo', pattern: 'lines',
    body: '#8fa6a0', belly: '#e6efec', fin: '#647d76', minKg: 0.8, maxKg: 3.0, value: 44,
    strength: 0.26, spots: ['sandbar', 'deep'], times: ['morning', 'dusk'], zones: ['shallows', 'deep'] },
  { id: 'trout', name: 'Coral Trout', rarity: 'rare', shape: 'deep', pattern: 'spots',
    body: '#e4572e', belly: '#f6c9a8', fin: '#b53f1e', minKg: 1.2, maxKg: 4.5, value: 120,
    strength: 0.38, spots: ['reef'], times: ['midday', 'afternoon'], zones: ['reef'] },
  { id: 'parrot', name: 'Parrotfish', rarity: 'rare', shape: 'beak', pattern: 'bands',
    body: '#17b890', belly: '#a8ecd8', fin: '#0e7d63', minKg: 1.0, maxKg: 4.0, value: 135,
    strength: 0.36, spots: ['reef'], times: ['morning', 'midday'], zones: ['shallows', 'reef'] },
  { id: 'snapper', name: 'Snapper', rarity: 'rare', shape: 'deep', pattern: 'plain',
    body: '#d64550', belly: '#f4c6c0', fin: '#a8323c', minKg: 1.5, maxKg: 5.5, value: 150,
    strength: 0.44, spots: ['reef', 'deep'], times: ['afternoon', 'dusk'], zones: ['reef', 'deep'] },
  { id: 'trevally', name: 'Trevally', rarity: 'rare', shape: 'fork', pattern: 'plain',
    body: '#5b8e7d', belly: '#d8e8de', fin: '#3d6355', minKg: 2.0, maxKg: 7.0, value: 175,
    strength: 0.52, spots: ['deep', 'reef'], times: ['afternoon', 'dusk'], zones: ['deep'] },
  { id: 'sailfish', name: 'Sailfish', rarity: 'epic', shape: 'sail', pattern: 'stripes',
    body: '#2b5ea7', belly: '#cfe4f5', fin: '#4a7fc1', minKg: 8, maxKg: 24, value: 420,
    strength: 0.72, spots: ['deep', 'reef'], times: ['midday', 'afternoon'], zones: ['deep', 'reef'] },
  { id: 'mahi', name: 'Golden Mahi', rarity: 'epic', shape: 'mahi', pattern: 'spots',
    body: '#e8b93c', belly: '#f7e7ae', fin: '#2e9e6b', minKg: 5, maxKg: 16, value: 380,
    strength: 0.64, spots: ['deep'], times: ['morning', 'afternoon'], zones: ['deep'] },
  { id: 'koi', name: 'Sunspill Koi', rarity: 'legendary', shape: 'koi', pattern: 'patches',
    body: '#ffc93c', belly: '#fff3cf', fin: '#ff9f1c', minKg: 10, maxKg: 22, value: 900,
    strength: 0.8, spots: ['deep'], times: ['dusk'], zones: ['deep'] },
];

export const byId = (id) => SPECIES.find((s) => s.id === id);

// Roll a weight skewed toward the small end; value scales with the roll.
export function rollFish(sp, rand) {
  const t = Math.pow(rand(), 1.6);
  const weight = sp.minKg + (sp.maxKg - sp.minKg) * t;
  const value = Math.round(sp.value * (0.7 + 0.9 * t));
  return { sp, weight: Math.round(weight * 10) / 10, value };
}
