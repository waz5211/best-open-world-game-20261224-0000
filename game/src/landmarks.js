// The named places of Lanternvale and how each one is drawn. Landmarks are the
// valley's signposts: tall, distinct silhouettes you can navigate by from far
// away, each with a label when you draw near and an icon on the map.

export const LANDMARKS = [
  { id: 'brinehaven', name: 'Brinehaven', x: 650, y: 1960, icon: 'village', blurb: 'Harbour village of the Lantern Coast' },
  { id: 'lighthouse', name: 'Gullspire Lighthouse', x: 315, y: 1495, icon: 'lighthouse', blurb: 'Its lamp has never once gone out' },
  { id: 'windmill', name: 'Goldmere Windmill', x: 1580, y: 965, icon: 'windmill', blurb: 'Grinds the plains wheat to flour' },
  { id: 'oldoak', name: 'The Old Oak', x: 985, y: 575, icon: 'oak', blurb: 'Older than the roads, says the hermit' },
  { id: 'shrine', name: 'Stillwater Shrine', x: 2260, y: 1465, icon: 'shrine', blurb: 'A lantern shrine on the lake island' },
  { id: 'ruins', name: 'Sunken Bells Ruins', x: 2940, y: 2035, icon: 'ruins', blurb: 'Half-buried towers in the Emberdune' },
  { id: 'observatory', name: 'Frostveil Observatory', x: 2955, y: 415, icon: 'observatory', blurb: 'Charts the nine lights of the valley' },
];

// Village buildings: name signs make Brinehaven feel lived in.
export const BUILDINGS = [
  { x: 505, y: 1835, w: 118, h: 92, roof: '#c65b4a', wall: '#f4e3c2', sign: 'Bakery' },
  { x: 655, y: 1815, w: 132, h: 100, roof: '#7a5aa0', wall: '#efe0f2', sign: 'Lantern Inn' },
  { x: 805, y: 1845, w: 112, h: 88, roof: '#4a7a9c', wall: '#dcebf2', sign: 'Smithy' },
  { x: 470, y: 2065, w: 108, h: 84, roof: '#5d9c6a', wall: '#e8f2dc', sign: 'Fishmonger' },
  { x: 830, y: 2075, w: 124, h: 90, roof: '#c98a3d', wall: '#f7ecd4', sign: 'Stable' },
  { x: 655, y: 2115, w: 116, h: 86, roof: '#b04a6a', wall: '#f6e0e6', sign: 'Chandler' },
  { x: 1505, y: 1085, w: 104, h: 80, roof: '#c98a3d', wall: '#f7ecd4', sign: 'Miller\u2019s House' },
  { x: 1875, y: 1405, w: 100, h: 78, roof: '#4a7a9c', wall: '#dcebf2', sign: 'Boatwright' },
];

function softShadow(ctx, x, y, rx, ry) {
  ctx.fillStyle = 'rgba(30,50,40,0.22)';
  ctx.beginPath(); ctx.ellipse(x + 8, y + 6, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
}

export function drawHouse(ctx, house, time, lampGlow) {
  const { x, y, w, h } = house;
  softShadow(ctx, x, y + h / 2, w * 0.62, 20);
  // Walls with timber framing.
  ctx.fillStyle = house.wall;
  ctx.fillRect(x - w / 2, y - h / 2, w, h);
  ctx.strokeStyle = 'rgba(110,76,44,0.7)';
  ctx.lineWidth = 4;
  ctx.strokeRect(x - w / 2, y - h / 2, w, h);
  ctx.beginPath();
  ctx.moveTo(x - w / 2, y); ctx.lineTo(x + w / 2, y);
  ctx.moveTo(x - w / 4, y - h / 2); ctx.lineTo(x - w / 4, y + h / 2);
  ctx.moveTo(x + w / 4, y - h / 2); ctx.lineTo(x + w / 4, y + h / 2);
  ctx.stroke();
  // Roof: a bold gable that reads from across the valley.
  ctx.fillStyle = house.roof;
  ctx.beginPath();
  ctx.moveTo(x - w / 2 - 16, y - h / 2 + 6);
  ctx.lineTo(x, y - h / 2 - 58);
  ctx.lineTo(x + w / 2 + 16, y - h / 2 + 6);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.18)';
  ctx.beginPath();
  ctx.moveTo(x, y - h / 2 - 58);
  ctx.lineTo(x + w / 2 + 16, y - h / 2 + 6);
  ctx.lineTo(x + 10, y - h / 2 + 6);
  ctx.closePath(); ctx.fill();
  // Chimney with a lazy curl of smoke.
  ctx.fillStyle = '#9a8a80';
  ctx.fillRect(x + w / 4, y - h / 2 - 62, 18, 34);
  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  for (let i = 0; i < 3; i++) {
    const drift = ((time * 0.25 + i / 3) % 1);
    ctx.beginPath();
    ctx.arc(x + w / 4 + 9 + drift * 26, y - h / 2 - 70 - drift * 44, 7 + drift * 11, 0, Math.PI * 2);
    ctx.fill();
  }
  // Door and glowing windows.
  ctx.fillStyle = '#7a4a2c';
  ctx.fillRect(x - 15, y + h / 2 - 46, 30, 46);
  ctx.fillStyle = lampGlow > 0.25 ? '#ffd98a' : '#bfe0ea';
  ctx.fillRect(x - w / 2 + 14, y - 12, 24, 24);
  ctx.fillRect(x + w / 2 - 38, y - 12, 24, 24);
  ctx.strokeStyle = 'rgba(110,76,44,0.8)'; ctx.lineWidth = 3;
  ctx.strokeRect(x - w / 2 + 14, y - 12, 24, 24);
  ctx.strokeRect(x + w / 2 - 38, y - 12, 24, 24);
  // Hanging sign.
  ctx.fillStyle = '#5d4028';
  ctx.fillRect(x - 52, y - h / 2 + 16, 104, 26);
  ctx.fillStyle = '#ffe9bd';
  ctx.font = '700 17px "Trebuchet MS", system-ui, sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(house.sign, x, y - h / 2 + 30);
}

export function drawLighthouse(ctx, x, y, time, lampGlow) {
  softShadow(ctx, x, y + 8, 62, 18);
  // Rocky point.
  ctx.fillStyle = '#8d929e';
  ctx.beginPath(); ctx.ellipse(x, y + 12, 84, 34, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#a8aeba';
  ctx.beginPath(); ctx.ellipse(x - 18, y + 2, 52, 24, 0, 0, Math.PI * 2); ctx.fill();
  // Striped tower.
  const towerH = 238;
  for (let i = 0; i < 6; i++) {
    const t0 = i / 6, t1 = (i + 1) / 6;
    const w0 = 46 - t0 * 18, w1 = 46 - t1 * 18;
    ctx.fillStyle = i % 2 ? '#f6f0e2' : '#d94f3d';
    ctx.beginPath();
    ctx.moveTo(x - w0, y - t0 * towerH);
    ctx.lineTo(x + w0, y - t0 * towerH);
    ctx.lineTo(x + w1, y - t1 * towerH);
    ctx.lineTo(x - w1, y - t1 * towerH);
    ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = '#5d4028';
  ctx.fillRect(x - 13, y - 44, 26, 44);
  ctx.fillStyle = '#ffe9a8';
  ctx.fillRect(x - 9, y - 150, 18, 24);
  ctx.fillRect(x - 9, y - 96, 18, 24);
  // Lamp room and rotating beam.
  const lampY = y - towerH - 22;
  if (lampGlow > 0.1) {
    const beamAngle = time * 0.45;
    const grad = ctx.createLinearGradient(x, lampY, x + Math.cos(beamAngle) * 520, lampY + Math.sin(beamAngle) * 120);
    grad.addColorStop(0, `rgba(255,236,160,${0.5 * lampGlow})`);
    grad.addColorStop(1, 'rgba(255,236,160,0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(x, lampY);
    ctx.lineTo(x + Math.cos(beamAngle - 0.09) * 540, lampY + Math.sin(beamAngle - 0.09) * 540);
    ctx.lineTo(x + Math.cos(beamAngle + 0.09) * 540, lampY + Math.sin(beamAngle + 0.09) * 540);
    ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = '#33404f';
  ctx.fillRect(x - 34, y - towerH - 8, 68, 12);
  ctx.fillStyle = '#ffd94d';
  ctx.beginPath(); ctx.arc(x, lampY, 17, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#33404f'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(x, lampY, 20, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#d94f3d';
  ctx.beginPath();
  ctx.moveTo(x - 30, lampY - 16); ctx.lineTo(x, lampY - 52); ctx.lineTo(x + 30, lampY - 16);
  ctx.closePath(); ctx.fill();
}

export function drawWindmill(ctx, x, y, time) {
  softShadow(ctx, x, y + 10, 74, 20);
  // Tapered stone tower with a thatched cap.
  ctx.fillStyle = '#e9dcc0';
  ctx.beginPath();
  ctx.moveTo(x - 52, y); ctx.lineTo(x - 34, y - 190); ctx.lineTo(x + 34, y - 190); ctx.lineTo(x + 52, y);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(140,110,70,0.5)'; ctx.lineWidth = 3;
  for (let i = 1; i < 5; i++) {
    const yy = y - i * 38, ww = 52 - i * 3.6;
    ctx.beginPath(); ctx.moveTo(x - ww, yy); ctx.lineTo(x + ww, yy); ctx.stroke();
  }
  ctx.fillStyle = '#b07a3d';
  ctx.beginPath();
  ctx.moveTo(x - 46, y - 186); ctx.lineTo(x, y - 252); ctx.lineTo(x + 46, y - 186);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#7a4a2c';
  ctx.fillRect(x - 15, y - 50, 30, 50);
  ctx.fillStyle = '#ffe9a8';
  ctx.fillRect(x - 11, y - 140, 22, 26);
  ctx.fillRect(x - 11, y - 96, 22, 26);
  // Four lattice sails, turning slowly in the plains wind.
  const hubY = y - 205;
  ctx.save();
  ctx.translate(x, hubY);
  ctx.rotate(time * 0.35);
  for (let blade = 0; blade < 4; blade++) {
    ctx.save();
    ctx.rotate((blade * Math.PI) / 2);
    ctx.fillStyle = '#8a5f36';
    ctx.fillRect(-4, -168, 8, 168);
    ctx.fillStyle = 'rgba(250,243,222,0.95)';
    ctx.fillRect(6, -164, 40, 128);
    ctx.strokeStyle = 'rgba(138,95,54,0.7)'; ctx.lineWidth = 3;
    ctx.strokeRect(6, -164, 40, 128);
    for (let rung = 1; rung < 5; rung++) {
      ctx.beginPath(); ctx.moveTo(6, -164 + rung * 26); ctx.lineTo(46, -164 + rung * 26); ctx.stroke();
    }
    ctx.restore();
  }
  ctx.fillStyle = '#5d4028';
  ctx.beginPath(); ctx.arc(0, 0, 14, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  // Sacks of flour waiting by the door.
  ctx.fillStyle = '#f2e7ce';
  for (const [sx, sy] of [[-72, -8], [-52, 2], [66, -4]]) {
    ctx.beginPath(); ctx.ellipse(x + sx, y + sy, 17, 13, 0, 0, Math.PI * 2); ctx.fill();
  }
}

export function drawOldOak(ctx, x, y, time) {
  softShadow(ctx, x, y + 16, 120, 30);
  ctx.strokeStyle = '#6a4a2e';
  ctx.lineCap = 'round';
  ctx.lineWidth = 34;
  ctx.beginPath(); ctx.moveTo(x, y + 10); ctx.quadraticCurveTo(x - 8, y - 90, x + 4, y - 150); ctx.stroke();
  ctx.lineWidth = 18;
  for (const [bx, by] of [[-105, -190], [100, -205], [-55, -245], [70, -260], [0, -285]]) {
    ctx.beginPath();
    ctx.moveTo(x + 2, y - 140);
    ctx.quadraticCurveTo(x + bx * 0.5, y - 185, x + bx, y + by + 40);
    ctx.stroke();
  }
  // Layered canopy in three greens, breathing slightly in the wind.
  const sway = Math.sin(time * 0.7) * 4;
  const blobs = [
    [0, -300, 118, '#3f7d46'], [-105, -240, 88, '#4c9153'], [108, -252, 92, '#478a4e'],
    [-55, -330, 80, '#5aa35e'], [62, -338, 84, '#55a05c'], [0, -262, 96, '#67b06a'],
  ];
  for (const [bx, by, r, colour] of blobs) {
    ctx.fillStyle = colour;
    ctx.beginPath(); ctx.arc(x + bx + sway, y + by, r, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = 'rgba(255,240,180,0.85)';
  for (let i = 0; i < 26; i++) {
    const a = i * 2.4, r = 60 + (i % 5) * 26;
    ctx.beginPath();
    ctx.arc(x + Math.cos(a) * r + sway, y - 290 + Math.sin(a) * r * 0.62, 4, 0, Math.PI * 2);
    ctx.fill();
  }
  // A rope swing and a ring of standing stones.
  ctx.strokeStyle = '#8a6a44'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(x + 96, y - 210); ctx.lineTo(x + 96 + sway * 2, y - 96); ctx.stroke();
  ctx.fillStyle = '#a87c4e';
  ctx.fillRect(x + 78 + sway * 2, y - 96, 38, 8);
  ctx.fillStyle = '#9aa0aa';
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2;
    const sx = x + Math.cos(a) * 132, sy = y + 26 + Math.sin(a) * 42;
    ctx.fillRect(sx - 9, sy - 30, 18, 34);
  }
}

export function drawShrine(ctx, x, y, time, lampGlow) {
  softShadow(ctx, x, y + 12, 96, 24);
  // Stone platform and vermilion gate.
  ctx.fillStyle = '#b9b3a4';
  ctx.beginPath(); ctx.ellipse(x, y + 14, 112, 34, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#c6452f';
  ctx.fillRect(x - 74, y - 138, 15, 150);
  ctx.fillRect(x + 59, y - 138, 15, 150);
  ctx.beginPath();
  ctx.moveTo(x - 108, y - 150);
  ctx.quadraticCurveTo(x, y - 176, x + 108, y - 150);
  ctx.lineTo(x + 100, y - 130);
  ctx.quadraticCurveTo(x, y - 152, x - 100, y - 130);
  ctx.closePath(); ctx.fill();
  ctx.fillRect(x - 66, y - 112, 132, 12);
  // The great lantern at its heart.
  const flicker = 0.85 + Math.sin(time * 7) * 0.08 + Math.sin(time * 13.7) * 0.05;
  const glow = ctx.createRadialGradient(x, y - 52, 6, x, y - 52, 130);
  glow.addColorStop(0, `rgba(255,214,120,${0.75 * flicker * (0.4 + lampGlow)})`);
  glow.addColorStop(1, 'rgba(255,214,120,0)');
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.arc(x, y - 52, 130, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#6a4a2e';
  ctx.fillRect(x - 6, y - 118, 12, 30);
  ctx.fillStyle = '#ffb84d';
  ctx.beginPath(); ctx.ellipse(x, y - 52, 30, 38, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(160,80,30,0.75)'; ctx.lineWidth = 3;
  for (const off of [-18, -9, 0, 9, 18]) {
    ctx.beginPath();
    ctx.moveTo(x + off, y - 88);
    ctx.quadraticCurveTo(x + off * 1.5, y - 52, x + off, y - 16);
    ctx.stroke();
  }
  ctx.fillStyle = '#8a5a30';
  ctx.fillRect(x - 20, y - 94, 40, 8);
  ctx.fillRect(x - 20, y - 18, 40, 8);
  // Prayer flags strung to the shore.
  const flagColours = ['#e2543e', '#f2b544', '#4c9a6a', '#4a7ab5', '#f6f0e2'];
  for (const side of [-1, 1]) {
    ctx.strokeStyle = 'rgba(90,70,50,0.7)'; ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x + side * 70, y - 128);
    ctx.quadraticCurveTo(x + side * 140, y - 84, x + side * 196, y - 40);
    ctx.stroke();
    for (let i = 0; i < 7; i++) {
      const t = i / 6;
      const fx = x + side * (78 + t * 112);
      const fy = y - 124 + t * 78 + Math.sin(t * Math.PI) * 12;
      ctx.fillStyle = flagColours[i % flagColours.length];
      ctx.fillRect(fx - 8, fy, 16, 20);
    }
  }
}

export function drawRuins(ctx, x, y, time) {
  softShadow(ctx, x, y + 16, 150, 32);
  const stone = '#d9c39a', shade = '#b89a6e';
  // Two broken bell towers and a fallen arch.
  for (const [tx, th, lean] of [[-96, 196, -0.03], [92, 158, 0.05]]) {
    ctx.save();
    ctx.translate(x + tx, y);
    ctx.rotate(lean);
    ctx.fillStyle = stone;
    ctx.fillRect(-42, -th, 84, th);
    ctx.fillStyle = shade;
    ctx.fillRect(18, -th, 24, th);
    ctx.fillStyle = '#8a6f4a';
    ctx.beginPath();
    ctx.moveTo(-30, -th + 66);
    ctx.quadraticCurveTo(0, -th + 18, 30, -th + 66);
    ctx.lineTo(30, -th + 104); ctx.lineTo(-30, -th + 104);
    ctx.closePath(); ctx.fill();
    // The great bronze bell, green with age.
    ctx.fillStyle = '#5f9a8a';
    ctx.beginPath();
    ctx.moveTo(-22, -th + 96);
    ctx.quadraticCurveTo(-24, -th + 52, 0, -th + 48);
    ctx.quadraticCurveTo(24, -th + 52, 22, -th + 96);
    ctx.lineTo(28, -th + 106); ctx.lineTo(-28, -th + 106);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#47796b';
    ctx.beginPath(); ctx.arc(0, -th + 112, 8, 0, Math.PI * 2); ctx.fill();
    // Cracks and missing blocks.
    ctx.strokeStyle = 'rgba(120,94,58,0.8)'; ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-30, -th + 10); ctx.lineTo(-14, -th + 44); ctx.lineTo(-26, -th + 78);
    ctx.stroke();
    ctx.fillStyle = stone;
    ctx.fillRect(-42, -th - 14, 30, 16);
    ctx.fillRect(6, -th - 22, 26, 24);
    ctx.restore();
  }
  // Fallen columns half-buried in sand.
  ctx.fillStyle = stone;
  for (const [cx, cy, len] of [[-170, 34, 96], [150, 44, 78], [-30, 58, 64]]) {
    ctx.save();
    ctx.translate(x + cx, y + cy);
    ctx.rotate(0.12);
    ctx.fillRect(-len / 2, -15, len, 30);
    ctx.strokeStyle = 'rgba(140,110,70,0.6)'; ctx.lineWidth = 3;
    for (let i = -len / 2 + 16; i < len / 2; i += 18) {
      ctx.beginPath(); ctx.moveTo(i, -15); ctx.lineTo(i, 15); ctx.stroke();
    }
    ctx.restore();
  }
  // Sand drifting against the stones.
  ctx.fillStyle = 'rgba(240,212,150,0.85)';
  ctx.beginPath(); ctx.ellipse(x - 60, y + 22, 130, 26, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(x + 110, y + 30, 96, 20, 0, 0, Math.PI * 2); ctx.fill();
  void time;
}

export function drawObservatory(ctx, x, y, time, lampGlow) {
  softShadow(ctx, x, y + 14, 92, 24);
  // Snowy crag the dome sits on.
  ctx.fillStyle = '#c9d4e2';
  ctx.beginPath();
  ctx.moveTo(x - 150, y + 40); ctx.lineTo(x - 60, y - 46); ctx.lineTo(x + 70, y - 40); ctx.lineTo(x + 155, y + 40);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#eef4fb';
  ctx.beginPath();
  ctx.moveTo(x - 60, y - 46); ctx.lineTo(x + 70, y - 40); ctx.lineTo(x + 30, y + 6); ctx.lineTo(x - 34, y + 2);
  ctx.closePath(); ctx.fill();
  // Round stone tower.
  ctx.fillStyle = '#e6ddcb';
  ctx.fillRect(x - 56, y - 150, 112, 128);
  ctx.fillStyle = '#cfc2a6';
  ctx.fillRect(x + 30, y - 150, 26, 128);
  ctx.fillStyle = '#7a4a2c';
  ctx.fillRect(x - 14, y - 66, 28, 44);
  ctx.fillStyle = lampGlow > 0.25 ? '#ffd98a' : '#bfe0ea';
  ctx.fillRect(x - 42, y - 118, 20, 26);
  ctx.fillRect(x + 22, y - 118, 20, 26);
  // Copper dome, slit open, telescope nosing out.
  ctx.fillStyle = '#4f9a8a';
  ctx.beginPath(); ctx.arc(x, y - 150, 66, Math.PI, 0); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#6ab5a2';
  ctx.beginPath(); ctx.arc(x - 16, y - 168, 44, Math.PI, Math.PI * 1.75); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#2e3a44';
  ctx.beginPath();
  ctx.moveTo(x + 6, y - 216); ctx.lineTo(x + 30, y - 210); ctx.lineTo(x + 26, y - 150); ctx.lineTo(x + 2, y - 150);
  ctx.closePath(); ctx.fill();
  ctx.save();
  ctx.translate(x + 16, y - 196);
  ctx.rotate(-0.62 + Math.sin(time * 0.11) * 0.05);
  ctx.fillStyle = '#c9a24d';
  ctx.fillRect(-9, -96, 18, 104);
  ctx.fillStyle = '#8a6a2e';
  ctx.fillRect(-12, -104, 24, 16);
  ctx.fillStyle = '#bfe6f2';
  ctx.beginPath(); ctx.arc(0, -100, 7, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  // Icicles along the eaves.
  ctx.fillStyle = 'rgba(210,236,250,0.9)';
  for (let i = 0; i < 9; i++) {
    const ix = x - 58 + i * 14;
    ctx.beginPath();
    ctx.moveTo(ix, y - 148); ctx.lineTo(ix + 6, y - 148); ctx.lineTo(ix + 3, y - 128 - (i % 3) * 7);
    ctx.closePath(); ctx.fill();
  }
}

export function drawMarketStall(ctx, x, y, canopyColour, goodsColour) {
  softShadow(ctx, x, y + 8, 58, 16);
  ctx.fillStyle = '#8a5f36';
  ctx.fillRect(x - 52, y - 6, 104, 34);
  ctx.fillStyle = '#a87c4e';
  ctx.fillRect(x - 52, y - 6, 104, 9);
  // Crates of colourful goods.
  for (let i = 0; i < 5; i++) {
    ctx.fillStyle = goodsColour[i % goodsColour.length];
    ctx.beginPath(); ctx.arc(x - 38 + i * 19, y - 14, 10, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = '#6a4a2e';
  ctx.fillRect(x - 56, y - 84, 7, 84);
  ctx.fillRect(x + 49, y - 84, 7, 84);
  // Striped canopy.
  for (let i = 0; i < 6; i++) {
    ctx.fillStyle = i % 2 ? '#f6f0e2' : canopyColour;
    ctx.beginPath();
    ctx.moveTo(x - 66 + i * 22, y - 80);
    ctx.lineTo(x - 55 + i * 22, y - 112);
    ctx.lineTo(x - 33 + i * 22, y - 112);
    ctx.lineTo(x - 44 + i * 22, y - 80);
    ctx.closePath(); ctx.fill();
  }
}

export const LANDMARK_DRAWERS = {
  lighthouse: drawLighthouse,
  windmill: (ctx, x, y, time) => drawWindmill(ctx, x, y, time),
  oak: (ctx, x, y, time) => drawOldOak(ctx, x, y, time),
  shrine: drawShrine,
  ruins: (ctx, x, y, time) => drawRuins(ctx, x, y, time),
  observatory: drawObservatory,
};
