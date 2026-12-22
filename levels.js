// =========================================================
// [SON'S LANE] levels.js — Define mountain runs & hazards!
// =========================================================
export const LEVELS = [
  {
    id: 1,
    name: 'Timberline Run',
    snowColor: '#e2e8f0',
    spawnRate: 0.9, // seconds between obstacles
    hazards: ['tree', 'mogul', 'rail']
  },
  {
    id: 2,
    name: 'Glacier Crossing',
    snowColor: '#cffafe',
    spawnRate: 0.75,
    hazards: ['tree', 'ice', 'kicker']
  },
  {
    id: 3,
    name: 'Alpine Town Descent',
    snowColor: '#e2e8f0',
    spawnRate: 0.65,
    hazards: ['tree', 'car', 'train']
  }
];