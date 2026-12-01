// Boot and the one loop: input is read every frame, the world advances in fixed 1/60 s
// steps, and the renderer paints what is there. The game moves between four screens:
// title, play, paused and win. A mouse click on a bed walks the gardener over and
// works it on arrival; a click on a seed packet, a button or the pond does the same.
//
// ?seed=N fixes the random pattern. ?shot=cover|summer|autumn|winter (with &seed=N)
// stages that scene instead of running the loop, paints it twice and sets
// window.__shotReady for a screenshot.
import { BEST_KEY, REACH, STEP, VIEW } from './config.js';
import { createRandom } from './random.js';
import { createWorld, EVENT_DAY, EVENT_HARVEST, EVENT_PLANT, EVENT_SEASON, EVENT_SELL, EVENT_WATER, EVENT_WIN, nearPond, plotCentre } from './garden.js';
import { ACTION_BUY, ACTION_CONFIRM, ACTION_MUTE, ACTION_PAUSE, ACTION_SELL, ACTION_SLEEP, buttonAt, createInput, plotAt, seedPacketAt } from './input.js';
import { createRenderer, SCREEN_PAUSED, SCREEN_PLAY, SCREEN_TITLE, SCREEN_WIN } from './render.js';
import { stageShot } from './shots.js';
import { isMuted, sounds, toggleMute } from './audio.js';

/** The longest frame the loop catches up on; a longer stall (a hidden tab) is dropped. */
const MAX_FRAME = 0.25;
/** How close the gardener must get to a walk target before the queued action fires. */
const ARRIVE = 34;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld(createRandom(seed));
const renderer = createRenderer(canvas);

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage can be off (private windows): the best score then lasts this visit only.
  }
}

function runShot(name) {
  const scene = stageShot(name, world);
  let painted = 0;
  function paint() {
    renderer.draw(world, scene.screen, scene.best);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const toGame = (clientX, clientY) => {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((clientX - rect.left) / rect.width) * VIEW.width,
      y: ((clientY - rect.top) / rect.height) * VIEW.height,
    };
  };
  const input = createInput(canvas, toGame);
  let screen = SCREEN_TITLE;
  let best = readBest();
  let accumulator = 0;
  let last = performance.now();
  // Where the gardener is walking to, and what to do on arrival (a plot index,
  // 'pond', or null). A click sets it; the keyboard clears it.
  let walkTarget = null;
  let walkAction = null;

  function announce(message) {
    status.textContent = message;
  }

  function startGame() {
    world.reset();
    accumulator = 0;
    walkTarget = null;
    walkAction = null;
    screen = SCREEN_PLAY;
    announce('Playing. Plant seeds, water them, harvest when ripe.');
  }

  function endDay(events) {
    if (events & EVENT_SEASON) sounds.day();
    else if (events & EVENT_DAY) sounds.day();
  }

  function playEventSound(events) {
    if (events & EVENT_WIN) sounds.win();
    else if (events & EVENT_SELL) sounds.sell();
    else if (events & EVENT_HARVEST) sounds.harvest();
    else if (events & EVENT_WATER) sounds.water();
    else if (events & EVENT_PLANT) sounds.plant();
  }

  function checkWin(events) {
    if (events & EVENT_WIN) {
      screen = SCREEN_WIN;
      if (world.state.coins > best) {
        best = world.state.coins;
        saveBest(best);
      }
      announce(`Season won! ${world.state.coins} coins.`);
    }
  }

  /** Work the nearest bed (keyboard E), or refill at the pond when standing by it. */
  function interact() {
    const gardener = world.state.gardener;
    if (nearPond(gardener)) {
      playEventSound(world.refillCan());
      return;
    }
    const index = world.nearestPlot(gardener.x, gardener.y, REACH);
    if (index < 0) {
      announce('Walk closer to a bed to work it.');
      return;
    }
    const events = world.workPlot(index);
    playEventSound(events);
    checkWin(events);
  }

  /** A click: seed packets and buttons act at once; beds and the pond queue a walk. */
  function handleClick(point) {
    if (screen === SCREEN_TITLE || screen === SCREEN_WIN) {
      startGame();
      return;
    }
    if (screen !== SCREEN_PLAY) return;
    const packet = seedPacketAt(point);
    if (packet) {
      world.state.selected = packet;
      return;
    }
    const button = buttonAt(point);
    if (button === 'sell') {
      const events = world.sellAll();
      playEventSound(events);
      checkWin(events);
      return;
    }
    if (button === 'sleep') {
      endDay(world.endDay());
      return;
    }
    const plot = plotAt(point);
    if (plot >= 0) {
      const centre = plotCentre(plot);
      walkTarget = { x: centre.x, y: centre.y + 66 };
      walkAction = plot;
      return;
    }
    if (nearPond({ x: point.x, y: point.y })) {
      walkTarget = { x: 1135, y: 700 };
      walkAction = 'pond';
      return;
    }
    walkTarget = { x: point.x, y: point.y };
    walkAction = null;
  }

  function handleActions() {
    const actions = input.takeActions();
    if (actions & ACTION_CONFIRM && (screen === SCREEN_TITLE || screen === SCREEN_WIN)) {
      startGame();
      return;
    }
    if (actions & ACTION_PAUSE) {
      if (screen === SCREEN_PLAY) {
        screen = SCREEN_PAUSED;
        announce('Paused.');
      } else if (screen === SCREEN_PAUSED) {
        screen = SCREEN_PLAY;
        announce('Playing.');
      }
      return;
    }
    if (screen !== SCREEN_PLAY) return;
    if (actions & ACTION_MUTE) {
      const muted = toggleMute();
      announce(muted ? 'Sound off.' : 'Sound on.');
      return;
    }
    if (actions & ACTION_SELL) {
      const events = world.sellAll();
      playEventSound(events);
      checkWin(events);
      return;
    }
    if (actions & ACTION_SLEEP) {
      endDay(world.endDay());
      return;
    }
    if (actions & ACTION_BUY) {
      playEventSound(world.buySeed(world.state.selected));
      return;
    }
    if (actions & ACTION_CONFIRM) interact();
  }

  function step(dt) {
    const seed = input.selectedSeed();
    if (seed) world.state.selected = seed;
    let move = input.direction();
    if (move.x !== 0 || move.y !== 0) {
      walkTarget = null;
      walkAction = null;
    } else if (walkTarget) {
      const gardener = world.state.gardener;
      const dx = walkTarget.x - gardener.x;
      const dy = walkTarget.y - gardener.y;
      const distance = Math.hypot(dx, dy);
      if (distance <= ARRIVE) {
        const action = walkAction;
        walkTarget = null;
        walkAction = null;
        if (typeof action === 'number') {
          const events = world.workPlot(action);
          playEventSound(events);
          checkWin(events);
        } else if (action === 'pond') {
          playEventSound(world.refillCan());
        }
        move = { x: 0, y: 0 };
      } else {
        move = { x: dx / distance, y: dy / distance };
      }
    }
    const events = world.step(dt, move);
    if (events & (EVENT_DAY | EVENT_SEASON)) endDay(events);
    if (screen === SCREEN_TITLE) {
      // The title screen shows the garden idling behind its panel.
      world.state.dayTime = Math.min(world.state.dayTime, 10);
    }
  }

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    handleActions();
    const click = input.takeClick();
    if (click) handleClick(click);
    if (screen === SCREEN_TITLE || screen === SCREEN_PLAY) {
      while (accumulator >= STEP && (screen === SCREEN_TITLE || screen === SCREEN_PLAY)) {
        step(STEP);
        accumulator -= STEP;
      }
    } else {
      accumulator = 0;
    }
    renderer.draw(world, screen, best);
  }

  // Leaving the tab pauses a running game rather than letting a day run out unseen.
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && screen === SCREEN_PLAY) {
      screen = SCREEN_PAUSED;
      announce('Paused.');
    }
  });

  announce('Sunpetal Acres. Press Enter or click to start.');
  void isMuted;
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
