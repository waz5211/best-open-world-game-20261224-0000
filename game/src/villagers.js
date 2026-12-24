// The people of Lanternvale and the sky-lanterns hidden for explorers.
// Villagers stroll between favourite spots, pause, and say something worth
// overhearing; sky-lanterns wait in out-of-the-way places for couriers who
// leave the road.

import { makeRng, dist } from './util.js';

const VILLAGER_CAST = [
  { name: 'Marla', home: [650, 2050], coat: '#b04a6a', trousers: '#5d4a7a', skin: '#c98a5e', hat: 'none', hair: '#3a2a1c',
    lines: ['Lamp oil, wicks, festival candles!', 'You lit the shrine? I felt it from here.', 'Nine lights tonight, courier. Nine!'] },
  { name: 'Old Tomas', home: [520, 1960], coat: '#4a7a9c', trousers: '#4a4238', skin: '#f2c49b', hat: 'wide', hatColour: '#c9a24d', hair: '#ddd6c8',
    lines: ['Fish were jumping at dawn.', 'Mind the tide by the pier, now.', 'I sailed to the ruins once. Once.'] },
  { name: 'Pip', home: [720, 1930], coat: '#e2a13d', trousers: '#7a4a2c', skin: '#8a5a3c', hat: 'cap', hatColour: '#4c9a6a', hair: '#26221e',
    lines: ['Race you to the lighthouse!', 'I found a sky-lantern by the lake!', 'When I grow up: courier, obviously.'] },
  { name: 'Sister Ansel', home: [590, 1885], coat: '#7a5aa0', trousers: '#4a3a5e', skin: '#f2c49b', hat: 'none', hair: '#6a4a2e',
    lines: ['The Old Oak is older than roads.', 'Blessings on your satchel.', 'Wren sends her regards. Somehow.'] },
  { name: 'Bram', home: [385, 1590], coat: '#d94f3d', trousers: '#33404f', skin: '#e8b088', hat: 'wide', hatColour: '#33404f', hair: '#ddd6c8',
    lines: ['Never gone dark. Not once.', 'Gulls stole my lunch again.', 'Fair wind for the crossing, courier.'] },
  { name: 'Odessa', home: [1525, 1060], coat: '#c98a3d', trousers: '#6a4a2e', skin: '#c98a5e', hat: 'none', hair: '#26221e',
    lines: ['Wheat is high this year.', 'Sails turn, flour falls, all is well.', 'Tell Bram he owes me. Again.'] },
  { name: 'Wren', home: [1045, 665], coat: '#3f7d46', trousers: '#4a4238', skin: '#f2c49b', hat: 'wide', hatColour: '#5d7a3c', hair: '#ddd6c8',
    lines: ['The pines told me you were coming.', 'Seed cakes. You remembered.', 'Listen: the lanterns are humming.'] },
  { name: 'Ilya', home: [2865, 2105], coat: '#e8d9b8', trousers: '#8a6a44', skin: '#8a5a3c', hat: 'wide', hatColour: '#f2e3c2', hair: '#26221e',
    lines: ['These towers sang, once.', 'Sand gets into everything. Everything.', 'The bells remember the sea.'] },
  { name: 'Sella', home: [2885, 490], coat: '#33456e', trousers: '#2e3a44', skin: '#f2c49b', hat: 'cap', hatColour: '#c9a24d', hair: '#4a3220',
    lines: ['Nine lights, all accounted for.', 'Clear skies tonight, I promise.', 'The telescope misses nothing.'] },
  { name: 'Fen', home: [1880, 1455], coat: '#4a7a9c', trousers: '#5d4028', skin: '#c98a5e', hat: 'cap', hatColour: '#e2543e', hair: '#26221e',
    lines: ['Boat is caulked and ready.', 'Press E to board, mind the sail.', 'Lake is glass today. Lovely.'] },
  { name: 'Rosa', home: [560, 1915], coat: '#c65b4a', trousers: '#7a4a2c', skin: '#f2c49b', hat: 'none', hair: '#8a3c2c',
    lines: ['Fresh rolls! Still warm!', 'Festival buns need festival hands.', 'Take one for the road, courier.'] },
  { name: 'Joren', home: [800, 1990], coat: '#5d6a72', trousers: '#3a3630', skin: '#e8b088', hat: 'cap', hatColour: '#5d4028', hair: '#4a3220',
    lines: ['Cart wheels trued and greased.', 'Horse knows every road by heart.', 'Press E by the cart to ride.'] },
];

export function createVillagers() {
  const rng = makeRng(1357);
  return VILLAGER_CAST.map((cast, i) => ({
    ...cast,
    x: cast.home[0], y: cast.home[1],
    targetX: cast.home[0], targetY: cast.home[1],
    facing: i % 2 ? -1 : 1,
    walkPhase: rng() * 6,
    moving: false,
    pauseTimer: rng() * 4,
    lineIndex: i % cast.lines.length,
    lineTimer: 3 + rng() * 7,
    rngState: rng,
  }));
}

export function updateVillager(villager, dt, time) {
  villager.lineTimer -= dt;
  if (villager.lineTimer <= 0) {
    villager.lineIndex = (villager.lineIndex + 1) % villager.lines.length;
    villager.lineTimer = 6 + Math.random() * 6;
  }
  if (villager.pauseTimer > 0) {
    villager.pauseTimer -= dt;
    villager.moving = false;
    return;
  }
  const dx = villager.targetX - villager.x;
  const dy = villager.targetY - villager.y;
  const distance = Math.hypot(dx, dy);
  if (distance < 8) {
    // Pick a new favourite spot near home and rest a while.
    const angle = Math.random() * Math.PI * 2;
    const radius = 40 + Math.random() * 130;
    villager.targetX = villager.home[0] + Math.cos(angle) * radius;
    villager.targetY = villager.home[1] + Math.sin(angle) * radius * 0.7;
    villager.pauseTimer = 1.5 + Math.random() * 4;
    villager.moving = false;
    return;
  }
  const speed = 52;
  villager.x += (dx / distance) * speed * dt;
  villager.y += (dy / distance) * speed * dt;
  villager.facing = dx < 0 ? -1 : 1;
  villager.moving = true;
  villager.walkPhase += dt * 7.5;
  void time;
}

// Twenty-four sky-lanterns tucked away off the beaten road.
export const SKY_LANTERNS = [
  [470, 1180], [760, 1420], [1120, 880], [640, 420], [1330, 420],
  [1760, 640], [2150, 520], [2620, 300], [3160, 760], [3050, 1180],
  [1960, 1330], [2260, 1380], [2560, 1660], [2820, 1420], [3160, 1880],
  [2620, 2240], [2080, 2190], [1520, 2260], [980, 2280], [560, 2300],
  [1420, 1660], [1040, 1180], [1880, 1030], [2400, 940],
].map(([x, y], i) => ({ id: i, x, y, taken: false }));

export function nearestVillager(villagers, x, y, maxDistance) {
  let best = null;
  let bestDistance = maxDistance;
  for (const villager of villagers) {
    const d = dist(x, y, villager.x, villager.y);
    if (d < bestDistance) { best = villager; bestDistance = d; }
  }
  return best;
}
