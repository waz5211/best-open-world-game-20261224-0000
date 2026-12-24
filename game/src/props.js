// Everything that fills the valley between the landmarks: pine forests, round
// meadow trees, palms on the coast, cacti in the Emberdune, boulders, flower
// drifts and the lantern posts that light the roads after dusk. Placement is
// seeded and biome-aware, and keeps clear of water, roads and doorsteps.

import { makeRng, dist } from './util.js';
import { WORLD_W, WORLD_H, biomeAt, isOpenWater, roadDistance, VILLAGE } from './world-map.js';
import { LANDMARKS, BUILDINGS } from './landmarks.js';

export function scatterProps() {
  const rng = makeRng(20261224);
  const props = [];
  const blocked = (x, y, pad) => {
    if (isOpenWater(x, y) || roadDistance(x, y) < pad) return true;
    if (LANDMARKS.some((l) => dist(x, y, l.x, l.y) < 150)) return true;
    if (BUILDINGS.some((b) => Math.abs(x - b.x) < b.w / 2 + 46 && Math.abs(y - b.y) < b.h / 2 + 60)) return true;
    if (dist(x, y, VILLAGE.x, VILLAGE.y) < 185) return true;
    return false;
  };

  // Forest pines cluster thick in Whisperpine, thinner on the cold slopes.
  for (let i = 0; i < 1500; i++) {
    const cx = 950 + (rng() - 0.5) * 1500;
    const cy = 560 + (rng() - 0.5) * 1150;
    if (blocked(cx, cy, 44)) continue;
    if (dist(cx, cy, 950, 560) > 700 && rng() < 0.75) continue;
    props.push({ kind: 'pine', x: cx, y: cy, scale: 0.55 + rng() * 0.45, tone: rng() });
  }
  for (let i = 0; i < 260; i++) {
    const x = 2300 + rng() * 1050, y = 60 + rng() * 900;
    if (blocked(x, y, 44) || biomeAt(x, y) === 'snow') continue;
    props.push({ kind: 'pine', x, y, scale: 0.5 + rng() * 0.4, tone: rng(), snowy: true });
  }
  // Round leafy trees across meadow, plains edges and the village.
  for (let i = 0; i < 420; i++) {
    const x = 420 + rng() * 2900, y = 120 + rng() * 2250;
    const biome = biomeAt(x, y);
    if (blocked(x, y, 52) || biome === 'desert' || biome === 'snow' || biome === 'rock') continue;
    if (biome === 'plains' && rng() < 0.72) continue;
    props.push({ kind: 'tree', x, y, scale: 0.5 + rng() * 0.42, tone: rng() });
  }
  // Palms lean over the Lantern Coast and the lake shore.
  for (let i = 0; i < 300; i++) {
    const x = 300 + rng() * 3000, y = 200 + rng() * 2200;
    if (blocked(x, y, 40)) continue;
    const nearShore = isOpenWater(x - 70, y) || isOpenWater(x + 70, y)
      || isOpenWater(x, y - 70) || isOpenWater(x, y + 70);
    if (!nearShore || biomeAt(x, y) === 'snow' || biomeAt(x, y) === 'rock') continue;
    props.push({ kind: 'palm', x, y, scale: 0.55 + rng() * 0.35, tone: rng() });
  }
  // Cacti and dry shrubs in the desert; boulders everywhere rocky.
  for (let i = 0; i < 170; i++) {
    const x = 2480 + rng() * 880, y = 1560 + rng() * 900;
    if (blocked(x, y, 42) || biomeAt(x, y) !== 'desert') continue;
    props.push({ kind: rng() < 0.62 ? 'cactus' : 'shrub', x, y, scale: 0.7 + rng() * 0.8, tone: rng() });
  }
  for (let i = 0; i < 240; i++) {
    const x = 380 + rng() * 2950, y = 80 + rng() * 2320;
    if (blocked(x, y, 40)) continue;
    const biome = biomeAt(x, y);
    if (biome === 'plains' && rng() < 0.8) continue;
    props.push({ kind: 'rock', x, y, scale: 0.5 + rng() * 1.15, tone: rng() });
  }
  // Flower drifts: colour punctuation in the green.
  for (let i = 0; i < 150; i++) {
    const x = 430 + rng() * 2850, y = 140 + rng() * 2180;
    const biome = biomeAt(x, y);
    if (blocked(x, y, 30) || biome === 'desert' || biome === 'snow' || biome === 'rock') continue;
    props.push({ kind: 'flowers', x, y, scale: 0.8 + rng() * 0.9, tone: rng() });
  }
  // Lantern posts along the roads, village square and docks.
  const lampSpots = [
    [560, 1880], [740, 1880], [560, 2045], [745, 2045], [650, 1868],
    [920, 1720], [1260, 1465], [1520, 1125], [1360, 760], [1120, 2035],
    [1620, 1955], [2060, 1875], [2520, 1945], [1840, 1445], [2040, 855],
    [2430, 685], [2740, 510], [500, 1725], [430, 1975], [2690, 1465],
    [2860, 1705], [1580, 1085], [1010, 660],
  ];
  for (const [x, y] of lampSpots) props.push({ kind: 'lamp', x, y, scale: 1, tone: rng() });
  // Festival bunting poles around the square.
  for (const [x, y] of [[520, 1895], [780, 1895], [520, 2025], [780, 2025]]) {
    props.push({ kind: 'buntingPole', x, y, scale: 1, tone: 0 });
  }
  return props;
}

function drawPine(ctx, prop, time) {
  const s = prop.scale;
  ctx.fillStyle = 'rgba(30,50,40,0.2)';
  ctx.beginPath(); ctx.ellipse(prop.x + 7, prop.y + 4, 30 * s, 10 * s, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#6a4a2e';
  ctx.fillRect(prop.x - 5 * s, prop.y - 26 * s, 10 * s, 28 * s);
  const greens = prop.snowy ? ['#2e5d4e', '#386e5a', '#46806a'] : ['#2c6e3e', '#37824a', '#439758'];
  for (let tier = 0; tier < 3; tier++) {
    const w = (52 - tier * 13) * s;
    const baseY = prop.y - (18 + tier * 34) * s;
    const tipY = baseY - 52 * s;
    ctx.fillStyle = greens[tier];
    ctx.beginPath();
    ctx.moveTo(prop.x - w, baseY);
    ctx.quadraticCurveTo(prop.x - w * 0.4, baseY - 16 * s, prop.x, tipY);
    ctx.quadraticCurveTo(prop.x + w * 0.4, baseY - 16 * s, prop.x + w, baseY);
    ctx.quadraticCurveTo(prop.x, baseY + 10 * s, prop.x - w, baseY);
    ctx.fill();
    if (prop.snowy) {
      ctx.fillStyle = 'rgba(240,248,255,0.85)';
      ctx.beginPath();
      ctx.moveTo(prop.x - w * 0.42, baseY - 26 * s);
      ctx.quadraticCurveTo(prop.x, tipY - 2, prop.x + w * 0.42, baseY - 26 * s);
      ctx.quadraticCurveTo(prop.x, baseY - 16 * s, prop.x - w * 0.42, baseY - 26 * s);
      ctx.fill();
    }
  }
  void time;
}

function drawLeafyTree(ctx, prop, time) {
  const s = prop.scale;
  const sway = Math.sin(time * 0.8 + prop.x * 0.01) * 2.5 * s;
  ctx.fillStyle = 'rgba(30,50,40,0.2)';
  ctx.beginPath(); ctx.ellipse(prop.x + 8, prop.y + 4, 36 * s, 12 * s, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#6a4a2e';
  ctx.lineCap = 'round';
  ctx.lineWidth = 11 * s;
  ctx.beginPath();
  ctx.moveTo(prop.x, prop.y);
  ctx.quadraticCurveTo(prop.x + 3 * s, prop.y - 34 * s, prop.x + sway, prop.y - 58 * s);
  ctx.stroke();
  const palettes = [
    ['#3f8a4a', '#54a55c', '#6fbc70'],
    ['#7aa03c', '#93b84e', '#aecf66'],
    ['#c97a3d', '#dd9448', '#eda95e'],
    ['#4a9a7a', '#5fb08e', '#7cc4a4'],
  ];
  const palette = palettes[Math.floor(prop.tone * palettes.length) % palettes.length];
  const blobs = [[0, -92, 44], [-34, -70, 32], [34, -72, 33], [0, -66, 36]];
  blobs.forEach(([bx, by, r], i) => {
    ctx.fillStyle = palette[Math.min(i, 2)];
    ctx.beginPath();
    ctx.arc(prop.x + bx * s + sway, prop.y + by * s, r * s, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.fillStyle = 'rgba(255,255,220,0.5)';
  ctx.beginPath();
  ctx.arc(prop.x - 14 * s + sway, prop.y - 104 * s, 13 * s, 0, Math.PI * 2);
  ctx.fill();
}

function drawPalm(ctx, prop, time) {
  const s = prop.scale;
  const lean = (prop.tone - 0.5) * 0.5;
  const sway = Math.sin(time * 0.9 + prop.y * 0.02) * 3;
  ctx.fillStyle = 'rgba(30,50,40,0.18)';
  ctx.beginPath(); ctx.ellipse(prop.x + 10, prop.y + 4, 26 * s, 9 * s, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#9a7a4e';
  ctx.lineCap = 'round';
  ctx.lineWidth = 9 * s;
  const topX = prop.x + lean * 60 * s, topY = prop.y - 104 * s;
  ctx.beginPath();
  ctx.moveTo(prop.x, prop.y);
  ctx.quadraticCurveTo(prop.x + lean * 18 * s, prop.y - 56 * s, topX, topY);
  ctx.stroke();
  ctx.strokeStyle = '#3f9a5c';
  ctx.lineWidth = 7 * s;
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2 + prop.tone * 3;
    const ex = topX + Math.cos(a) * 52 * s + sway;
    const ey = topY + Math.sin(a) * 20 * s + 24 * s;
    ctx.beginPath();
    ctx.moveTo(topX, topY);
    ctx.quadraticCurveTo(topX + Math.cos(a) * 34 * s, topY - 20 * s, ex, ey);
    ctx.stroke();
  }
  ctx.fillStyle = '#7a5a34';
  ctx.beginPath(); ctx.arc(topX - 7 * s, topY + 6 * s, 7 * s, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(topX + 8 * s, topY + 7 * s, 7 * s, 0, Math.PI * 2); ctx.fill();
}

function drawCactus(ctx, prop) {
  const s = prop.scale;
  ctx.fillStyle = 'rgba(120,84,40,0.25)';
  ctx.beginPath(); ctx.ellipse(prop.x + 6, prop.y + 3, 24 * s, 8 * s, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#4a8a5e';
  ctx.strokeStyle = '#4a8a5e';
  ctx.lineCap = 'round';
  ctx.lineWidth = 17 * s;
  ctx.beginPath(); ctx.moveTo(prop.x, prop.y); ctx.lineTo(prop.x, prop.y - 72 * s); ctx.stroke();
  ctx.lineWidth = 12 * s;
  ctx.beginPath();
  ctx.moveTo(prop.x, prop.y - 42 * s);
  ctx.quadraticCurveTo(prop.x - 26 * s, prop.y - 42 * s, prop.x - 26 * s, prop.y - 66 * s);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(prop.x, prop.y - 54 * s);
  ctx.quadraticCurveTo(prop.x + 24 * s, prop.y - 54 * s, prop.x + 24 * s, prop.y - 80 * s);
  ctx.stroke();
  ctx.fillStyle = '#e2547a';
  ctx.beginPath(); ctx.arc(prop.x, prop.y - 78 * s, 7 * s, 0, Math.PI * 2); ctx.fill();
}

function drawRock(ctx, prop) {
  const s = prop.scale;
  ctx.fillStyle = 'rgba(30,50,40,0.18)';
  ctx.beginPath(); ctx.ellipse(prop.x + 6, prop.y + 5, 30 * s, 10 * s, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = prop.tone > 0.5 ? '#9aa0aa' : '#8b929e';
  ctx.beginPath();
  ctx.moveTo(prop.x - 30 * s, prop.y + 4 * s);
  ctx.lineTo(prop.x - 16 * s, prop.y - 26 * s);
  ctx.lineTo(prop.x + 6 * s, prop.y - 36 * s);
  ctx.lineTo(prop.x + 28 * s, prop.y - 14 * s);
  ctx.lineTo(prop.x + 32 * s, prop.y + 4 * s);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  ctx.beginPath();
  ctx.moveTo(prop.x - 16 * s, prop.y - 26 * s);
  ctx.lineTo(prop.x + 6 * s, prop.y - 36 * s);
  ctx.lineTo(prop.x + 10 * s, prop.y - 10 * s);
  ctx.lineTo(prop.x - 8 * s, prop.y - 8 * s);
  ctx.closePath(); ctx.fill();
}

function drawFlowers(ctx, prop, time) {
  const palettes = [['#e2547a', '#f2b544', '#ffffff'], ['#9a6ad4', '#e2543e', '#ffd94d'], ['#4a9ad4', '#ffffff', '#e28ac2']];
  const palette = palettes[Math.floor(prop.tone * 3) % 3];
  const rng = makeRng(Math.floor(prop.x * 7 + prop.y * 13));
  for (let i = 0; i < 9; i++) {
    const fx = prop.x + (rng() - 0.5) * 92 * prop.scale;
    const fy = prop.y + (rng() - 0.5) * 44 * prop.scale;
    ctx.fillStyle = palette[i % 3];
    for (let petal = 0; petal < 5; petal++) {
      const a = (petal / 5) * Math.PI * 2 + time * 0.05;
      ctx.beginPath();
      ctx.arc(fx + Math.cos(a) * 3, fy + Math.sin(a) * 3, 2.6, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#ffd94d';
    ctx.beginPath(); ctx.arc(fx, fy, 2.6, 0, Math.PI * 2); ctx.fill();
  }
}

function drawLampPost(ctx, prop, time, lampGlow) {
  ctx.strokeStyle = '#4a3a2c';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(prop.x, prop.y); ctx.lineTo(prop.x, prop.y - 74); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(prop.x, prop.y - 74); ctx.quadraticCurveTo(prop.x + 16, prop.y - 82, prop.x + 22, prop.y - 68); ctx.stroke();
  const flicker = 0.9 + Math.sin(time * 9 + prop.x) * 0.07;
  if (lampGlow > 0.05) {
    const glow = ctx.createRadialGradient(prop.x + 22, prop.y - 52, 4, prop.x + 22, prop.y - 52, 86);
    glow.addColorStop(0, `rgba(255,206,110,${0.55 * lampGlow * flicker})`);
    glow.addColorStop(1, 'rgba(255,206,110,0)');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(prop.x + 22, prop.y - 52, 86, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = '#ffb84d';
  ctx.beginPath(); ctx.ellipse(prop.x + 22, prop.y - 52, 13, 17, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(160,80,30,0.8)';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.ellipse(prop.x + 22, prop.y - 52, 7, 17, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#6a4a2e';
  ctx.fillRect(prop.x + 12, prop.y - 72, 20, 6);
  ctx.fillRect(prop.x + 12, prop.y - 38, 20, 6);
}

export function drawProp(ctx, prop, time, lampGlow) {
  switch (prop.kind) {
    case 'pine': drawPine(ctx, prop, time); break;
    case 'tree': drawLeafyTree(ctx, prop, time); break;
    case 'palm': drawPalm(ctx, prop, time); break;
    case 'cactus': drawCactus(ctx, prop); break;
    case 'shrub':
      ctx.fillStyle = '#7a9a5e';
      ctx.beginPath(); ctx.arc(prop.x, prop.y - 12 * prop.scale, 20 * prop.scale, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#93b474';
      ctx.beginPath(); ctx.arc(prop.x - 10 * prop.scale, prop.y - 20 * prop.scale, 13 * prop.scale, 0, Math.PI * 2); ctx.fill();
      break;
    case 'rock': drawRock(ctx, prop); break;
    case 'flowers': drawFlowers(ctx, prop, time); break;
    case 'lamp': drawLampPost(ctx, prop, time, lampGlow); break;
    case 'buntingPole':
      ctx.strokeStyle = '#6a4a2e'; ctx.lineWidth = 6; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(prop.x, prop.y); ctx.lineTo(prop.x, prop.y - 118); ctx.stroke();
      ctx.fillStyle = '#ffd94d';
      ctx.beginPath(); ctx.arc(prop.x, prop.y - 122, 7, 0, Math.PI * 2); ctx.fill();
      break;
    default: break;
  }
}

export function drawFestivalBunting(ctx, time) {
  // Pennant strings sagging across the village square.
  const poles = [[520, 1895], [780, 1895], [780, 2025], [520, 2025]];
  const colours = ['#e2543e', '#f2b544', '#4c9a6a', '#4a7ab5', '#e28ac2'];
  for (let side = 0; side < 4; side++) {
    const [ax, ay] = poles[side];
    const [bx, by] = poles[(side + 1) % 4];
    ctx.strokeStyle = 'rgba(90,70,50,0.65)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(ax, ay - 116);
    ctx.quadraticCurveTo((ax + bx) / 2, (ay + by) / 2 - 72, bx, by - 116);
    ctx.stroke();
    for (let i = 1; i < 11; i++) {
      const t = i / 11;
      const px = (1 - t) * (1 - t) * ax + 2 * (1 - t) * t * ((ax + bx) / 2) + t * t * bx;
      const py = (1 - t) * (1 - t) * (ay - 116) + 2 * (1 - t) * t * ((ay + by) / 2 - 72) + t * t * (by - 116);
      const flutter = Math.sin(time * 3 + i * 1.7 + side) * 3;
      ctx.fillStyle = colours[(i + side) % colours.length];
      ctx.beginPath();
      ctx.moveTo(px - 10, py);
      ctx.lineTo(px + 10, py);
      ctx.lineTo(px + flutter, py + 24);
      ctx.closePath(); ctx.fill();
    }
  }
}

export { WORLD_W, WORLD_H };
