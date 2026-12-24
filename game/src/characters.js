// People and vehicles, drawn as chunky storybook figures: the lantern courier
// you play, the villagers who wander Brinehaven, your horse cart for the roads
// and the little sailboat for the lake and coast.

function shadow(ctx, x, y, rx) {
  ctx.fillStyle = 'rgba(30,50,40,0.25)';
  ctx.beginPath(); ctx.ellipse(x, y + 3, rx, rx * 0.32, 0, 0, Math.PI * 2); ctx.fill();
}

// A walking figure. facing is -1 (left) or 1 (right); walkPhase advances with
// distance travelled so legs and arms swing in step with the ground.
export function drawPerson(ctx, person, time) {
  const { x, y, facing, walkPhase, moving } = person;
  const bob = moving ? Math.abs(Math.sin(walkPhase)) * 4 : Math.sin(time * 2 + x) * 1.2;
  const legSwing = moving ? Math.sin(walkPhase) * 13 : 0;
  const armSwing = moving ? Math.sin(walkPhase) * 10 : Math.sin(time * 2 + x) * 2;
  shadow(ctx, x, y, 20);
  ctx.save();
  ctx.translate(x, y - bob);
  ctx.scale(facing, 1);
  // Legs and boots.
  ctx.strokeStyle = person.trousers;
  ctx.lineCap = 'round';
  ctx.lineWidth = 10;
  ctx.beginPath(); ctx.moveTo(0, -26); ctx.lineTo(legSwing, -2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, -26); ctx.lineTo(-legSwing, -2); ctx.stroke();
  ctx.fillStyle = '#5d4028';
  ctx.fillRect(legSwing - 4, -7, 15, 7);
  ctx.fillRect(-legSwing - 4, -7, 15, 7);
  // Coat with a belt and a swinging hem.
  ctx.fillStyle = person.coat;
  ctx.beginPath();
  ctx.moveTo(-15, -64);
  ctx.quadraticCurveTo(0, -72, 15, -64);
  ctx.lineTo(17 + armSwing * 0.25, -22);
  ctx.quadraticCurveTo(0, -15, -17 - armSwing * 0.25, -22);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.16)';
  ctx.fillRect(-15, -36, 31, 7);
  ctx.fillStyle = '#ffd94d';
  ctx.fillRect(-4, -36, 9, 7);
  // Arms.
  ctx.strokeStyle = person.coat;
  ctx.lineWidth = 9;
  ctx.beginPath(); ctx.moveTo(11, -58); ctx.lineTo(17 + armSwing, -30); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-11, -58); ctx.lineTo(-17 - armSwing, -30); ctx.stroke();
  ctx.fillStyle = person.skin;
  ctx.beginPath(); ctx.arc(17 + armSwing, -28, 5.5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(-17 - armSwing, -28, 5.5, 0, Math.PI * 2); ctx.fill();
  // Head, hair or hat, and a friendly face.
  ctx.fillStyle = person.skin;
  ctx.beginPath(); ctx.arc(1, -80, 15, 0, Math.PI * 2); ctx.fill();
  if (person.hat === 'cap') {
    ctx.fillStyle = person.hatColour;
    ctx.beginPath(); ctx.arc(0, -86, 16, Math.PI, 0); ctx.closePath(); ctx.fill();
    ctx.fillRect(4, -90, 22, 6);
  } else if (person.hat === 'wide') {
    ctx.fillStyle = person.hatColour;
    ctx.beginPath(); ctx.ellipse(0, -90, 26, 8, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(0, -90, 14, Math.PI, 0); ctx.closePath(); ctx.fill();
  } else {
    ctx.fillStyle = person.hair;
    ctx.beginPath(); ctx.arc(-2, -86, 15, Math.PI * 0.95, Math.PI * 2.05); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.arc(-13, -72, 7, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = '#33302c';
  ctx.beginPath(); ctx.arc(8, -80, 2.4, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#33302c';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(7, -73, 5, 0.15, Math.PI * 0.62); ctx.stroke();
  ctx.fillStyle = 'rgba(240,130,110,0.55)';
  ctx.beginPath(); ctx.arc(12, -74, 4, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

// The courier carries a parcel satchel and a lit lantern on a pole: the light
// that gives the valley its name, and a beacon other travellers steer by.
export function drawCourier(ctx, player, time, lampGlow) {
  drawPerson(ctx, {
    x: player.x, y: player.y, facing: player.facing,
    walkPhase: player.walkPhase, moving: player.moving,
    coat: '#2e7d8c', trousers: '#5d4a7a', skin: '#f2c49b',
    hat: 'cap', hatColour: '#e2543e', hair: '#4a3220',
  }, time);
  const bob = player.moving ? Math.abs(Math.sin(player.walkPhase)) * 4 : 0;
  ctx.save();
  ctx.translate(player.x, player.y - bob);
  ctx.scale(player.facing, 1);
  // Satchel with a parcel peeking out.
  ctx.fillStyle = '#a87c4e';
  ctx.fillRect(-26, -46, 22, 24);
  ctx.fillStyle = '#f2e3c2';
  ctx.fillRect(-23, -56, 16, 13);
  ctx.strokeStyle = '#c6452f'; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.moveTo(-15, -56); ctx.lineTo(-15, -43); ctx.stroke();
  // Scarf fluttering behind.
  const flutter = Math.sin(time * 6) * 4 - (player.moving ? 7 : 0);
  ctx.fillStyle = '#f2b544';
  ctx.beginPath();
  ctx.moveTo(-6, -66);
  ctx.quadraticCurveTo(-26, -62 + flutter, -34, -46 + flutter);
  ctx.quadraticCurveTo(-20, -46, -8, -54);
  ctx.closePath(); ctx.fill();
  ctx.restore();
  // Lantern glow, strongest at dusk.
  const lx = player.x + player.facing * 24;
  const ly = player.y - 34 - bob;
  if (lampGlow > 0.04) {
    const glow = ctx.createRadialGradient(lx, ly, 4, lx, ly, 120);
    glow.addColorStop(0, `rgba(255,214,120,${0.5 * lampGlow})`);
    glow.addColorStop(1, 'rgba(255,214,120,0)');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(lx, ly, 120, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = '#ffb84d';
  ctx.beginPath(); ctx.ellipse(lx, ly, 9, 12, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(160,80,30,0.85)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.ellipse(lx, ly, 5, 12, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#6a4a2e';
  ctx.fillRect(lx - 7, ly - 16, 14, 5);
  ctx.fillRect(lx - 7, ly + 11, 14, 5);
}

export function drawHorseCart(ctx, cart, time, rider) {
  const { x, y, facing, wheelPhase, moving } = cart;
  shadow(ctx, x, y + 6, 74);
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(facing, 1);
  const bounce = moving ? Math.sin(wheelPhase * 2) * 2 : 0;
  // Horse: chestnut body, dark mane, trotting legs.
  const hx = 62, hy = -44 + bounce * 0.5;
  ctx.strokeStyle = '#8a5a38';
  ctx.lineCap = 'round';
  ctx.lineWidth = 11;
  const trot = moving ? Math.sin(wheelPhase * 1.6) * 16 : 0;
  for (const [lx, phase] of [[hx - 26, trot], [hx - 14, -trot], [hx + 26, -trot], [hx + 38, trot]]) {
    ctx.beginPath();
    ctx.moveTo(lx, hy + 14);
    ctx.lineTo(lx + phase, -2);
    ctx.stroke();
  }
  ctx.fillStyle = '#a06a42';
  ctx.beginPath(); ctx.ellipse(hx, hy, 48, 27, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(hx + 34, hy - 16);
  ctx.quadraticCurveTo(hx + 62, hy - 44, hx + 78, hy - 40);
  ctx.lineTo(hx + 92, hy - 22);
  ctx.quadraticCurveTo(hx + 70, hy - 8, hx + 46, hy + 4);
  ctx.closePath(); ctx.fill();
  // Mane, tail, ear and eye.
  ctx.fillStyle = '#4a3220';
  ctx.beginPath();
  ctx.moveTo(hx + 30, hy - 20);
  ctx.quadraticCurveTo(hx + 58, hy - 52, hx + 76, hy - 46);
  ctx.quadraticCurveTo(hx + 52, hy - 30, hx + 38, hy - 4);
  ctx.closePath(); ctx.fill();
  const tailSway = Math.sin(time * 2.4) * 6;
  ctx.strokeStyle = '#4a3220';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(hx - 46, hy - 12);
  ctx.quadraticCurveTo(hx - 62, hy + 14, hx - 56 + tailSway, hy + 40);
  ctx.stroke();
  ctx.fillStyle = '#a06a42';
  ctx.beginPath();
  ctx.moveTo(hx + 68, hy - 46); ctx.lineTo(hx + 74, hy - 62); ctx.lineTo(hx + 80, hy - 44);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#26221e';
  ctx.beginPath(); ctx.arc(hx + 76, hy - 34, 3.4, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(hx + 90, hy - 20, 3, 0, Math.PI * 2); ctx.fill();
  // Saddle blanket and harness shafts to the cart.
  ctx.fillStyle = '#c6452f';
  ctx.fillRect(hx - 20, hy - 30, 42, 20);
  ctx.fillStyle = '#f2b544';
  ctx.fillRect(hx - 20, hy - 14, 42, 5);
  ctx.strokeStyle = '#7a5230';
  ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(hx - 30, hy + 6); ctx.lineTo(-6, -34 + bounce); ctx.stroke();
  // Cart bed loaded with parcels and a spare lantern.
  ctx.fillStyle = '#8a5f36';
  ctx.fillRect(-86, -52 + bounce, 96, 38);
  ctx.fillStyle = '#a87c4e';
  ctx.fillRect(-86, -52 + bounce, 96, 10);
  ctx.strokeStyle = 'rgba(90,60,34,0.7)'; ctx.lineWidth = 3;
  for (let i = 1; i < 5; i++) {
    ctx.beginPath(); ctx.moveTo(-86 + i * 19, -52 + bounce); ctx.lineTo(-86 + i * 19, -14 + bounce); ctx.stroke();
  }
  ctx.fillStyle = '#f2e3c2';
  ctx.fillRect(-78, -76 + bounce, 34, 26);
  ctx.fillRect(-40, -70 + bounce, 28, 20);
  ctx.strokeStyle = '#c6452f'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(-61, -76 + bounce); ctx.lineTo(-61, -50 + bounce); ctx.stroke();
  ctx.fillStyle = '#ffb84d';
  ctx.beginPath(); ctx.ellipse(-16, -66 + bounce, 10, 13, 0, 0, Math.PI * 2); ctx.fill();
  // Big spoked wheels.
  for (const wx of [-64, -6]) {
    ctx.save();
    ctx.translate(wx, -16);
    ctx.rotate(wheelPhase);
    ctx.strokeStyle = '#6a4a2e';
    ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(0, 0, 21, 0, Math.PI * 2); ctx.stroke();
    ctx.lineWidth = 4;
    for (let spoke = 0; spoke < 6; spoke++) {
      const a = (spoke / 6) * Math.PI * 2;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * 20, Math.sin(a) * 20); ctx.stroke();
    }
    ctx.fillStyle = '#4a3220';
    ctx.beginPath(); ctx.arc(0, 0, 6, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  ctx.restore();
  if (rider) {
    drawCourier(ctx, { x: x - facing * 2, y: y - 34, facing, walkPhase: 0, moving: false }, time, 0);
  }
}

export function drawBoat(ctx, boat, time, rider) {
  const { x, y, facing, moving } = boat;
  const bob = Math.sin(time * 1.6 + x * 0.01) * 3;
  // Wake and hull shadow on the water.
  ctx.fillStyle = 'rgba(20,70,100,0.3)';
  ctx.beginPath(); ctx.ellipse(x, y + 16, 84, 20, 0, 0, Math.PI * 2); ctx.fill();
  if (moving) {
    ctx.strokeStyle = 'rgba(255,255,255,0.55)';
    ctx.lineWidth = 3.5;
    for (let i = 0; i < 3; i++) {
      const spread = 26 + i * 20;
      ctx.beginPath();
      ctx.moveTo(x - facing * (64 + i * 26), y + 10);
      ctx.quadraticCurveTo(x - facing * (96 + i * 34), y + 10 - spread * 0.4, x - facing * (128 + i * 42), y + 8 - spread * 0.55);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x - facing * (64 + i * 26), y + 12);
      ctx.quadraticCurveTo(x - facing * (96 + i * 34), y + 12 + spread * 0.4, x - facing * (128 + i * 42), y + 14 + spread * 0.55);
      ctx.stroke();
    }
  }
  ctx.save();
  ctx.translate(x, y + bob);
  ctx.scale(facing, 1);
  ctx.rotate(Math.sin(time * 1.6 + x * 0.01) * 0.02);
  // Hull with a painted stripe and a curled prow.
  ctx.fillStyle = '#8a5a38';
  ctx.beginPath();
  ctx.moveTo(-78, -14);
  ctx.quadraticCurveTo(-70, 22, -30, 28);
  ctx.lineTo(44, 28);
  ctx.quadraticCurveTo(82, 20, 92, -20);
  ctx.quadraticCurveTo(96, -34, 84, -36);
  ctx.quadraticCurveTo(88, -22, 76, -14);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#c6452f';
  ctx.beginPath();
  ctx.moveTo(-78, -14);
  ctx.quadraticCurveTo(0, -4, 78, -15);
  ctx.lineTo(74, -4);
  ctx.quadraticCurveTo(0, 6, -72, -3);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#e8d9b8';
  ctx.fillRect(-58, -18, 118, 9);
  // Mast, striped sail bellied by the wind, and a pennant.
  ctx.strokeStyle = '#6a4a2e';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(6, -16); ctx.lineTo(6, -168); ctx.stroke();
  const belly = 26 + Math.sin(time * 2.2) * 5 + (moving ? 12 : 0);
  for (let stripe = 0; stripe < 4; stripe++) {
    const t0 = stripe / 4, t1 = (stripe + 1) / 4;
    ctx.fillStyle = stripe % 2 ? '#f6f0e2' : '#e2543e';
    ctx.beginPath();
    ctx.moveTo(12, -164 + t0 * 138);
    ctx.quadraticCurveTo(12 + belly + 34, -164 + (t0 + t1) / 2 * 138, 12 + 58 * (1 - t1 * 0.55), -164 + t1 * 138);
    ctx.lineTo(12, -164 + t1 * 138);
    ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = '#f2b544';
  const pennantFlutter = Math.sin(time * 7) * 5;
  ctx.beginPath();
  ctx.moveTo(6, -170);
  ctx.lineTo(44, -162 + pennantFlutter);
  ctx.lineTo(6, -152);
  ctx.closePath(); ctx.fill();
  // Crates and the bow lantern.
  ctx.fillStyle = '#a87c4e';
  ctx.fillRect(-62, -38, 30, 24);
  ctx.fillRect(-34, -32, 24, 18);
  ctx.fillStyle = '#ffb84d';
  ctx.beginPath(); ctx.ellipse(76, -34, 9, 12, 0, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  if (rider) {
    drawCourier(ctx, { x: x - facing * 26, y: y - 12 + bob, facing, walkPhase: 0, moving: false }, time, 0);
  }
}
