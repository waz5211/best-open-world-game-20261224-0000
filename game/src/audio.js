// Gentle synthesized ambience: a slow pentatonic music-box melody over soft
// wind and water noise, plus little chimes for pickups and quest rewards.
// Everything is oscillators and filtered noise; nothing is loaded, and the
// sound only starts after the player's first interaction.

export function createAudio() {
  let ctx = null;
  let master = null;
  let melodyTimer = 0;
  let noteIndex = 0;
  const SCALE = [261.6, 293.7, 329.6, 392.0, 440.0, 523.3, 587.3, 659.3];
  const MELODY = [0, 2, 4, 5, 4, 2, 3, 2, 0, 2, 4, 7, 5, 4, 3, 2];

  function ensureStarted() {
    if (ctx) {
      if (ctx.state === 'suspended') ctx.resume();
      return true;
    }
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtor) return false;
    ctx = new AudioCtor();
    master = ctx.createGain();
    master.gain.value = 0.16;
    master.connect(ctx.destination);
    startAmbience();
    return true;
  }

  function startAmbience() {
    // Filtered noise for wind through pines and water on the shore.
    const length = ctx.sampleRate * 3;
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let last = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      last = (last + 0.02 * white) / 1.02;
      data[i] = last * 3.2;
    }
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = true;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 480;
    const gain = ctx.createGain();
    gain.gain.value = 0.16;
    const swell = ctx.createOscillator();
    swell.frequency.value = 0.07;
    const swellGain = ctx.createGain();
    swellGain.gain.value = 0.07;
    swell.connect(swellGain);
    swellGain.connect(gain.gain);
    source.connect(filter);
    filter.connect(gain);
    gain.connect(master);
    source.start();
    swell.start();
  }

  function pluck(frequency, volume = 0.5, decay = 1.6) {
    if (!ctx) return;
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.value = frequency;
    const harmonic = ctx.createOscillator();
    harmonic.type = 'triangle';
    harmonic.frequency.value = frequency * 2;
    const gain = ctx.createGain();
    const now = ctx.currentTime;
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + decay);
    const harmonicGain = ctx.createGain();
    harmonicGain.gain.value = 0.18;
    osc.connect(gain);
    harmonic.connect(harmonicGain);
    harmonicGain.connect(gain);
    gain.connect(master);
    osc.start(now);
    harmonic.start(now);
    osc.stop(now + decay);
    harmonic.stop(now + decay);
  }

  return {
    unlock() { ensureStarted(); },
    update(dt) {
      if (!ctx) return;
      melodyTimer -= dt;
      if (melodyTimer <= 0) {
        pluck(SCALE[MELODY[noteIndex % MELODY.length]], 0.34, 2.2);
        noteIndex += 1;
        melodyTimer = 1.15 + (noteIndex % 4 === 0 ? 0.8 : 0);
      }
    },
    pickup() { if (ensureStarted()) { pluck(880, 0.4, 0.9); setTimeout(() => pluck(1318, 0.35, 1.2), 90); } },
    reward() {
      if (!ensureStarted()) return;
      [523.3, 659.3, 784.0, 1046.5].forEach((f, i) => setTimeout(() => pluck(f, 0.42, 1.8), i * 130));
    },
    splash() { if (ensureStarted()) pluck(196, 0.3, 0.5); },
  };
}
