// The screenshot scenes behind ?shot=cover|summer|autumn|winter. Each one sets a
// fresh world to a fixed, believable state through the real rules (plant, water,
// harvest, sell) and then fixes each bed's growth stage directly, so the frame is
// what a real game looks like at that moment and the same seed always gives the
// same frame. The renderer draws it; nothing here is a picture.
import { CROP_IDS, CROPS } from './config.js';
import { SCREEN_PLAY, SCREEN_TITLE } from './render.js';
import { plotCentre } from './garden.js';

/** Put one bed in a fixed state: crop, stage (0 seed .. 3 mature), moisture. */
function setBed(world, index, crop, stage, moisture) {
  const plot = world.state.plots[index];
  plot.crop = crop;
  plot.stage = stage;
  plot.growth = stage === 3 ? 0 : 0.5;
  plot.moisture = moisture;
  plot.weed = false;
}

function setWeed(world, index) {
  const plot = world.state.plots[index];
  plot.crop = null;
  plot.stage = -1;
  plot.weed = true;
}

/** A row of beds showing every growth stage at once. */
function mixedBeds(world, crops) {
  for (let i = 0; i < crops.length; i += 1) {
    const [crop, stage] = crops[i];
    setBed(world, i, crop, stage, stage === 3 ? 4 : 8);
  }
}

const SCENES = {
  cover(world) {
    world.state.day = 3;
    world.state.dayTime = 30;
    world.state.coins = 128;
    world.state.seeds = { peapod: 5, sunpetal: 3, moonmelon: 2, starberry: 1 };
    world.state.harvest = { peapod: 2, sunpetal: 1, moonmelon: 0, starberry: 0 };
    world.state.selected = 'sunpetal';
    world.state.can = 7;
    mixedBeds(world, [
      ['peapod', 3], ['sunpetal', 2], ['moonmelon', 1], ['starberry', 0], ['peapod', 2],
      ['sunpetal', 3], ['peapod', 1], ['moonmelon', 2], ['starberry', 3], ['sunpetal', 0],
      ['moonmelon', 0], ['starberry', 1], ['peapod', 0], ['sunpetal', 1], ['moonmelon', 3],
    ]);
    setWeed(world, 9);
    // The gardener stands at a ripe bed, can tipped, water in the air.
    const ripe = plotCentre(0);
    world.state.gardener.x = ripe.x + 60;
    world.state.gardener.y = ripe.y + 66;
    world.state.watering = 0.5;
    world.state.droplets = [
      { x: ripe.x - 10, y: ripe.y - 30, vy: 100, life: 0.6 },
      { x: ripe.x + 8, y: ripe.y - 22, vy: 110, life: 0.6 },
      { x: ripe.x + 22, y: ripe.y - 34, vy: 95, life: 0.6 },
    ];
    world.state.message = 'Sunpetal is ripe — press E to harvest it!';
    world.state.messageTime = 4;
    return { screen: SCREEN_PLAY, best: 128 };
  },
  summer(world) {
    world.state.day = 9;
    world.state.dayTime = 45;
    world.state.coins = 246;
    world.state.seeds = { peapod: 2, sunpetal: 4, moonmelon: 3, starberry: 2 };
    world.state.harvest = { peapod: 4, sunpetal: 2, moonmelon: 1, starberry: 0 };
    world.state.selected = 'moonmelon';
    world.state.can = 10;
    mixedBeds(world, [
      ['moonmelon', 3], ['moonmelon', 2], ['sunpetal', 3], ['peapod', 3], ['moonmelon', 1],
      ['sunpetal', 2], ['moonmelon', 3], ['peapod', 2], ['starberry', 2], ['sunpetal', 1],
      ['peapod', 1], ['moonmelon', 0], ['sunpetal', 0], ['peapod', 0], ['moonmelon', 2],
    ]);
    const bed = plotCentre(6);
    world.state.gardener.x = bed.x - 70;
    world.state.gardener.y = bed.y + 60;
    world.state.message = 'Summer! Moonmelon pays double this season.';
    world.state.messageTime = 4;
    return { screen: SCREEN_PLAY, best: 246 };
  },
  autumn(world) {
    world.state.day = 16;
    world.state.dayTime = 20;
    world.state.coins = 381;
    world.state.seeds = { peapod: 1, sunpetal: 1, moonmelon: 1, starberry: 4 };
    world.state.harvest = { peapod: 3, sunpetal: 4, moonmelon: 2, starberry: 5 };
    world.state.selected = 'starberry';
    world.state.can = 5;
    mixedBeds(world, [
      ['starberry', 3], ['starberry', 2], ['peapod', 3], ['sunpetal', 2], ['starberry', 1],
      ['peapod', 2], ['starberry', 3], ['moonmelon', 3], ['sunpetal', 3], ['starberry', 0],
      ['sunpetal', 1], ['peapod', 1], ['starberry', 2], ['moonmelon', 1], ['peapod', 0],
    ]);
    const bed = plotCentre(0);
    world.state.gardener.x = bed.x + 60;
    world.state.gardener.y = bed.y + 66;
    world.state.watering = 0.5;
    world.state.message = 'Autumn harvest — Starberry pays double now.';
    world.state.messageTime = 4;
    return { screen: SCREEN_PLAY, best: 381 };
  },
  winter(world) {
    world.state.day = 23;
    world.state.dayTime = 55;
    world.state.coins = 462;
    world.state.seeds = { peapod: 4, sunpetal: 2, moonmelon: 0, starberry: 2 };
    world.state.harvest = { peapod: 6, sunpetal: 3, moonmelon: 1, starberry: 2 };
    world.state.selected = 'peapod';
    world.state.can = 8;
    mixedBeds(world, [
      ['peapod', 2], ['starberry', 3], ['peapod', 3], ['sunpetal', 1], ['peapod', 1],
      ['starberry', 2], ['peapod', 0], ['sunpetal', 2], ['starberry', 1], ['peapod', 2],
      ['sunpetal', 0], ['starberry', 0], ['peapod', 3], ['sunpetal', 3], ['starberry', 2],
    ]);
    const bed = plotCentre(12);
    world.state.gardener.x = bed.x - 70;
    world.state.gardener.y = bed.y + 60;
    world.state.message = 'Winter: growth is slow, but Peapod pays double.';
    world.state.messageTime = 4;
    return { screen: SCREEN_PLAY, best: 462 };
  },
};

/**
 * Set `world` to the named scene (cover, summer, autumn or winter; any other name
 * is the title over a fresh spring garden) and return the screen to draw and the
 * best score to show.
 */
export function stageShot(name, world) {
  world.reset();
  const scene = SCENES[name];
  if (scene) return scene(world);
  // Title: a fresh spring garden with a few beds already growing behind the panel.
  mixedBeds(world, [
    ['peapod', 1], ['sunpetal', 0], ['moonmelon', 0], ['starberry', 0], ['peapod', 0],
    ['sunpetal', 1], ['peapod', 0], ['moonmelon', 0], ['starberry', 0], ['sunpetal', 0],
    ['peapod', 0], ['moonmelon', 0], ['sunpetal', 0], ['peapod', 0], ['moonmelon', 0],
  ]);
  world.state.dayTime = 10;
  return { screen: SCREEN_TITLE, best: 0 };
}

export function shotNames() {
  return Object.keys(SCENES);
}

export function cropBlurb(cropId) {
  return CROPS[cropId].blurb;
}
export function cropIds() {
  return CROP_IDS;
}
