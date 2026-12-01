// Sunpetal Acres — tuning, crops, seasons and layout.
// One job: every number the rules and the renderer agree on lives here.
export const VIEW = { width: 1280, height: 800 };
export const STEP = 1 / 60;
export const DAY_SECONDS = 75;
export const DAYS_PER_SEASON = 7;
export const WIN_COINS = 500;
export const CAN_CAPACITY = 10;
export const WATER_PER_PLOT = 1;
export const MOISTURE_MAX = 10;
export const MOISTURE_DECAY_SECONDS = 12;
export const BEST_KEY = 'sunpetal-acres-best-coins';

/** The gardener's walking speed, in pixels per second. */
export const WALK_SPEED = 260;
/** How close the gardener must be to a plot to work it with the keyboard. */
export const REACH = 78;

export const SEASONS = [
  { name: 'Spring', color: '#7ec850', sky: '#bfe8ff', ground: '#8fce62', bonus: 'sunpetal' },
  { name: 'Summer', color: '#f2b705', sky: '#a5dcf7', ground: '#a8c94a', bonus: 'moonmelon' },
  { name: 'Autumn', color: '#e07b39', sky: '#f2d3a0', ground: '#b98a4a', bonus: 'starberry' },
  { name: 'Winter', color: '#7fb2d9', sky: '#dfeef7', ground: '#cfe3d8', bonus: 'peapod' },
];

// stageGrow: moist seconds each growth stage takes. price: coins per harvest.
// inSeason: the season whose market pays double for this crop.
export const CROPS = {
  peapod: {
    name: 'Peapod', seedPrice: 4, price: 9, stageGrow: 10, yield: 2,
    season: 'Spring', color: '#4caf50', fruit: '#7ed957', key: '1',
    blurb: 'Fast and friendly: sprouts in a day, pays a little, often.',
  },
  sunpetal: {
    name: 'Sunpetal', seedPrice: 8, price: 18, stageGrow: 16, yield: 1,
    season: 'Spring', color: '#f7b500', fruit: '#ffd93b', key: '2',
    blurb: 'A golden flower that opens to the sun; the spring market loves it.',
  },
  moonmelon: {
    name: 'Moonmelon', seedPrice: 14, price: 38, stageGrow: 26, yield: 1,
    season: 'Summer', color: '#2e9e6b', fruit: '#3ecf8e', key: '3',
    blurb: 'Slow, heavy and sweet. Plant early in summer and it pays for the season.',
  },
  starberry: {
    name: 'Starberry', seedPrice: 10, price: 26, stageGrow: 20, yield: 3,
    season: 'Autumn', color: '#c65d8f', fruit: '#ff5d8f', key: '4',
    blurb: 'Star-shaped berries that ripen as the leaves turn; autumn pays double.',
  },
};
export const CROP_IDS = ['peapod', 'sunpetal', 'moonmelon', 'starberry'];

// The beds: 5 columns by 3 rows, centred on the lawn.
export const PLOTS = { cols: 5, rows: 3, w: 118, h: 92, gapX: 26, gapY: 30, x: 250, y: 250 };
export const POND = { x: 1050, y: 560, w: 170, h: 110 };
export const SHED = { x: 60, y: 560, w: 150, h: 120 };

/** A plot's centre, in canvas pixels. */
export function plotCentre(index) {
  const col = index % PLOTS.cols;
  const row = Math.floor(index / PLOTS.cols);
  return {
    x: PLOTS.x + col * (PLOTS.w + PLOTS.gapX) + PLOTS.w / 2,
    y: PLOTS.y + row * (PLOTS.h + PLOTS.gapY) + PLOTS.h / 2,
  };
}
