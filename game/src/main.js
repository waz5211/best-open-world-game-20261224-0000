// Lanternvale: Courier of the Nine Lights.
// You are the valley's lantern courier. Seven deliveries carry you from the
// harbour village to the lighthouse, the windmill, the pine forest, the lake
// shrine, the desert ruins and the snow-peak observatory, and home again for
// the Festival of Nine Lights. Walk, ride the horse cart, or sail the boat;
// the whole valley is open from the first step.

import { clamp, dist, drawText, roundedRect } from './util.js';
import {
  WORLD_W, WORLD_H, paintTerrain, isOpenWater, isWaterForWalking,
  roadDistance, biomeAt,
} from './world-map.js';
import { LANDMARKS, BUILDINGS, LANDMARK_DRAWERS, drawHouse, drawMarketStall } from './landmarks.js';
import { scatterProps, drawProp, drawFestivalBunting } from './props.js';
import { drawCourier, drawPerson, drawHorseCart, drawBoat } from './characters.js';
import { QUESTS } from './quests.js';
import { createVillagers, updateVillager, SKY_LANTERNS, nearestVillager } from './villagers.js';
import { createInput } from './input.js';
import { createAudio } from './audio.js';
import {
  lampGlowAt, drawDayTint, createParticles, drawParticles, drawWaterSparkle,
} from './sky.js';
import {
  drawQuestBanner, drawStatusCluster, drawMinimap, drawFullMap, drawDialogue,
  drawToast, drawQuestLog, drawHelp, drawTitle, drawCompletion, drawVignette,
} from './hud.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const VIEW_W = canvas.width;
const VIEW_H = canvas.height;

const terrain = paintTerrain();
const props = scatterProps();
const input = createInput(canvas);
const audio = createAudio();
const particles = createParticles();

const state = {
  time: 0,
  elapsed: 0,
  dayT: 0.37,
  mode: 'title', // title | play | complete
  mapOpen: false,
  questLogOpen: false,
  helpOpen: false,
  paused: false,
  questIndex: 0,
  finished: false,
  coins: 12,
  hearts: 5,
  stamina: 1,
  lanternsFound: 0,
  distanceTravelled: 0,
  dialogue: null,
  toast: null,
  skyLanterns: SKY_LANTERNS,
  villagers: createVillagers(),
  player: {
    x: 650, y: 1995, facing: 1, walkPhase: 0, moving: false,
    ride: 'foot', vx: 0, vy: 0,
  },
  cart: { x: 795, y: 2025, facing: -1, wheelPhase: 0, moving: false },
  boat: { x: 1865, y: 1500, facing: 1, moving: false },
  camera: { x: 650, y: 1920 },
  zoom: 1,
  clickTarget: null,
  frozen: false,
};

const STALLS = [
  { x: 545, y: 1932, canopy: '#e2543e', goods: ['#e2543e', '#f2b544', '#7ed492'] },
  { x: 758, y: 1932, canopy: '#4a7ab5', goods: ['#9a6ad4', '#e28ac2', '#ffd94d'] },
  { x: 545, y: 2002, canopy: '#4c9a6a', goods: ['#f2e3c2', '#c98a3d', '#e2547a'] },
];

function showToast(text, seconds = 3.2) {
  state.toast = { text, until: state.time + seconds };
}

function openDialogue(speaker, text, onClose) {
  state.dialogue = { speaker, text, onClose };
}

function questIntroDialogue(index) {
  const quest = QUESTS[index];
  openDialogue(quest.giver, quest.intro, null);
}

function completeCurrentQuest() {
  const quest = QUESTS[state.questIndex];
  state.coins += quest.reward;
  audio.reward();
  state.questIndex += 1;
  if (state.questIndex >= QUESTS.length) {
    state.finished = true;
    state.mode = 'complete';
    showToast('All nine lights are burning!', 5);
  } else {
    showToast(`Delivery complete · +${quest.reward} coins`, 3.6);
    questIntroDialogue(state.questIndex);
  }
}

function closeDialogue() {
  const dialogue = state.dialogue;
  state.dialogue = null;
  if (dialogue && dialogue.onClose) dialogue.onClose();
}

// --- Staged scenes ----------------------------------------------------------
// Deterministic poses used for the entry screenshots; each one is a real
// moment of gameplay with the full HUD up.
function stageShot(name) {
  state.mode = 'play';
  state.frozen = true;
  if (name === 'cover') {
    state.time = 14.5;
    state.dayT = 0.365;
    state.questIndex = 0;
    state.coins = 42;
    state.lanternsFound = 3;
    state.player.x = 905; state.player.y = 1925; state.player.facing = -1;
    state.camera.x = 430; state.camera.y = 1720;
    state.zoom = 0.62;
    markLanternsTaken(3);
  } else if (name === 'map') {
    state.time = 22;
    state.dayT = 0.42;
    state.questIndex = 3;
    state.coins = 168;
    state.lanternsFound = 9;
    state.player.x = 1845; state.player.y = 1500; state.player.facing = 1;
    state.camera.x = 1845; state.camera.y = 1500;
    state.mapOpen = true;
    markLanternsTaken(9);
  } else if (name === 'vehicle') {
    state.time = 31;
    state.dayT = 0.44;
    state.questIndex = 3;
    state.coins = 168;
    state.lanternsFound = 9;
    state.boat.x = 2065; state.boat.y = 1515; state.boat.facing = 1; state.boat.moving = true;
    state.player.ride = 'boat';
    state.player.x = state.boat.x; state.player.y = state.boat.y;
    state.player.facing = 1; state.player.moving = true;
    state.camera.x = 2135; state.camera.y = 1495;
    markLanternsTaken(9);
  } else if (name === 'village') {
    state.time = 9.5;
    state.dayT = 0.755;
    state.questIndex = 0;
    state.coins = 12;
    state.lanternsFound = 1;
    state.player.x = 655; state.player.y = 1862; state.player.facing = -1;
    state.camera.x = 652; state.camera.y = 1875;
    openDialogue(QUESTS[0].giver, QUESTS[0].intro, null);
    markLanternsTaken(1);
  }
}

function markLanternsTaken(count) {
  state.skyLanterns.forEach((lantern, i) => { lantern.taken = i < count; });
}

const shotName = new URLSearchParams(window.location.search).get('shot');
if (shotName) stageShot(shotName);

// --- Movement ---------------------------------------------------------------

function canStandAt(x, y, ride) {
  if (x < 40 || y < 40 || x > WORLD_W - 40 || y > WORLD_H - 40) return false;
  if (ride === 'boat') return isOpenWater(x, y);
  if (isWaterForWalking(x, y)) return false;
  for (const house of BUILDINGS) {
    if (Math.abs(x - house.x) < house.w / 2 + 8 && Math.abs(y - house.y) < house.h / 2 + 26 && y > house.y - 30) {
      return false;
    }
  }
  return true;
}

function tryMove(entity, dx, dy, ride) {
  const startX = entity.x, startY = entity.y;
  if (canStandAt(entity.x + dx, entity.y, ride)) entity.x += dx;
  if (canStandAt(entity.x, entity.y + dy, ride)) entity.y += dy;
  return Math.hypot(entity.x - startX, entity.y - startY);
}

function speedFor(ride, sprinting, x, y) {
  const onRoad = roadDistance(x, y) < 30;
  const biome = biomeAt(x, y);
  if (ride === 'boat') return 345;
  if (ride === 'cart') return onRoad ? 475 : 360;
  let speed = sprinting ? 348 : 238;
  if (onRoad) speed *= 1.14;
  if (biome === 'snow' || biome === 'desert') speed *= 0.82;
  if (biome === 'forest') speed *= 0.92;
  return speed;
}

function findShoreSpot(x, y) {
  for (let radius = 46; radius <= 190; radius += 24) {
    for (let i = 0; i < 16; i++) {
      const angle = (i / 16) * Math.PI * 2;
      const sx = x + Math.cos(angle) * radius;
      const sy = y + Math.sin(angle) * radius;
      if (!isWaterForWalking(sx, sy) && canStandAt(sx, sy, 'foot')) return { x: sx, y: sy };
    }
  }
  return null;
}

function interact() {
  const player = state.player;
  if (state.dialogue) { closeDialogue(); return; }
  if (player.ride === 'cart') {
    player.ride = 'foot';
    player.x = state.cart.x + 40;
    player.y = state.cart.y + 34;
    showToast('You hop down from the cart.');
    return;
  }
  if (player.ride === 'boat') {
    const shore = findShoreSpot(player.x, player.y);
    if (!shore) {
      showToast('No shore in reach. Sail closer to land or a dock.');
      return;
    }
    player.ride = 'foot';
    player.x = shore.x;
    player.y = shore.y;
    audio.splash();
    showToast('You step ashore.');
    return;
  }
  if (dist(player.x, player.y, state.cart.x, state.cart.y) < 120) {
    player.ride = 'cart';
    showToast('Riding the cart. Roads are fastest. E to hop down.');
    return;
  }
  if (dist(player.x, player.y, state.boat.x, state.boat.y) < 150) {
    player.ride = 'boat';
    player.x = state.boat.x;
    player.y = state.boat.y;
    audio.splash();
    showToast('Aboard the boat. E near shore to step off.');
    return;
  }
  const villager = nearestVillager(state.villagers, player.x, player.y, 110);
  if (villager) {
    openDialogue(villager.name, villager.lines[villager.lineIndex], null);
  }
}

function updatePlayer(dt) {
  const player = state.player;
  const vector = input.moveVector();
  let moveX = vector.x, moveY = vector.y;
  if (moveX || moveY) state.clickTarget = null;
  if (!moveX && !moveY && state.clickTarget) {
    const dx = state.clickTarget.x - player.x;
    const dy = state.clickTarget.y - player.y;
    const distance = Math.hypot(dx, dy);
    if (distance < 16) state.clickTarget = null;
    else { moveX = dx / distance; moveY = dy / distance; }
  }
  const wantsSprint = input.sprinting() && player.ride === 'foot';
  const sprinting = wantsSprint && state.stamina > 0.02 && (moveX || moveY);
  if (sprinting) state.stamina = clamp(state.stamina - dt * 0.32, 0, 1);
  else state.stamina = clamp(state.stamina + dt * 0.22, 0, 1);

  const speed = speedFor(player.ride, sprinting, player.x, player.y);
  player.moving = Boolean(moveX || moveY);
  player.vx = moveX * speed;
  player.vy = moveY * speed;
  if (player.moving) {
    const travelled = tryMove(player, moveX * speed * dt, moveY * speed * dt, player.ride);
    state.distanceTravelled += travelled;
    if (travelled < speed * dt * 0.25) state.clickTarget = null;
    if (moveX < -0.1) player.facing = -1;
    if (moveX > 0.1) player.facing = 1;
    player.walkPhase += dt * (sprinting ? 13 : 9.5);
  }
  if (player.ride === 'cart') {
    state.cart.x = player.x;
    state.cart.y = player.y;
    state.cart.facing = player.facing;
    state.cart.moving = player.moving;
    if (player.moving) state.cart.wheelPhase += (speed * dt) / 21 * player.facing;
  }
  if (player.ride === 'boat') {
    state.boat.x = player.x;
    state.boat.y = player.y;
    state.boat.facing = player.facing;
    state.boat.moving = player.moving;
  }
}

function checkPickupsAndQuests() {
  const player = state.player;
  for (const lantern of state.skyLanterns) {
    if (!lantern.taken && dist(player.x, player.y, lantern.x, lantern.y) < 52) {
      lantern.taken = true;
      state.lanternsFound += 1;
      state.coins += 5;
      audio.pickup();
      showToast(`Sky-lantern found · ${state.lanternsFound} of 24 · +5 coins`);
    }
  }
  if (state.finished || state.dialogue) return;
  const quest = QUESTS[state.questIndex];
  if (quest && dist(player.x, player.y, quest.target.x, quest.target.y) < 105) {
    state.clickTarget = null;
    openDialogue(quest.target.name, quest.arrive, completeCurrentQuest);
  }
}

function handleKeys() {
  if (input.consume('KeyM') || input.consume('Tab')) {
    state.mapOpen = !state.mapOpen;
    state.questLogOpen = false;
    state.helpOpen = false;
  }
  if (input.consume('KeyQ')) {
    state.questLogOpen = !state.questLogOpen;
    state.mapOpen = false;
    state.helpOpen = false;
  }
  if (input.consume('KeyH')) {
    state.helpOpen = !state.helpOpen;
    state.mapOpen = false;
    state.questLogOpen = false;
  }
  if (input.consume('Escape')) {
    if (state.mapOpen || state.questLogOpen || state.helpOpen) {
      state.mapOpen = state.questLogOpen = state.helpOpen = false;
    } else if (state.mode === 'play') {
      state.paused = !state.paused;
    }
  }
  if (state.mode === 'title' && (input.consume('Enter') || input.consume('Space') || input.consume('Pointer'))) {
    state.mode = 'play';
    audio.unlock();
    questIntroDialogue(0);
    return;
  }
  if (state.mode === 'complete' && (input.consume('Enter') || input.consume('Pointer'))) {
    state.mode = 'play';
    return;
  }
  if (input.consume('KeyE') || input.consume('Space')) {
    audio.unlock();
    if (state.mode === 'play' && !state.mapOpen && !state.questLogOpen && !state.helpOpen) interact();
  }
  if (input.consume('Pointer')) {
    audio.unlock();
    if (state.dialogue) { closeDialogue(); return; }
    if (state.mode === 'play' && input.clickTarget && !state.mapOpen) {
      state.clickTarget = {
        x: state.camera.x + (input.clickTarget.screenX - VIEW_W / 2) / state.zoom,
        y: state.camera.y + (input.clickTarget.screenY - VIEW_H / 2) / state.zoom,
      };
    }
  }
}

function update(dt) {
  state.time += dt;
  handleKeys();
  if (state.mode !== 'play' || state.paused || state.mapOpen || state.questLogOpen || state.helpOpen) return;
  state.elapsed += dt;
  state.dayT = (state.dayT + dt / 540) % 1; // a full day every nine minutes
  if (!state.dialogue) {
    updatePlayer(dt);
    checkPickupsAndQuests();
  } else {
    state.player.moving = false;
  }
  for (const villager of state.villagers) updateVillager(villager, dt, state.time);
  // Camera glides after the courier, leaning into the direction of travel.
  const lookX = state.player.x + state.player.vx * 0.42;
  const lookY = state.player.y + state.player.vy * 0.42;
  state.camera.x += (lookX - state.camera.x) * Math.min(1, dt * 3.4);
  state.camera.y += (lookY - state.camera.y) * Math.min(1, dt * 3.4);
  state.camera.x = clamp(state.camera.x, 330, WORLD_W - 330);
  state.camera.y = clamp(state.camera.y, 290, WORLD_H - 290);
  audio.update(dt);
}

// --- Rendering --------------------------------------------------------------

function drawBeacon(view) {
  if (state.finished) return;
  const quest = QUESTS[state.questIndex];
  if (!quest) return;
  const { x, y } = quest.target;
  if (x < view.x - 160 || x > view.x + view.w + 160 || y < view.y - 560 || y > view.y + view.h + 160) return;
  const pulse = 0.75 + Math.sin(state.time * 3.4) * 0.25;
  const gradient = ctx.createLinearGradient(x, y - 520, x, y);
  gradient.addColorStop(0, 'rgba(255,217,138,0)');
  gradient.addColorStop(1, `rgba(255,217,138,${0.42 * pulse})`);
  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.moveTo(x - 13, y);
  ctx.lineTo(x - 30, y - 520);
  ctx.lineTo(x + 30, y - 520);
  ctx.lineTo(x + 13, y);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = `rgba(255,217,138,${0.85 * pulse})`;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.ellipse(x, y + 6, 54 + Math.sin(state.time * 3.4) * 8, 19, 0, 0, Math.PI * 2);
  ctx.stroke();
  // Floating marker lantern above the goal.
  const bobY = y - 118 + Math.sin(state.time * 2.2) * 9;
  ctx.fillStyle = '#ffb84d';
  ctx.beginPath(); ctx.ellipse(x, bobY, 17, 23, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(160,80,30,0.9)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.ellipse(x, bobY, 9, 23, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#6a4a2e';
  ctx.fillRect(x - 13, bobY - 30, 26, 8);
  ctx.fillRect(x - 13, bobY + 21, 26, 8);
}

function drawSkyLanternPickup(lantern) {
  const bob = Math.sin(state.time * 1.8 + lantern.id * 1.7) * 7;
  const glow = ctx.createRadialGradient(lantern.x, lantern.y - 44 + bob, 3, lantern.x, lantern.y - 44 + bob, 62);
  glow.addColorStop(0, 'rgba(255,206,110,0.65)');
  glow.addColorStop(1, 'rgba(255,206,110,0)');
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.arc(lantern.x, lantern.y - 44 + bob, 62, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(90,70,50,0.8)';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(lantern.x, lantern.y); ctx.lineTo(lantern.x, lantern.y - 22 + bob); ctx.stroke();
  ctx.fillStyle = '#ffb84d';
  ctx.beginPath(); ctx.ellipse(lantern.x, lantern.y - 44 + bob, 15, 20, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(160,80,30,0.9)';
  ctx.beginPath(); ctx.ellipse(lantern.x, lantern.y - 44 + bob, 8, 20, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#6a4a2e';
  ctx.fillRect(lantern.x - 11, lantern.y - 68 + bob, 22, 7);
  ctx.fillRect(lantern.x - 11, lantern.y - 27 + bob, 22, 7);
}

function drawSpeechBubble(villager) {
  const text = villager.lines[villager.lineIndex];
  ctx.font = '600 17px "Trebuchet MS", system-ui, sans-serif';
  const w = ctx.measureText(text).width + 30;
  const x = villager.x - w / 2;
  const y = villager.y - 152;
  ctx.fillStyle = 'rgba(255,250,238,0.95)';
  roundedRect(ctx, x, y, w, 38, 12);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(villager.x - 9, y + 37);
  ctx.lineTo(villager.x + 9, y + 37);
  ctx.lineTo(villager.x, y + 52);
  ctx.closePath(); ctx.fill();
  drawText(ctx, text, villager.x, y + 20, 17, '#4a3620', 'center', 600);
  drawText(ctx, villager.name, villager.x, villager.y + 24, 15, 'rgba(255,250,238,0.95)', 'center', 800);
}

function drawLandmarkLabel(landmark) {
  const offsets = { lighthouse: -330, windmill: -392, oak: -452, shrine: -212, ruins: -252, observatory: -268, village: -150 };
  const y = landmark.y + (offsets[landmark.icon] || -160);
  ctx.font = '800 21px "Trebuchet MS", system-ui, sans-serif';
  const w = ctx.measureText(landmark.name).width + 36;
  ctx.fillStyle = 'rgba(24,28,44,0.78)';
  roundedRect(ctx, landmark.x - w / 2, y - 19, w, 38, 12);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,214,140,0.65)';
  ctx.lineWidth = 2;
  ctx.stroke();
  drawText(ctx, landmark.name, landmark.x, y + 1, 21, '#fff3da', 'center', 800);
}

function drawInteractPrompt() {
  const player = state.player;
  if (state.dialogue || state.mode !== 'play' || state.frozen) return;
  let prompt = null;
  let px = player.x, py = player.y - 128;
  if (player.ride === 'cart') prompt = 'E · Hop down from the cart';
  else if (player.ride === 'boat') prompt = 'E · Step ashore (near land)';
  else if (dist(player.x, player.y, state.cart.x, state.cart.y) < 120) {
    prompt = 'E · Ride the horse cart';
    px = state.cart.x; py = state.cart.y - 138;
  } else if (dist(player.x, player.y, state.boat.x, state.boat.y) < 150) {
    prompt = 'E · Board the boat';
    px = state.boat.x; py = state.boat.y - 218;
  } else {
    const villager = nearestVillager(state.villagers, player.x, player.y, 110);
    if (villager) { prompt = `E · Talk to ${villager.name}`; px = villager.x; py = villager.y - 128; }
  }
  if (!prompt) return;
  ctx.font = '700 19px "Trebuchet MS", system-ui, sans-serif';
  const w = ctx.measureText(prompt).width + 36;
  ctx.fillStyle = 'rgba(24,28,44,0.88)';
  roundedRect(ctx, px - w / 2, py - 20, w, 40, 12);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,214,140,0.8)';
  ctx.lineWidth = 2;
  ctx.stroke();
  drawText(ctx, prompt, px, py + 1, 19, '#fff3da', 'center');
}

function render() {
  const lampGlow = lampGlowAt(state.dayT);
  const view = {
    x: state.camera.x - VIEW_W / (2 * state.zoom),
    y: state.camera.y - VIEW_H / (2 * state.zoom),
    w: VIEW_W / state.zoom, h: VIEW_H / state.zoom,
  };
  ctx.fillStyle = '#2e6e9e';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.save();
  ctx.scale(state.zoom, state.zoom);
  ctx.translate(-view.x, -view.y);
  // Painted terrain (stored at half scale).
  ctx.imageSmoothingEnabled = true;
  ctx.drawImage(
    terrain,
    Math.max(0, view.x) / 2, Math.max(0, view.y) / 2,
    Math.min(view.w, WORLD_W - Math.max(0, view.x)) / 2,
    Math.min(view.h, WORLD_H - Math.max(0, view.y)) / 2,
    Math.max(0, view.x), Math.max(0, view.y),
    Math.min(view.w, WORLD_W - Math.max(0, view.x)),
    Math.min(view.h, WORLD_H - Math.max(0, view.y)),
  );
  drawWaterSparkle(ctx, view, state.time);
  if (view.x < 900 && view.y + view.h > 1750) drawFestivalBunting(ctx, state.time);

  // Everything with a foot on the ground, painted back to front.
  const drawables = [];
  for (const prop of props) {
    if (prop.x < view.x - 140 || prop.x > view.x + view.w + 140
      || prop.y < view.y - 200 || prop.y > view.y + view.h + 140) continue;
    drawables.push({ y: prop.y, draw: () => drawProp(ctx, prop, state.time, lampGlow) });
  }
  for (const house of BUILDINGS) {
    drawables.push({ y: house.y + house.h / 2, draw: () => drawHouse(ctx, house, state.time, lampGlow) });
  }
  for (const stall of STALLS) {
    drawables.push({ y: stall.y + 28, draw: () => drawMarketStall(ctx, stall.x, stall.y, stall.canopy, stall.goods) });
  }
  for (const landmark of LANDMARKS) {
    const drawer = LANDMARK_DRAWERS[landmark.icon];
    if (drawer) {
      drawables.push({
        y: landmark.y + 10,
        draw: () => drawer(ctx, landmark.x, landmark.y, state.time, lampGlow),
      });
    }
  }
  for (const lantern of state.skyLanterns) {
    if (!lantern.taken) drawables.push({ y: lantern.y, draw: () => drawSkyLanternPickup(lantern) });
  }
  state.villagers.forEach((villager, i) => {
    drawables.push({
      y: villager.y,
      draw: () => {
        drawPerson(ctx, villager, state.time);
        const nearPlayer = dist(villager.x, villager.y, state.player.x, state.player.y) < 460;
        const speaking = ((state.time * 0.13 + i * 0.37) % 1) < 0.34;
        if (nearPlayer && speaking) drawSpeechBubble(villager);
      },
    });
  });
  if (state.player.ride !== 'cart') {
    drawables.push({ y: state.cart.y, draw: () => drawHorseCart(ctx, state.cart, state.time, false) });
  }
  if (state.player.ride !== 'boat') {
    drawables.push({ y: state.boat.y + 20, draw: () => drawBoat(ctx, state.boat, state.time, false) });
  }
  drawables.push({
    y: state.player.y + (state.player.ride === 'foot' ? 0 : 24),
    draw: () => {
      if (state.player.ride === 'cart') drawHorseCart(ctx, state.cart, state.time, true);
      else if (state.player.ride === 'boat') drawBoat(ctx, state.boat, state.time, true);
      else drawCourier(ctx, state.player, state.time, lampGlow);
    },
  });
  drawables.sort((a, b) => a.y - b.y);
  for (const drawable of drawables) drawable.draw();

  drawBeacon(view);
  for (const landmark of LANDMARKS) {
    if (landmark.icon !== 'village'
      && dist(state.player.x, state.player.y, landmark.x, landmark.y) < 640) {
      drawLandmarkLabel(landmark);
    }
  }
  // Click-to-walk marker.
  if (state.clickTarget) {
    ctx.strokeStyle = 'rgba(255,217,138,0.9)';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.ellipse(state.clickTarget.x, state.clickTarget.y, 20 + Math.sin(state.time * 6) * 4, 9, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  drawInteractPrompt();
  ctx.restore();

  drawDayTint(ctx, VIEW_W, VIEW_H, state.dayT);
  drawParticles(ctx, particles, VIEW_W, VIEW_H, state.time, lampGlow);
  drawVignette(ctx, VIEW_W, VIEW_H);

  if (state.mode === 'title') {
    drawTitle(ctx, state, VIEW_W, VIEW_H);
    return;
  }
  drawQuestBanner(ctx, state);
  drawMinimap(ctx, state, terrain, VIEW_W);
  drawStatusCluster(ctx, state, VIEW_W, VIEW_H);
  drawToast(ctx, state, VIEW_W);
  drawDialogue(ctx, state, VIEW_W, VIEW_H);
  if (state.paused) {
    ctx.fillStyle = 'rgba(18,22,38,0.6)';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    drawText(ctx, 'Paused', VIEW_W / 2, VIEW_H / 2 - 24, 54, '#fff3da', 'center', 900);
    drawText(ctx, 'Press Esc to keep travelling', VIEW_W / 2, VIEW_H / 2 + 28, 22, '#cfd8e8', 'center', 600);
  }
  if (state.mapOpen) drawFullMap(ctx, state, terrain, VIEW_W, VIEW_H);
  if (state.questLogOpen) drawQuestLog(ctx, state, VIEW_W, VIEW_H);
  if (state.helpOpen) drawHelp(ctx, VIEW_W, VIEW_H);
  if (state.mode === 'complete') drawCompletion(ctx, state, VIEW_W, VIEW_H);
}

let lastTimestamp = performance.now();
function frame(timestamp) {
  const dt = Math.min(0.05, (timestamp - lastTimestamp) / 1000);
  lastTimestamp = timestamp;
  if (!state.frozen) update(dt);
  render();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
