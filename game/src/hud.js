// Everything drawn over the world: the quest banner and status cluster, the
// corner minimap, the full parchment map of Lanternvale, dialogue panels, and
// the title, help and festival-completion screens.

import { clamp, drawPanel, drawText, roundedRect, wrapText, dist } from './util.js';
import { WORLD_W, WORLD_H, REGIONS } from './world-map.js';
import { LANDMARKS } from './landmarks.js';
import { QUESTS } from './quests.js';
import { clockLabel, skyGradientColours } from './sky.js';
import { colourCss } from './util.js';

const CREAM = '#fff3da';
const GOLD = '#ffd98a';
const SOFT = '#cfd8e8';

export function drawQuestBanner(ctx, state) {
  const quest = QUESTS[state.questIndex];
  if (!quest || state.finished) return;
  const target = quest.target;
  const metres = Math.round(dist(state.player.x, state.player.y, target.x, target.y) / 4);
  drawPanel(ctx, 22, 20, 516, 122);
  // Lantern glyph.
  ctx.fillStyle = '#ffb84d';
  ctx.beginPath(); ctx.ellipse(58, 62, 15, 20, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(160,80,30,0.9)'; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.ellipse(58, 62, 8, 20, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#6a4a2e';
  ctx.fillRect(46, 38, 24, 7);
  ctx.fillRect(46, 80, 24, 7);
  drawText(ctx, `QUEST ${state.questIndex + 1} OF ${QUESTS.length} · ${quest.title.toUpperCase()}`, 90, 42, 17, GOLD);
  ctx.font = '700 21px "Trebuchet MS", system-ui, sans-serif';
  const lines = wrapText(ctx, quest.objective, 424);
  lines.slice(0, 2).forEach((line, i) => drawText(ctx, line, 90, 70 + i * 25, 21, CREAM));
  drawText(ctx, `${target.name} · ${metres} m · reward ${quest.reward} coins`, 90, 122, 16, SOFT);
}

export function drawStatusCluster(ctx, state, width, height) {
  const y = height - 92;
  drawPanel(ctx, 22, y, 356, 70);
  // Hearts.
  for (let i = 0; i < 5; i++) {
    const hx = 52 + i * 34, hy = y + 26;
    ctx.fillStyle = i < state.hearts ? '#e2546a' : 'rgba(255,255,255,0.22)';
    ctx.beginPath();
    ctx.moveTo(hx, hy + 10);
    ctx.bezierCurveTo(hx - 15, hy - 4, hx - 8, hy - 15, hx, hy - 6);
    ctx.bezierCurveTo(hx + 8, hy - 15, hx + 15, hy - 4, hx, hy + 10);
    ctx.fill();
  }
  // Stamina bar.
  roundedRect(ctx, 224, y + 16, 132, 16, 8);
  ctx.fillStyle = 'rgba(255,255,255,0.18)';
  ctx.fill();
  roundedRect(ctx, 224, y + 16, 132 * clamp(state.stamina, 0, 1), 16, 8);
  ctx.fillStyle = state.stamina > 0.25 ? '#7ed492' : '#e2a13d';
  ctx.fill();
  drawText(ctx, 'STAMINA', 290, y + 24, 12, '#20301f', 'center', 800);
  // Coins and sky-lanterns.
  ctx.fillStyle = '#ffd94d';
  ctx.beginPath(); ctx.arc(48, y + 52, 11, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#c9a24d'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(48, y + 52, 7, 0, Math.PI * 2); ctx.stroke();
  drawText(ctx, `${state.coins}`, 68, y + 53, 21, CREAM);
  ctx.fillStyle = '#ffb84d';
  ctx.beginPath(); ctx.ellipse(150, y + 52, 10, 13, 0, 0, Math.PI * 2); ctx.fill();
  drawText(ctx, `${state.lanternsFound} / 24 sky-lanterns`, 170, y + 53, 18, CREAM);
  // Clock and controls hint, bottom right.
  drawPanel(ctx, width - 318, height - 92, 296, 70);
  drawText(ctx, clockLabel(state.dayT), width - 170, y + 20, 20, GOLD, 'center');
  drawText(ctx, 'WASD move · Shift sprint · E ride/board', width - 170, y + 43, 15, SOFT, 'center', 600);
  drawText(ctx, 'M map · Q quest log · H help', width - 170, y + 61, 15, SOFT, 'center', 600);
}

function drawRouteOnMap(ctx, state, project) {
  const quest = QUESTS[state.questIndex];
  if (!quest || state.finished) return;
  ctx.save();
  ctx.strokeStyle = '#ffd94d';
  ctx.lineWidth = 4;
  ctx.setLineDash([10, 8]);
  ctx.lineCap = 'round';
  ctx.beginPath();
  const [px, py] = project(state.player.x, state.player.y);
  ctx.moveTo(px, py);
  for (const [x, y] of quest.route) {
    const [rx, ry] = project(x, y);
    ctx.lineTo(rx, ry);
  }
  ctx.stroke();
  ctx.setLineDash([]);
  const [tx, ty] = project(quest.target.x, quest.target.y);
  const pulse = 1 + Math.sin(state.time * 4) * 0.18;
  ctx.fillStyle = '#ffd94d';
  ctx.beginPath(); ctx.arc(tx, ty, 9 * pulse, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#fff3da'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(tx, ty, 9 * pulse, 0, Math.PI * 2); ctx.stroke();
  ctx.restore();
}

function drawLandmarkIcon(ctx, landmark, x, y, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.lineWidth = 2.6;
  switch (landmark.icon) {
    case 'lighthouse':
      ctx.fillStyle = '#d94f3d';
      ctx.beginPath(); ctx.moveTo(-6, 10); ctx.lineTo(-4, -12); ctx.lineTo(4, -12); ctx.lineTo(6, 10); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#f6f0e2'; ctx.fillRect(-5, -4, 10, 5);
      ctx.fillStyle = '#ffd94d'; ctx.beginPath(); ctx.arc(0, -15, 4.5, 0, Math.PI * 2); ctx.fill();
      break;
    case 'windmill':
      ctx.fillStyle = '#e9dcc0';
      ctx.beginPath(); ctx.moveTo(-6, 11); ctx.lineTo(-3, -6); ctx.lineTo(3, -6); ctx.lineTo(6, 11); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#8a5f36';
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * Math.PI * 2 + 0.6;
        ctx.beginPath(); ctx.moveTo(0, -8); ctx.lineTo(Math.cos(a) * 13, -8 + Math.sin(a) * 13); ctx.stroke();
      }
      break;
    case 'oak':
      ctx.strokeStyle = '#6a4a2e';
      ctx.beginPath(); ctx.moveTo(0, 11); ctx.lineTo(0, -2); ctx.stroke();
      ctx.fillStyle = '#4c9153';
      ctx.beginPath(); ctx.arc(0, -9, 10, 0, Math.PI * 2); ctx.fill();
      break;
    case 'shrine':
      ctx.strokeStyle = '#c6452f'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(-11, -12); ctx.quadraticCurveTo(0, -17, 11, -12); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-8, -12); ctx.lineTo(-8, 11); ctx.moveTo(8, -12); ctx.lineTo(8, 11); ctx.stroke();
      ctx.fillStyle = '#ffb84d';
      ctx.beginPath(); ctx.ellipse(0, 0, 5, 7, 0, 0, Math.PI * 2); ctx.fill();
      break;
    case 'ruins':
      ctx.fillStyle = '#d9c39a';
      ctx.fillRect(-11, -12, 8, 23);
      ctx.fillRect(3, -6, 8, 17);
      ctx.fillStyle = '#5f9a8a';
      ctx.beginPath(); ctx.arc(-7, -4, 4, 0, Math.PI * 2); ctx.fill();
      break;
    case 'observatory':
      ctx.fillStyle = '#e6ddcb'; ctx.fillRect(-8, -4, 16, 15);
      ctx.fillStyle = '#4f9a8a';
      ctx.beginPath(); ctx.arc(0, -4, 10, Math.PI, 0); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#c9a24d'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(2, -11); ctx.lineTo(12, -19); ctx.stroke();
      break;
    default:
      ctx.fillStyle = '#c65b4a';
      ctx.beginPath(); ctx.moveTo(-11, -2); ctx.lineTo(0, -13); ctx.lineTo(11, -2); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#f4e3c2'; ctx.fillRect(-8, -2, 16, 13);
      break;
  }
  ctx.restore();
}

export function drawMinimap(ctx, state, terrain, width) {
  const mapW = 252, mapH = 186;
  const x = width - mapW - 22, y = 20;
  drawPanel(ctx, x - 8, y - 8, mapW + 16, mapH + 40);
  ctx.save();
  roundedRect(ctx, x, y, mapW, mapH, 10);
  ctx.clip();
  ctx.drawImage(terrain, x, y, mapW, mapH);
  const project = (wx, wy) => [x + (wx / WORLD_W) * mapW, y + (wy / WORLD_H) * mapH];
  drawRouteOnMap(ctx, state, project);
  for (const landmark of LANDMARKS) {
    const [lx, ly] = project(landmark.x, landmark.y);
    drawLandmarkIcon(ctx, landmark, lx, ly, 0.72);
  }
  const [px, py] = project(state.player.x, state.player.y);
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(px, py, 7, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#2e7d8c';
  ctx.beginPath(); ctx.arc(px, py, 5, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  drawText(ctx, 'LANTERNVALE', x + mapW / 2, y + mapH + 17, 16, GOLD, 'center');
  drawText(ctx, 'M', x + mapW - 4, y + mapH + 17, 14, SOFT, 'right', 600);
}

export function drawFullMap(ctx, state, terrain, width, height) {
  ctx.fillStyle = 'rgba(18,22,38,0.72)';
  ctx.fillRect(0, 0, width, height);
  const mapW = 1020, mapH = 620;
  const x = (width - mapW) / 2, y = (height - mapH) / 2 + 8;
  // Parchment frame.
  drawPanel(ctx, x - 26, y - 58, mapW + 52, mapH + 104, 'rgba(246,232,200,0.97)');
  drawText(ctx, 'The Valley of Lanternvale', width / 2, y - 32, 34, '#5d4028', 'center', 800);
  ctx.save();
  roundedRect(ctx, x, y, mapW, mapH, 12);
  ctx.clip();
  ctx.drawImage(terrain, x, y, mapW, mapH);
  const project = (wx, wy) => [x + (wx / WORLD_W) * mapW, y + (wy / WORLD_H) * mapH];
  // Region names lettered across the land.
  for (const region of REGIONS) {
    const [rx, ry] = project(region.x, region.y);
    ctx.font = 'italic 700 21px Georgia, serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = 'rgba(255,250,235,0.55)';
    ctx.fillText(region.name, rx + 1.5, ry + 1.5);
    ctx.fillStyle = 'rgba(70,52,34,0.88)';
    ctx.fillText(region.name, rx, ry);
  }
  drawRouteOnMap(ctx, state, project);
  for (const landmark of LANDMARKS) {
    const [lx, ly] = project(landmark.x, landmark.y);
    ctx.fillStyle = 'rgba(255,250,235,0.9)';
    ctx.beginPath(); ctx.arc(lx, ly, 19, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(120,90,50,0.7)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(lx, ly, 19, 0, Math.PI * 2); ctx.stroke();
    drawLandmarkIcon(ctx, landmark, lx, ly, 1.05);
    ctx.font = '700 17px "Trebuchet MS", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(255,250,235,0.75)';
    const labelY = ly + 34;
    const labelW = ctx.measureText(landmark.name).width + 16;
    roundedRect(ctx, lx - labelW / 2, labelY - 12, labelW, 24, 8);
    ctx.fill();
    ctx.fillStyle = '#4a3620';
    ctx.fillText(landmark.name, lx, labelY + 1);
  }
  // Sky-lanterns still waiting, as tiny sparks.
  ctx.fillStyle = 'rgba(255,170,60,0.95)';
  for (const lantern of state.skyLanterns) {
    if (lantern.taken) continue;
    const [lx, ly] = project(lantern.x, lantern.y);
    ctx.beginPath(); ctx.arc(lx, ly, 3.4, 0, Math.PI * 2); ctx.fill();
  }
  const [px, py] = project(state.player.x, state.player.y);
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(px, py, 12, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#2e7d8c';
  ctx.beginPath(); ctx.arc(px, py, 8.5, 0, Math.PI * 2); ctx.fill();
  drawText(ctx, 'YOU', px, py - 24, 14, '#20303a', 'center', 800);
  ctx.restore();
  const quest = QUESTS[state.questIndex];
  const footer = state.finished
    ? 'All nine lights are burning. The valley is yours to wander.'
    : `Golden dashes: your route to ${quest.target.name} · orange sparks: hidden sky-lanterns`;
  drawText(ctx, footer, width / 2, y + mapH + 26, 18, '#5d4028', 'center', 700);
  drawText(ctx, 'Press M or Esc to close', width - 60, y - 32, 16, '#8a6a44', 'right', 600);
}

export function drawDialogue(ctx, state, width, height) {
  if (!state.dialogue) return;
  const { speaker, text, footer } = state.dialogue;
  const boxW = 860, boxH = 168;
  const x = (width - boxW) / 2, y = height - boxH - 118;
  drawPanel(ctx, x, y, boxW, boxH, 'rgba(26,30,48,0.94)');
  ctx.fillStyle = '#ffb84d';
  ctx.beginPath(); ctx.ellipse(x + 52, y + 58, 17, 23, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(160,80,30,0.9)'; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.ellipse(x + 52, y + 58, 9, 23, 0, 0, Math.PI * 2); ctx.stroke();
  drawText(ctx, speaker, x + 92, y + 36, 24, GOLD);
  ctx.font = '600 20px "Trebuchet MS", system-ui, sans-serif';
  const lines = wrapText(ctx, text, boxW - 140);
  lines.slice(0, 4).forEach((line, i) => drawText(ctx, line, x + 92, y + 72 + i * 27, 20, CREAM, 'left', 600));
  drawText(ctx, footer || 'Press E or click to continue', x + boxW - 28, y + boxH - 24, 16, SOFT, 'right', 600);
}

export function drawToast(ctx, state, width) {
  if (!state.toast || state.time > state.toast.until) return;
  const fade = clamp((state.toast.until - state.time) / 0.6, 0, 1);
  ctx.save();
  ctx.globalAlpha = fade;
  ctx.font = '700 22px "Trebuchet MS", system-ui, sans-serif';
  const w = ctx.measureText(state.toast.text).width + 64;
  drawPanel(ctx, (width - w) / 2, 138, w, 52, 'rgba(46,90,60,0.92)');
  drawText(ctx, state.toast.text, width / 2, 165, 22, CREAM, 'center');
  ctx.restore();
}

export function drawQuestLog(ctx, state, width, height) {
  ctx.fillStyle = 'rgba(18,22,38,0.72)';
  ctx.fillRect(0, 0, width, height);
  const boxW = 760, boxH = 560;
  const x = (width - boxW) / 2, y = (height - boxH) / 2;
  drawPanel(ctx, x, y, boxW, boxH, 'rgba(26,30,48,0.96)');
  drawText(ctx, 'The Courier\u2019s Round', width / 2, y + 46, 34, GOLD, 'center', 800);
  drawText(ctx, 'Seven deliveries, nine lights, one valley.', width / 2, y + 82, 18, SOFT, 'center', 600);
  QUESTS.forEach((quest, i) => {
    const rowY = y + 128 + i * 56;
    const done = i < state.questIndex || state.finished;
    const current = i === state.questIndex && !state.finished;
    if (current) {
      roundedRect(ctx, x + 34, rowY - 24, boxW - 68, 50, 12);
      ctx.fillStyle = 'rgba(255,217,138,0.16)';
      ctx.fill();
    }
    ctx.fillStyle = done ? '#7ed492' : current ? '#ffd94d' : 'rgba(255,255,255,0.25)';
    ctx.beginPath(); ctx.arc(x + 66, rowY, 13, 0, Math.PI * 2); ctx.fill();
    drawText(ctx, done ? '\u2713' : `${i + 1}`, x + 66, rowY + 1, 16, '#20303a', 'center', 800);
    drawText(ctx, quest.title, x + 96, rowY - 9, 21, done ? SOFT : CREAM);
    drawText(ctx, quest.objective, x + 96, rowY + 15, 16, SOFT, 'left', 600);
    drawText(ctx, `${quest.reward} coins`, x + boxW - 52, rowY, 17, GOLD, 'right');
  });
  drawText(ctx, 'Press Q or Esc to close', width / 2, y + boxH - 30, 16, SOFT, 'center', 600);
}

export function drawHelp(ctx, width, height) {
  ctx.fillStyle = 'rgba(18,22,38,0.72)';
  ctx.fillRect(0, 0, width, height);
  const boxW = 720, boxH = 520;
  const x = (width - boxW) / 2, y = (height - boxH) / 2;
  drawPanel(ctx, x, y, boxW, boxH, 'rgba(26,30,48,0.96)');
  drawText(ctx, 'How to be a lantern courier', width / 2, y + 48, 32, GOLD, 'center', 800);
  const rows = [
    ['WASD / Arrow keys', 'Walk the valley roads and wilds'],
    ['Mouse click', 'Walk to a spot (the courier finds the way)'],
    ['Shift', 'Sprint, while stamina lasts'],
    ['E', 'Talk, board the boat, ride the cart, step ashore'],
    ['M / Tab', 'Open the map of Lanternvale'],
    ['Q', 'Quest log: the seven deliveries'],
    ['H', 'This help'],
    ['Esc', 'Pause or close panels'],
  ];
  rows.forEach(([key, meaning], i) => {
    const rowY = y + 112 + i * 42;
    drawText(ctx, key, x + 64, rowY, 20, GOLD);
    drawText(ctx, meaning, x + 300, rowY, 20, CREAM, 'left', 600);
  });
  drawText(ctx, 'Roads are faster than wilds. Carts love roads; boats love water.', width / 2, y + boxH - 66, 18, SOFT, 'center', 600);
  drawText(ctx, 'Find 24 hidden sky-lanterns for the festival. Press H or Esc to close.', width / 2, y + boxH - 36, 18, SOFT, 'center', 600);
}

export function drawTitle(ctx, state, width, height) {
  const colours = skyGradientColours(state.dayT);
  const gradient = ctx.createLinearGradient(0, 0, 0, height);
  gradient.addColorStop(0, colourCss(colours.top, 0.88));
  gradient.addColorStop(0.62, colourCss(colours.bottom, 0.55));
  gradient.addColorStop(1, 'rgba(20,30,50,0.25)');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);
  // Rising festival lanterns.
  for (let i = 0; i < 22; i++) {
    const lx = ((i * 173 + state.time * (9 + i % 5)) % (width + 80)) - 40;
    const ly = height - ((state.time * (16 + (i % 4) * 5) + i * 97) % (height + 120));
    const glow = ctx.createRadialGradient(lx, ly, 2, lx, ly, 42);
    glow.addColorStop(0, 'rgba(255,206,110,0.75)');
    glow.addColorStop(1, 'rgba(255,206,110,0)');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(lx, ly, 42, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffb84d';
    ctx.beginPath(); ctx.ellipse(lx, ly, 11, 15, 0, 0, Math.PI * 2); ctx.fill();
  }
  ctx.save();
  ctx.shadowColor = 'rgba(20,30,60,0.55)';
  ctx.shadowBlur = 18;
  ctx.shadowOffsetY = 5;
  drawText(ctx, 'LANTERNVALE', width / 2, 168, 104, '#fff6e0', 'center', 900);
  ctx.restore();
  drawText(ctx, 'Courier of the Nine Lights', width / 2, 232, 36, GOLD, 'center', 700);
  drawText(ctx, 'An open-world delivery adventure: sail the lake, ride the plains,', width / 2, 292, 22, CREAM, 'center', 600);
  drawText(ctx, 'climb the snow peak, and wake every lantern in the valley.', width / 2, 322, 22, CREAM, 'center', 600);
  const pulse = 0.75 + Math.sin(state.time * 3.2) * 0.25;
  ctx.save();
  ctx.globalAlpha = pulse;
  drawPanel(ctx, width / 2 - 250, 372, 500, 64, 'rgba(46,90,60,0.92)');
  drawText(ctx, 'Press Enter or click to begin the round', width / 2, 405, 24, CREAM, 'center');
  ctx.restore();
  drawPanel(ctx, width / 2 - 430, height - 148, 860, 104);
  drawText(ctx, 'WASD / click to move · Shift sprint · E talk, ride and sail', width / 2, height - 112, 21, CREAM, 'center', 600);
  drawText(ctx, 'M map of the whole valley · Q quest log · H help', width / 2, height - 78, 21, SOFT, 'center', 600);
}

export function drawCompletion(ctx, state, width, height) {
  ctx.fillStyle = 'rgba(18,22,38,0.66)';
  ctx.fillRect(0, 0, width, height);
  const boxW = 780, boxH = 500;
  const x = (width - boxW) / 2, y = (height - boxH) / 2;
  drawPanel(ctx, x, y, boxW, boxH, 'rgba(26,30,48,0.96)');
  // Nine lanterns in a row, all lit.
  for (let i = 0; i < 9; i++) {
    const lx = width / 2 - 224 + i * 56;
    const ly = y + 78 + Math.sin(state.time * 2 + i) * 5;
    const glow = ctx.createRadialGradient(lx, ly, 3, lx, ly, 44);
    glow.addColorStop(0, 'rgba(255,206,110,0.8)');
    glow.addColorStop(1, 'rgba(255,206,110,0)');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(lx, ly, 44, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffb84d';
    ctx.beginPath(); ctx.ellipse(lx, ly, 15, 20, 0, 0, Math.PI * 2); ctx.fill();
  }
  drawText(ctx, 'The Festival of Nine Lights', width / 2, y + 152, 40, GOLD, 'center', 800);
  drawText(ctx, 'Every lantern in Lanternvale is burning, thanks to you.', width / 2, y + 196, 22, CREAM, 'center', 600);
  const minutes = Math.floor(state.elapsed / 60);
  const seconds = Math.floor(state.elapsed % 60);
  const stats = [
    ['Deliveries completed', `${QUESTS.length} of ${QUESTS.length}`],
    ['Coins earned', `${state.coins}`],
    ['Sky-lanterns found', `${state.lanternsFound} of 24`],
    ['Time on the road', `${minutes} min ${String(seconds).padStart(2, '0')} s`],
    ['Distance travelled', `${(state.distanceTravelled / 4000).toFixed(1)} km`],
  ];
  stats.forEach(([label, value], i) => {
    const rowY = y + 248 + i * 40;
    drawText(ctx, label, x + 150, rowY, 21, SOFT, 'left', 600);
    drawText(ctx, value, x + boxW - 150, rowY, 21, CREAM, 'right');
  });
  drawText(ctx, 'Press Enter to keep wandering the valley', width / 2, y + boxH - 34, 19, GOLD, 'center');
}

export function drawVignette(ctx, width, height) {
  const gradient = ctx.createRadialGradient(
    width / 2, height / 2, height * 0.52,
    width / 2, height / 2, height * 0.98,
  );
  gradient.addColorStop(0, 'rgba(10,16,30,0)');
  gradient.addColorStop(1, 'rgba(10,16,30,0.34)');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);
}
