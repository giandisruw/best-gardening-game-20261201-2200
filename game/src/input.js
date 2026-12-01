// Sunpetal Acres — keyboard and mouse. One job: turn presses and clicks into
// the actions the main loop reads, and translate canvas pixels back to game
// coordinates (plots, seed packets, buttons, the pond).
import { CROP_IDS, PLOTS } from './config.js';
import { plotCentre } from './garden.js';

export const ACTION_CONFIRM = 1;
export const ACTION_PAUSE = 2;
export const ACTION_SELL = 4;
export const ACTION_SLEEP = 8;
export const ACTION_MUTE = 16;
export const ACTION_BUY = 32;

const KEY_ACTIONS = {
  Enter: ACTION_CONFIRM,
  ' ': ACTION_CONFIRM,
  p: ACTION_PAUSE,
  P: ACTION_PAUSE,
  x: ACTION_SELL,
  X: ACTION_SELL,
  n: ACTION_SLEEP,
  N: ACTION_SLEEP,
  m: ACTION_MUTE,
  M: ACTION_MUTE,
  b: ACTION_BUY,
  B: ACTION_BUY,
};

export function createInput(canvas, toGame) {
  const keys = new Set();
  let actions = 0;
  let click = null;
  let hover = null;

  function keyName(event) {
    if (event.key === ' ') return ' ';
    return event.key.length === 1 ? event.key.toLowerCase() : event.key;
  }

  window.addEventListener('keydown', (event) => {
    const name = keyName(event);
    if ([' ', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(event.key)) event.preventDefault();
    keys.add(name);
    if (name === 'e' || name === 'E') actions |= ACTION_CONFIRM;
    const action = KEY_ACTIONS[event.key] ?? KEY_ACTIONS[name];
    if (action) actions |= action;
  });
  window.addEventListener('keyup', (event) => {
    keys.delete(keyName(event));
  });
  canvas.addEventListener('pointermove', (event) => {
    hover = toGame(event.clientX, event.clientY);
  });
  canvas.addEventListener('pointerdown', (event) => {
    click = toGame(event.clientX, event.clientY);
  });

  function direction() {
    let x = 0;
    let y = 0;
    if (keys.has('a') || keys.has('arrowleft')) x -= 1;
    if (keys.has('d') || keys.has('arrowright')) x += 1;
    if (keys.has('w') || keys.has('arrowup')) y -= 1;
    if (keys.has('s') || keys.has('arrowdown')) y += 1;
    if (x !== 0 && y !== 0) {
      x *= Math.SQRT1_2;
      y *= Math.SQRT1_2;
    }
    return { x, y };
  }

  /** The seed (1–4) whose key is held, or null. */
  function selectedSeed() {
    for (let i = 0; i < CROP_IDS.length; i += 1) {
      if (keys.has(String(i + 1))) return CROP_IDS[i];
    }
    return null;
  }

  function takeActions() {
    const taken = actions;
    actions = 0;
    return taken;
  }

  function takeClick() {
    const taken = click;
    click = null;
    return taken;
  }

  function takeHover() {
    return hover;
  }

  return { direction, selectedSeed, takeActions, takeClick, takeHover };
}

/** Which plot, if any, a game-space point lands on. */
export function plotAt(point) {
  if (!point) return -1;
  for (let index = 0; index < PLOTS.cols * PLOTS.rows; index += 1) {
    const centre = plotCentre(index);
    if (Math.abs(point.x - centre.x) <= PLOTS.w / 2 && Math.abs(point.y - centre.y) <= PLOTS.h / 2) return index;
  }
  return -1;
}

/** Which seed packet, if any, a game-space point lands on (bottom bar). */
export function seedPacketAt(point) {
  if (!point) return null;
  const y = 800 - 68;
  if (point.y < y || point.y > y + 64) return null;
  for (let i = 0; i < CROP_IDS.length; i += 1) {
    const x = 20 + i * 118;
    if (point.x >= x && point.x <= x + 108) return CROP_IDS[i];
  }
  return null;
}

/** Which bottom-bar button, if any, a game-space point lands on: 'sell' or 'sleep'. */
export function buttonAt(point) {
  if (!point) return null;
  const y = 800 - 68;
  if (point.y < y || point.y > y + 30) return null;
  if (point.x >= 1055 && point.x <= 1150) return 'sell';
  if (point.x >= 1158 && point.x <= 1266) return 'sleep';
  return null;
}
