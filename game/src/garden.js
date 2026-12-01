// Sunpetal Acres — the rules. No drawing here, only state and what changes it.
// A plot is: { crop, stage, growth, moisture, weed } where stage 0 is a fresh seed,
// 1 a sprout, 2 a growing plant, 3 a mature plant ready to harvest, and -1 means empty.
// Moisture drains over time; a crop only grows while its soil is moist. Winter halves growth.
import {
  CAN_CAPACITY, CROP_IDS, CROPS, DAYS_PER_SEASON, DAY_SECONDS, MOISTURE_DECAY_SECONDS,
  MOISTURE_MAX, PLOTS, POND, SEASONS, WATER_PER_PLOT, WIN_COINS, plotCentre,
} from './config.js';

export const EVENT_NONE = 0;
export const EVENT_PLANT = 1;
export const EVENT_WATER = 2;
export const EVENT_HARVEST = 4;
export const EVENT_SELL = 8;
export const EVENT_DAY = 16;
export const EVENT_SEASON = 32;
export const EVENT_WIN = 64;
export const EVENT_WEED = 128;
export const EVENT_BUY = 256;

export const STAGE_NAMES = ['seed', 'sprout', 'growing', 'mature'];
export const TOTAL_DAYS = DAYS_PER_SEASON * SEASONS.length;

function emptyPlot() {
  return { crop: null, stage: -1, growth: 0, moisture: 0, weed: false };
}

export function createWorld(random) {
  const state = freshState();
  function freshState() {
    return {
      day: 1,
      dayTime: 0,
      coins: 60,
      seeds: { peapod: 3, sunpetal: 2, moonmelon: 1, starberry: 1 },
      harvest: { peapod: 0, sunpetal: 0, moonmelon: 0, starberry: 0 },
      plots: Array.from({ length: PLOTS.cols * PLOTS.rows }, emptyPlot),
      gardener: { x: 640, y: 620 },
      can: CAN_CAPACITY,
      selected: 'peapod',
      sold: 0,
      harvested: 0,
      planted: 0,
      watered: 0,
      won: false,
      message: '',
      messageTime: 0,
      watering: 0,
      droplets: [],
    };
  }

  function seasonIndex() {
    return Math.floor((state.day - 1) / DAYS_PER_SEASON) % SEASONS.length;
  }
  function season() {
    return SEASONS[seasonIndex()];
  }
  function seasonDay() {
    return ((state.day - 1) % DAYS_PER_SEASON) + 1;
  }
  function seasonBonusCrop() {
    return season().bonus;
  }
  /** Coins one harvested crop sells for right now (double in its season). */
  function sellPrice(cropId) {
    const base = CROPS[cropId].price;
    return cropId === seasonBonusCrop() ? base * 2 : base;
  }

  function say(text) {
    state.message = text;
    state.messageTime = 4;
  }

  function nearestPlot(x, y, maxDistance) {
    let best = -1;
    let bestDistance = maxDistance;
    for (let index = 0; index < state.plots.length; index += 1) {
      const centre = plotCentre(index);
      const distance = Math.hypot(centre.x - x, centre.y - y);
      if (distance < bestDistance) {
        bestDistance = distance;
        best = index;
      }
    }
    return best;
  }

  function plant(index) {
    const plot = state.plots[index];
    if (plot.weed) {
      plot.weed = false;
      say('Weed pulled. The bed is clear again.');
      return EVENT_WEED;
    }
    if (plot.crop) return EVENT_NONE;
    const cropId = state.selected;
    if (state.seeds[cropId] <= 0) {
      say(`No ${CROPS[cropId].name} seeds left — buy more (B).`);
      return EVENT_NONE;
    }
    state.seeds[cropId] -= 1;
    plot.crop = cropId;
    plot.stage = 0;
    plot.growth = 0;
    plot.moisture = Math.max(plot.moisture, 2);
    state.planted += 1;
    say(`${CROPS[cropId].name} planted. Keep it watered!`);
    return EVENT_PLANT;
  }

  function water(index) {
    const plot = state.plots[index];
    if (!plot.crop) {
      say('Nothing planted here yet.');
      return EVENT_NONE;
    }
    if (state.can < WATER_PER_PLOT) {
      say('The can is empty — refill at the pond (walk there and press E).');
      return EVENT_NONE;
    }
    state.can -= WATER_PER_PLOT;
    plot.moisture = MOISTURE_MAX;
    state.watered += 1;
    state.watering = 0.5;
    for (let i = 0; i < 10; i += 1) {
      state.droplets.push({
        x: plotCentre(index).x - 30 + random.next() * 60,
        y: plotCentre(index).y - 40,
        vy: 90 + random.next() * 60,
        life: 0.6,
      });
    }
    return EVENT_WATER;
  }

  function harvest(index) {
    const plot = state.plots[index];
    if (!plot.crop || plot.stage !== 3) return EVENT_NONE;
    const cropId = plot.crop;
    state.harvest[cropId] += CROPS[cropId].yield;
    state.harvested += CROPS[cropId].yield;
    state.plots[index] = emptyPlot();
    say(`${CROPS[cropId].name} harvested! Sell it with S.`);
    return EVENT_HARVEST;
  }

  /** The one context action on a plot: harvest if ripe, water if thirsty, plant if empty. */
  function workPlot(index) {
    const plot = state.plots[index];
    if (plot.weed) return plant(index);
    if (plot.crop && plot.stage === 3) return harvest(index);
    if (plot.crop) return water(index);
    return plant(index);
  }

  function refillCan() {
    if (state.can >= CAN_CAPACITY) {
      say('The can is already full.');
      return EVENT_NONE;
    }
    state.can = CAN_CAPACITY;
    say('Can refilled at the pond. Fresh and cold!');
    return EVENT_WATER;
  }

  function buySeed(cropId) {
    const crop = CROPS[cropId];
    if (state.coins < crop.seedPrice) {
      say(`Not enough coins for ${crop.name} seeds (${crop.seedPrice}).`);
      return EVENT_NONE;
    }
    state.coins -= crop.seedPrice;
    state.seeds[cropId] += 1;
    state.selected = cropId;
    say(`Bought a ${crop.name} seed.`);
    return EVENT_BUY;
  }

  function sellAll() {
    let total = 0;
    let count = 0;
    for (const id of CROP_IDS) {
      const amount = state.harvest[id];
      if (amount > 0) {
        total += amount * sellPrice(id);
        count += amount;
        state.harvest[id] = 0;
      }
    }
    if (count === 0) {
      say('Nothing to sell — harvest a ripe crop first.');
      return EVENT_NONE;
    }
    state.coins += total;
    state.sold += total;
    say(`Sold ${count} crops for ${total} coins!`);
    if (!state.won && state.coins >= WIN_COINS) {
      state.won = true;
      return EVENT_SELL | EVENT_WIN;
    }
    return EVENT_SELL;
  }

  function maybeWeed() {
    const empty = [];
    for (let index = 0; index < state.plots.length; index += 1) {
      if (!state.plots[index].crop && !state.plots[index].weed) empty.push(index);
    }
    if (empty.length === 0) return;
    if (random.next() < 0.55) {
      const index = empty[Math.floor(random.next() * empty.length)];
      state.plots[index].weed = true;
      say('A weed sprouted in an empty bed — pull it out (E).');
    }
  }

  function endDay() {
    state.day += 1;
    state.dayTime = 0;
    let events = EVENT_DAY;
    if ((state.day - 1) % DAYS_PER_SEASON === 0 && state.day > 1) {
      events |= EVENT_SEASON;
      say(`${season().name} has arrived! ${CROPS[seasonBonusCrop()].name} pays double now.`);
    } else {
      say(`Day ${state.day} — ${season().name}.`);
    }
    maybeWeed();
    return events;
  }

  /** Advance the world by `dt` seconds. `move` is {x, y} walk input, -1..1 each way. */
  function step(dt, move) {
    let events = EVENT_NONE;
    // Walk, clamped to the lawn.
    const speed = 260;
    state.gardener.x = Math.min(1230, Math.max(50, state.gardener.x + move.x * speed * dt));
    state.gardener.y = Math.min(740, Math.max(210, state.gardener.y + move.y * speed * dt));
    state.dayTime += dt;
    if (state.dayTime >= DAY_SECONDS) events |= endDay();
    if (state.messageTime > 0) state.messageTime -= dt;
    if (state.watering > 0) state.watering -= dt;
    for (const drop of state.droplets) {
      drop.y += drop.vy * dt;
      drop.life -= dt;
    }
    state.droplets = state.droplets.filter((drop) => drop.life > 0);
    // Growth: only while the soil is moist; winter grows at half speed.
    const growthRate = seasonIndex() === 3 ? 0.5 : 1;
    for (const plot of state.plots) {
      if (!plot.crop || plot.stage >= 3) continue;
      if (plot.moisture > 0) {
        plot.moisture = Math.max(0, plot.moisture - dt / MOISTURE_DECAY_SECONDS);
        plot.growth += (dt * growthRate) / CROPS[plot.crop].stageGrow;
        while (plot.growth >= 1 && plot.stage < 3) {
          plot.growth -= 1;
          plot.stage += 1;
        }
        if (plot.stage >= 3) {
          plot.stage = 3;
          plot.growth = 0;
        }
      }
    }
    return events;
  }

  function reset() {
    const fresh = freshState();
    for (const key of Object.keys(fresh)) state[key] = fresh[key];
  }

  return {
    state,
    seasonIndex,
    season,
    seasonDay,
    seasonBonusCrop,
    sellPrice,
    nearestPlot,
    plant,
    water,
    harvest,
    workPlot,
    refillCan,
    buySeed,
    sellAll,
    endDay,
    step,
    reset,
  };
}

/** A plot's centre, in canvas pixels (shared with the renderer and input). */
export { plotCentre } from './config.js';

/** Is the gardener close enough to the pond to refill the can? */
export function nearPond(gardener) {
  return gardener.x > POND.x - 60 && gardener.x < POND.x + POND.w + 60
    && gardener.y > POND.y - 60 && gardener.y < POND.y + POND.h + 60;
}
