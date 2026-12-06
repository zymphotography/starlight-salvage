// Keyboard (and click-to-start) input. Arrow keys and WASD steer the ship;
// Space or Enter starts and restarts; P pauses; M mutes.

export function makeInput() {
  const input = {
    up: false, down: false, left: false, right: false,
    pressedStart: false, pressedPause: false, pressedMute: false,
  };
  const KEYS = {
    ArrowUp: 'up', KeyW: 'up',
    ArrowDown: 'down', KeyS: 'down',
    ArrowLeft: 'left', KeyA: 'left',
    ArrowRight: 'right', KeyD: 'right',
  };
  window.addEventListener('keydown', (event) => {
    const dir = KEYS[event.code];
    if (dir) {
      input[dir] = true;
      event.preventDefault();
      return;
    }
    if (event.code === 'Space' || event.code === 'Enter') {
      input.pressedStart = true;
      event.preventDefault();
    } else if (event.code === 'KeyP') {
      input.pressedPause = true;
    } else if (event.code === 'KeyM') {
      input.pressedMute = true;
    } else if (event.code === 'KeyR') {
      input.pressedStart = true;
    }
  });
  window.addEventListener('keyup', (event) => {
    const dir = KEYS[event.code];
    if (dir) input[dir] = false;
  });
  window.addEventListener('blur', () => {
    input.up = input.down = input.left = input.right = false;
  });
  return input;
}

export function consumePresses(input) {
  const pressed = {
    start: input.pressedStart,
    pause: input.pressedPause,
    mute: input.pressedMute,
  };
  input.pressedStart = false;
  input.pressedPause = false;
  input.pressedMute = false;
  return pressed;
}
