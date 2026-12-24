// Keyboard and mouse, translated into intentions the game understands:
// a movement vector, sprint, interact, map, pause, and click-to-walk targets.

export function createInput(canvas) {
  const keys = new Set();
  const pressed = new Set();
  const input = {
    keys,
    clickTarget: null,
    consume(code) {
      if (pressed.has(code)) { pressed.delete(code); return true; }
      return false;
    },
    moveVector() {
      let x = 0, y = 0;
      if (keys.has('KeyA') || keys.has('ArrowLeft')) x -= 1;
      if (keys.has('KeyD') || keys.has('ArrowRight')) x += 1;
      if (keys.has('KeyW') || keys.has('ArrowUp')) y -= 1;
      if (keys.has('KeyS') || keys.has('ArrowDown')) y += 1;
      const length = Math.hypot(x, y);
      return length ? { x: x / length, y: y / length } : { x: 0, y: 0 };
    },
    sprinting() {
      return keys.has('ShiftLeft') || keys.has('ShiftRight');
    },
  };

  window.addEventListener('keydown', (event) => {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space', 'Tab'].includes(event.code)) {
      event.preventDefault();
    }
    if (!event.repeat) pressed.add(event.code);
    keys.add(event.code);
  });
  window.addEventListener('keyup', (event) => keys.delete(event.code));
  window.addEventListener('blur', () => keys.clear());

  canvas.addEventListener('pointerdown', (event) => {
    const rect = canvas.getBoundingClientRect();
    input.clickTarget = {
      screenX: ((event.clientX - rect.left) / rect.width) * canvas.width,
      screenY: ((event.clientY - rect.top) / rect.height) * canvas.height,
      fresh: true,
    };
    pressed.add('Pointer');
  });

  return input;
}
