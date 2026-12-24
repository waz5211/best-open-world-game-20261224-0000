// The geography of Lanternvale: one continuous 3400x2500 valley you can cross
// on foot, by cart or by boat. This module owns the coastline, the lake, the
// rivers, the road network and the painted terrain, and answers the questions
// gameplay asks every frame: is this water, is this a road, what biome is here?

import { clamp, lerp, dist, distanceToPolyline, fractalNoise, mixColour, colourCss, makeRng } from './util.js';

export const WORLD_W = 3400;
export const WORLD_H = 2500;

export const LAKE = { x: 2260, y: 1500, rx: 440, ry: 305 };
export const SHRINE_ISLAND = { x: 2260, y: 1490, rx: 150, ry: 105 };
export const LIGHTHOUSE_POINT = { x: 335, y: 1515, r: 185 };
export const SNOW_PEAK = { x: 2960, y: 430 };
export const VILLAGE = { x: 650, y: 1960 };

// Rivers run from the snow peak into the lake, then out to the western sea.
export const RIVER_NORTH = [[2920, 640], [2660, 920], [2500, 1180], [2380, 1330]];
export const RIVER_SOUTH = [[1920, 1660], [1560, 1830], [1180, 1980], [820, 2090], [470, 2170]];

// Roads are the valley's arteries: every landmark hangs off one of these.
export const ROADS = [
  // Brinehaven -> windmill -> Whisperpine Old Oak
  [[650, 1960], [920, 1760], [1260, 1500], [1520, 1160], [1580, 1010], [1360, 790], [1010, 600]],
  // Brinehaven -> golden plains -> Sunken Bells ruins
  [[650, 1960], [1120, 2070], [1620, 1990], [2060, 1910], [2520, 1980], [2910, 2050]],
  // Windmill -> west lake dock
  [[1580, 1010], [1820, 1210], [1840, 1480]],
  // Windmill -> observatory pass
  [[1580, 1010], [2040, 890], [2430, 720], [2740, 540], [2935, 450]],
  // Brinehaven -> lighthouse point
  [[650, 1960], [500, 1760], [400, 1600], [340, 1530]],
  // East lake dock -> ruins road
  [[2690, 1500], [2860, 1740], [2760, 1960]],
  // Village square -> harbour pier
  [[650, 1960], [520, 1990], [430, 2010]],
];

// Wooden bridges carry the roads over the rivers; docks let you board boats.
export const BRIDGES = [
  { x: 2060, y: 1910, angle: -0.18, length: 190 },
  { x: 2430, y: 720, angle: 0.72, length: 180 },
  { x: 1180, y: 1980, angle: -0.32, length: 170 },
];
export const DOCKS = [
  { x: 415, y: 2015, angle: 0, length: 170, name: 'Brinehaven Pier' },
  { x: 1815, y: 1500, angle: 0, length: 150, name: 'West Lake Dock' },
  { x: 2705, y: 1500, angle: Math.PI, length: 150, name: 'East Lake Dock' },
  { x: 2260, y: 1605, angle: Math.PI / 2, length: 110, name: 'Shrine Landing' },
];

export const REGIONS = [
  { name: 'Brinehaven', x: 650, y: 2210 },
  { name: 'Whisperpine Forest', x: 950, y: 330 },
  { name: 'Goldmere Plains', x: 1440, y: 1310 },
  { name: 'Stillwater Lake', x: 2260, y: 1180 },
  { name: 'Emberdune Desert', x: 2960, y: 1780 },
  { name: 'Frostveil Peak', x: 2960, y: 180 },
  { name: 'Lantern Coast', x: 210, y: 1050 },
];

export function coastlineX(y) {
  return 375 + Math.sin(y * 0.0038) * 85 + Math.sin(y * 0.0011 + 2.1) * 70;
}

function insideEllipse(x, y, e, pad = 0) {
  const dx = (x - e.x) / (e.rx + pad);
  const dy = (y - e.y) / (e.ry + pad);
  return dx * dx + dy * dy < 1;
}

function onPlank(x, y, plank, halfWidth) {
  const dx = x - plank.x, dy = y - plank.y;
  const along = dx * Math.cos(plank.angle) + dy * Math.sin(plank.angle);
  const across = -dx * Math.sin(plank.angle) + dy * Math.cos(plank.angle);
  return Math.abs(along) < plank.length / 2 && Math.abs(across) < halfWidth;
}

export function isBridgeOrDock(x, y) {
  return BRIDGES.some((b) => onPlank(x, y, b, 34)) || DOCKS.some((d) => onPlank(x, y, d, 30));
}

export function isOpenWater(x, y) {
  // Water ignoring bridges and docks: what a boat can float on.
  if (dist(x, y, LIGHTHOUSE_POINT.x, LIGHTHOUSE_POINT.y) < LIGHTHOUSE_POINT.r) return false;
  if (insideEllipse(x, y, SHRINE_ISLAND)) return false;
  if (x < coastlineX(y)) return true;
  if (insideEllipse(x, y, LAKE)) return true;
  if (distanceToPolyline(x, y, RIVER_NORTH) < 46) return true;
  if (distanceToPolyline(x, y, RIVER_SOUTH) < 50) return true;
  return false;
}

export function isWaterForWalking(x, y) {
  return isOpenWater(x, y) && !isBridgeOrDock(x, y);
}

export function roadDistance(x, y) {
  let best = Infinity;
  for (const road of ROADS) best = Math.min(best, distanceToPolyline(x, y, road));
  return best;
}

export function elevationAt(x, y) {
  const peak = Math.exp(-(dist(x, y, SNOW_PEAK.x, SNOW_PEAK.y) ** 2) / (2 * 430 * 430));
  const hills = fractalNoise(x / 420, y / 420) * 0.55;
  const coastFall = clamp((x - coastlineX(y)) / 500, 0, 1);
  return (peak * 1.5 + hills) * (0.35 + coastFall * 0.65);
}

export function biomeAt(x, y) {
  if (isOpenWater(x, y)) return 'water';
  const peakDist = dist(x, y, SNOW_PEAK.x, SNOW_PEAK.y);
  if (peakDist < 470) return 'snow';
  if (peakDist < 760) return 'rock';
  if (x > 2520 && y > 1620) return 'desert';
  if (dist(x, y, 950, 560) < 680) return 'forest';
  if (dist(x, y, VILLAGE.x, VILLAGE.y) < 330) return 'village';
  if (x > 1150 && x < 2050 && y > 1050 && y < 1850) return 'plains';
  return 'meadow';
}

// --- Terrain painting -------------------------------------------------------
// The whole valley is painted once into an off-screen canvas at half scale:
// per-pixel biome colour with noise mottling and hill shading, then roads,
// beaches and field patterns drawn over the top. The map screen reuses it.

const BIOME_COLOURS = {
  meadow: [116, 176, 92],
  plains: [214, 183, 96],
  forest: [74, 138, 84],
  desert: [232, 196, 128],
  snow: [240, 246, 252],
  rock: [150, 148, 158],
  village: [126, 182, 96],
  water: [52, 138, 178],
};

function terrainColour(x, y) {
  if (isOpenWater(x, y)) {
    const depth = clamp((coastlineX(y) - x) / 320, 0, 1)
      + (insideEllipse(x, y, LAKE) ? 0.45 : 0);
    const shallow = [86, 186, 196], deep = [30, 96, 158];
    const sparkle = fractalNoise(x / 90, y / 90) * 0.16;
    return mixColour(shallow, deep, clamp(depth + sparkle, 0, 1));
  }
  const biome = biomeAt(x, y);
  let colour = BIOME_COLOURS[biome].slice();
  // Soft biome blending at the desert and forest edges.
  const desertT = clamp((x - 2380) / 320, 0, 1) * clamp((y - 1500) / 320, 0, 1);
  if (biome !== 'snow' && biome !== 'rock') {
    colour = mixColour(colour, BIOME_COLOURS.desert, desertT * 0.85);
  }
  // Feather the forest, rock and snow discs into the surrounding land.
  const forestT = clamp((760 - dist(x, y, 950, 560)) / 260, 0, 1);
  if (biome !== 'snow' && biome !== 'rock' && biome !== 'desert') {
    colour = mixColour(colour, BIOME_COLOURS.forest, forestT * 0.8);
  }
  const peakDist = dist(x, y, SNOW_PEAK.x, SNOW_PEAK.y);
  colour = mixColour(colour, BIOME_COLOURS.rock, clamp((860 - peakDist) / 300, 0, 1) * 0.85);
  colour = mixColour(colour, BIOME_COLOURS.snow, clamp((560 - peakDist) / 260, 0, 1));
  const mottle = fractalNoise(x / 130, y / 130);
  const grain = fractalNoise(x / 26, y / 26);
  const shade = 0.86 + mottle * 0.26 + (grain - 0.5) * 0.1
    + clamp(elevationAt(x, y) - 0.45, -0.3, 0.5) * 0.16;
  // Sandy rim wherever land meets water.
  const nearWater = isOpenWater(x + 26, y) || isOpenWater(x - 26, y)
    || isOpenWater(x, y + 26) || isOpenWater(x, y - 26);
  if (nearWater && biome !== 'snow') colour = mixColour(colour, [238, 220, 168], 0.75);
  return colour.map((c) => clamp(Math.round(c * shade), 0, 255));
}

export function paintTerrain() {
  const scale = 0.5;
  const canvas = document.createElement('canvas');
  canvas.width = WORLD_W * scale;
  canvas.height = WORLD_H * scale;
  const ctx = canvas.getContext('2d');
  const image = ctx.createImageData(canvas.width, canvas.height);
  for (let py = 0; py < canvas.height; py++) {
    for (let px = 0; px < canvas.width; px++) {
      const [r, g, b] = terrainColour(px / scale, py / scale);
      const i = (py * canvas.width + px) * 4;
      image.data[i] = r; image.data[i + 1] = g; image.data[i + 2] = b; image.data[i + 3] = 255;
    }
  }
  ctx.putImageData(image, 0, 0);
  ctx.scale(scale, scale);
  paintFields(ctx);
  paintRoads(ctx);
  paintBridgesAndDocks(ctx);
  paintScatterDetail(ctx);
  return canvas;
}

function paintFields(ctx) {
  // Patchwork wheat fields on the Goldmere Plains.
  const rng = makeRng(4242);
  const tints = ['rgba(232,196,104,0.55)', 'rgba(198,164,78,0.5)', 'rgba(150,190,96,0.45)', 'rgba(240,214,130,0.5)'];
  for (let i = 0; i < 26; i++) {
    const x = 1180 + rng() * 760, y = 1120 + rng() * 640;
    if (isOpenWater(x, y) || roadDistance(x, y) < 70) continue;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate((rng() - 0.5) * 0.5);
    ctx.fillStyle = tints[i % tints.length];
    ctx.fillRect(-90 - rng() * 60, -55 - rng() * 40, 180 + rng() * 120, 110 + rng() * 80);
    ctx.strokeStyle = 'rgba(120,96,48,0.35)';
    ctx.lineWidth = 3;
    for (let row = -50; row < 60; row += 14) {
      ctx.beginPath(); ctx.moveTo(-140, row); ctx.lineTo(140, row); ctx.stroke();
    }
    ctx.restore();
  }
  // Village green and festival square.
  ctx.fillStyle = 'rgba(232,214,170,0.9)';
  ctx.beginPath(); ctx.ellipse(VILLAGE.x, VILLAGE.y, 150, 105, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(160,128,80,0.6)'; ctx.lineWidth = 5; ctx.stroke();
}

function strokeRoad(ctx, road, width, style) {
  ctx.strokeStyle = style;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  road.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
  ctx.stroke();
}

function paintRoads(ctx) {
  for (const road of ROADS) strokeRoad(ctx, road, 46, 'rgba(196,164,110,0.85)');
  for (const road of ROADS) strokeRoad(ctx, road, 34, '#e3c491');
  for (const road of ROADS) strokeRoad(ctx, road, 5, 'rgba(255,244,214,0.5)');
}

function paintPlanks(ctx, plank, halfWidth, colour) {
  ctx.save();
  ctx.translate(plank.x, plank.y);
  ctx.rotate(plank.angle);
  ctx.fillStyle = colour;
  ctx.fillRect(-plank.length / 2, -halfWidth, plank.length, halfWidth * 2);
  ctx.strokeStyle = 'rgba(90,60,34,0.55)';
  ctx.lineWidth = 3;
  for (let x = -plank.length / 2; x < plank.length / 2; x += 22) {
    ctx.beginPath(); ctx.moveTo(x, -halfWidth); ctx.lineTo(x, halfWidth); ctx.stroke();
  }
  ctx.fillStyle = '#7a5230';
  ctx.fillRect(-plank.length / 2, -halfWidth - 7, plank.length, 8);
  ctx.fillRect(-plank.length / 2, halfWidth - 1, plank.length, 8);
  ctx.restore();
}

function paintBridgesAndDocks(ctx) {
  for (const bridge of BRIDGES) paintPlanks(ctx, bridge, 32, '#a87c4e');
  for (const dock of DOCKS) paintPlanks(ctx, dock, 27, '#96703f');
}

function paintScatterDetail(ctx) {
  // Grass tufts, desert ripples and snow sparkle baked into the ground.
  const rng = makeRng(777);
  for (let i = 0; i < 5200; i++) {
    const x = rng() * WORLD_W, y = rng() * WORLD_H;
    const biome = biomeAt(x, y);
    if (biome === 'water' || roadDistance(x, y) < 26) continue;
    if (biome === 'desert') {
      ctx.strokeStyle = 'rgba(196,154,92,0.5)';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(x, y, 16 + rng() * 22, 0.15, Math.PI - 0.15); ctx.stroke();
    } else if (biome === 'snow') {
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      ctx.beginPath(); ctx.arc(x, y, 2.5, 0, Math.PI * 2); ctx.fill();
    } else {
      ctx.strokeStyle = biome === 'plains' ? 'rgba(226,192,100,0.8)' : 'rgba(70,140,70,0.65)';
      ctx.lineWidth = 2.4;
      for (let blade = -1; blade <= 1; blade++) {
        ctx.beginPath();
        ctx.moveTo(x + blade * 4, y);
        ctx.lineTo(x + blade * 7, y - 9 - rng() * 7);
        ctx.stroke();
      }
    }
  }
}

export { colourCss, lerp };
