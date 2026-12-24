// Light and air: the day cycle that tints the valley from dawn gold to lantern
// dusk, drifting petals and fireflies, and sparkle on the water.

import { clamp, lerp, mixColour, makeRng } from './util.js';
import { isOpenWater } from './world-map.js';

// dayT runs 0..1 across a full day; the game starts mid-morning.
export function daylightAt(dayT) {
  const sun = Math.sin((dayT - 0.25) * Math.PI * 2); // peaks at midday
  return clamp(0.5 + sun * 0.62, 0, 1);
}

export function lampGlowAt(dayT) {
  return clamp(1.15 - daylightAt(dayT) * 1.5, 0, 1);
}

export function clockLabel(dayT) {
  const hours = Math.floor(dayT * 24);
  const minutes = Math.floor((dayT * 24 - hours) * 60);
  const names = [
    [5, 'Dawn'], [8, 'Morning'], [12, 'Midday'], [15, 'Afternoon'],
    [18, 'Golden hour'], [20, 'Dusk'], [22, 'Night'],
  ];
  let phase = 'Night';
  for (const [from, name] of names) if (hours >= from) phase = name;
  return `${phase} ${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
}

export function drawDayTint(ctx, width, height, dayT) {
  const light = daylightAt(dayT);
  // Warm wash at dawn and dusk, cool blue at night, nothing at midday.
  const duskiness = clamp(1 - Math.abs(light - 0.42) * 3.2, 0, 1);
  if (duskiness > 0.02) {
    ctx.fillStyle = `rgba(255,150,80,${duskiness * 0.16})`;
    ctx.fillRect(0, 0, width, height);
  }
  const night = clamp(0.55 - light, 0, 0.55);
  if (night > 0.02) {
    ctx.fillStyle = `rgba(24,34,78,${night * 0.62})`;
    ctx.fillRect(0, 0, width, height);
  }
}

export function createParticles() {
  const rng = makeRng(2468);
  const particles = [];
  for (let i = 0; i < 130; i++) {
    particles.push({
      x: rng() * 1400, y: rng() * 800,
      drift: 8 + rng() * 22, phase: rng() * Math.PI * 2,
      size: 1.1 + rng() * 1.9, kind: i % 3,
    });
  }
  return particles;
}

// Particles live in screen space and wrap around, so the air always feels
// alive wherever the camera goes. Petals by day, fireflies after dusk.
export function drawParticles(ctx, particles, width, height, time, lampGlow) {
  for (const particle of particles) {
    const x = (particle.x + time * particle.drift) % (width + 40) - 20;
    const y = particle.y + Math.sin(time * 0.7 + particle.phase) * 26;
    if (y < -20 || y > height + 20) continue;
    if (lampGlow > 0.35 && particle.kind !== 0) {
      const pulse = 0.45 + Math.sin(time * 2.4 + particle.phase * 3) * 0.4;
      ctx.fillStyle = `rgba(255,226,140,${pulse * lampGlow})`;
      ctx.beginPath(); ctx.arc(x, y, particle.size, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = `rgba(255,226,140,${pulse * lampGlow * 0.22})`;
      ctx.beginPath(); ctx.arc(x, y, particle.size * 3.2, 0, Math.PI * 2); ctx.fill();
    } else if (lampGlow <= 0.6) {
      const colours = ['rgba(255,205,220,0.5)', 'rgba(255,244,200,0.45)', 'rgba(200,235,190,0.4)'];
      ctx.fillStyle = colours[particle.kind];
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(time * 0.9 + particle.phase);
      ctx.beginPath();
      ctx.ellipse(0, 0, particle.size * 1.7, particle.size, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }
}

// Animated sparkle and shore foam, sampled on a grid over visible water.
export function drawWaterSparkle(ctx, view, time) {
  ctx.save();
  const step = 64;
  const startX = Math.floor(view.x / step) * step;
  const startY = Math.floor(view.y / step) * step;
  for (let y = startY; y < view.y + view.h + step; y += step) {
    for (let x = startX; x < view.x + view.w + step; x += step) {
      const jitterX = ((x * 31 + y * 17) % 37) - 18;
      const jitterY = ((x * 13 + y * 29) % 29) - 14;
      const px = x + jitterX, py = y + jitterY;
      if (!isOpenWater(px, py)) continue;
      const twinkle = 0.5 + Math.sin(time * 2.2 + (x + y) * 0.05) * 0.5;
      ctx.strokeStyle = `rgba(255,255,255,${0.14 + twinkle * 0.3})`;
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(px - 13, py);
      ctx.quadraticCurveTo(px, py - 5 - twinkle * 3, px + 13, py);
      ctx.stroke();
      // Foam where water meets land.
      if (!isOpenWater(px + 30, py) || !isOpenWater(px - 30, py)
        || !isOpenWater(px, py + 30) || !isOpenWater(px, py - 30)) {
        ctx.strokeStyle = `rgba(255,255,255,${0.35 + twinkle * 0.3})`;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(px, py, 17 + twinkle * 6, 0.3, Math.PI - 0.3);
        ctx.stroke();
      }
    }
  }
  ctx.restore();
}

export function skyGradientColours(dayT) {
  const light = daylightAt(dayT);
  const top = mixColour([26, 36, 84], [86, 168, 226], light);
  const bottom = mixColour([72, 64, 110], [206, 238, 248], light);
  const duskiness = clamp(1 - Math.abs(light - 0.42) * 3.2, 0, 1);
  return {
    top: mixColour(top, [250, 150, 96], duskiness * 0.55),
    bottom: mixColour(bottom, [255, 206, 140], duskiness * 0.7),
    lerp,
  };
}
