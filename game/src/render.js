// Sunpetal Acres — every pixel. The canvas is 1280x800 and the beds are the hero:
// a tidy HUD on top and bottom, the lawn and beds in the middle, the gardener
// walking between them with the watering can always in hand.
import { CROP_IDS, CROPS, DAYS_PER_SEASON, DAY_SECONDS, PLOTS, POND, SEASONS, SHED, VIEW, WIN_COINS } from './config.js';
import { plotCentre } from './garden.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_WIN = 'win';

const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, value, x, y, size, color, align = 'left', weight = '600') {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px ${FONT}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(value, x, y);
}

function drawSeedPacket(ctx, x, y, cropId, count, selected, price) {
  const crop = CROPS[cropId];
  ctx.fillStyle = selected ? '#fff8d6' : '#ffffff';
  ctx.strokeStyle = selected ? '#e8a100' : '#b9a06a';
  ctx.lineWidth = selected ? 3 : 1.5;
  roundRect(ctx, x, y, 108, 64, 8);
  ctx.fill();
  ctx.stroke();
  // A little sprout mark on the packet.
  ctx.fillStyle = crop.color;
  ctx.beginPath();
  ctx.ellipse(x + 20, y + 22, 7, 11, -0.4, 0, Math.PI * 2);
  ctx.ellipse(x + 30, y + 22, 7, 11, 0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = crop.fruit;
  ctx.beginPath();
  ctx.arc(x + 25, y + 16, 5, 0, Math.PI * 2);
  ctx.fill();
  text(ctx, crop.name, x + 40, y + 18, 11, '#4a3b1e');
  text(ctx, `x${count}`, x + 44, y + 38, 15, '#2b2113', 'left', '800');
  text(ctx, `${crop.key} · ${price}c`, x + 44, y + 54, 11, '#8a7a55');
}

function drawCrop(ctx, cx, cy, cropId, stage, growth, moisture) {
  const crop = CROPS[cropId];
  if (stage === 0) {
    // A seed mound: two little soil bumps with the seed just poking out.
    ctx.fillStyle = '#6b4a2b';
    ctx.beginPath();
    ctx.ellipse(cx, cy + 8, 16, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e8d9b0';
    ctx.beginPath();
    ctx.arc(cx, cy + 2, 4, 0, Math.PI * 2);
    ctx.fill();
    return;
  }
  // Stem grows with the stage; leaves spread wider as it matures.
  const height = stage === 1 ? 14 : stage === 2 ? 30 : 44;
  const sway = Math.sin((cy + growth * 40) * 0.05) * 2;
  ctx.strokeStyle = crop.color;
  ctx.lineWidth = stage === 1 ? 3 : 5;
  ctx.beginPath();
  ctx.moveTo(cx, cy + 10);
  ctx.quadraticCurveTo(cx + sway, cy - height / 2, cx + sway, cy - height);
  ctx.stroke();
  ctx.fillStyle = crop.color;
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.ellipse(cx + side * (8 + stage * 3), cy - height * 0.45, 9 + stage * 2, 5, side * 0.5, 0, Math.PI * 2);
    ctx.fill();
  }
  if (stage === 1) {
    ctx.beginPath();
    ctx.ellipse(cx - 6, cy - height, 7, 4, -0.5, 0, Math.PI * 2);
    ctx.ellipse(cx + 6, cy - height, 7, 4, 0.5, 0, Math.PI * 2);
    ctx.fill();
  }
  if (stage === 2) {
    // Buds: the promise of the fruit, not yet open.
    ctx.fillStyle = crop.fruit;
    ctx.beginPath();
    ctx.arc(cx + sway, cy - height - 4, 5, 0, Math.PI * 2);
    ctx.fill();
  }
  if (stage === 3) {
    // The ripe fruit: unmistakable, and it bobs to say "pick me".
    const bob = Math.sin(Date.now() / 300 + cx) * 1.5;
    ctx.fillStyle = crop.fruit;
    if (cropId === 'sunpetal') {
      for (let petal = 0; petal < 8; petal += 1) {
        const angle = (petal / 8) * Math.PI * 2;
        ctx.beginPath();
        ctx.ellipse(cx + sway + Math.cos(angle) * 11, cy - height - 6 + bob + Math.sin(angle) * 11, 6, 9, angle, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#8a5a00';
      ctx.beginPath();
      ctx.arc(cx + sway, cy - height - 6 + bob, 7, 0, Math.PI * 2);
      ctx.fill();
    } else if (cropId === 'moonmelon') {
      ctx.beginPath();
      ctx.ellipse(cx + sway, cy - height - 2 + bob, 13, 11, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#1d7a4c';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cx + sway - 8, cy - height - 10 + bob);
      ctx.quadraticCurveTo(cx + sway, cy - height - 2 + bob, cx + sway + 8, cy - height - 10 + bob);
      ctx.stroke();
    } else if (cropId === 'starberry') {
      for (const [dx, dy] of [[-10, -4], [10, -8], [0, 2]]) {
        ctx.beginPath();
        ctx.arc(cx + sway + dx, cy - height + dy + bob, 6, 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      // Peapod: two pods hanging off the stem.
      ctx.fillStyle = '#5da244';
      for (const dx of [-9, 9]) {
        roundRect(ctx, cx + sway + dx - 4, cy - height - 2 + bob, 8, 18, 4);
        ctx.fill();
      }
    }
  }
  if (moisture <= 0 && stage < 3) {
    // Thirsty soil: a small dry crack mark above the plant.
    ctx.strokeStyle = '#a9803e';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx - 6, cy + 14);
    ctx.lineTo(cx, cy + 20);
    ctx.lineTo(cx + 6, cy + 14);
    ctx.stroke();
  }
}

function drawBed(ctx, index, plot, hover) {
  const centre = plotCentre(index);
  const x = centre.x - PLOTS.w / 2;
  const y = centre.y - PLOTS.h / 2;
  // The bed: dark tilled soil with furrow lines; wet soil is darker.
  ctx.fillStyle = plot.moisture > 0 ? '#5a3d24' : '#7a5233';
  roundRect(ctx, x, y, PLOTS.w, PLOTS.h, 10);
  ctx.fill();
  ctx.strokeStyle = '#4a2f1c';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.strokeStyle = plot.moisture > 0 ? '#4a3018' : '#8a613c';
  ctx.lineWidth = 1.5;
  for (let row = 1; row <= 3; row += 1) {
    const fy = y + (row * PLOTS.h) / 4;
    ctx.beginPath();
    ctx.moveTo(x + 8, fy);
    ctx.lineTo(x + PLOTS.w - 8, fy);
    ctx.stroke();
  }
  if (plot.weed) {
    // A weed: grey-green spiky tuft, clearly not a crop.
    ctx.strokeStyle = '#7a8a5a';
    ctx.lineWidth = 3;
    for (const dx of [-14, -4, 6, 16]) {
      ctx.beginPath();
      ctx.moveTo(centre.x + dx, centre.y + 16);
      ctx.quadraticCurveTo(centre.x + dx + 4, centre.y - 8, centre.x + dx + 10, centre.y - 18);
      ctx.stroke();
    }
    text(ctx, 'WEED', centre.x, centre.y + 34, 11, '#e8e0c8', 'center', '800');
  } else if (plot.crop) {
    drawCrop(ctx, centre.x, centre.y + 6, plot.crop, plot.stage, plot.growth, plot.moisture);
    if (plot.stage === 3) {
      // Ripe: a soft golden glow and a pick-me label.
      ctx.fillStyle = 'rgba(255, 214, 64, 0.25)';
      ctx.beginPath();
      ctx.arc(centre.x, centre.y - 10, 34, 0, Math.PI * 2);
      ctx.fill();
      text(ctx, 'RIPE!', centre.x, centre.y + 36, 12, '#ffe066', 'center', '800');
    } else if (plot.moisture <= 0) {
      text(ctx, 'thirsty', centre.x, centre.y + 36, 11, '#ffd9a0', 'center');
    }
  }
  if (hover) {
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3;
    roundRect(ctx, x - 3, y - 3, PLOTS.w + 6, PLOTS.h + 6, 12);
    ctx.stroke();
  }
}

function drawGardener(ctx, gardener, watering) {
  const { x, y } = gardener;
  // Shadow.
  ctx.fillStyle = 'rgba(0, 0, 0, 0.18)';
  ctx.beginPath();
  ctx.ellipse(x, y + 26, 22, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  // Body: a green apron over a cream shirt.
  ctx.fillStyle = '#f2e6c9';
  roundRect(ctx, x - 13, y - 8, 26, 30, 8);
  ctx.fill();
  ctx.fillStyle = '#4a7c3a';
  roundRect(ctx, x - 13, y + 2, 26, 20, 6);
  ctx.fill();
  // Head and straw hat.
  ctx.fillStyle = '#f2c89b';
  ctx.beginPath();
  ctx.arc(x, y - 16, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8c15a';
  ctx.beginPath();
  ctx.ellipse(x, y - 22, 20, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d9a83b';
  ctx.beginPath();
  ctx.arc(x, y - 24, 9, Math.PI, 0);
  ctx.fill();
  // The watering can, always in hand: tin blue, spout pointing down-right.
  ctx.fillStyle = '#5b8dbf';
  roundRect(ctx, x + 12, y - 6, 16, 14, 3);
  ctx.fill();
  ctx.strokeStyle = '#5b8dbf';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x + 26, y - 2);
  ctx.lineTo(x + 38, y + 8);
  ctx.stroke();
  ctx.fillStyle = '#7fb2d9';
  ctx.beginPath();
  ctx.arc(x + 39, y + 9, 4, 0, Math.PI * 2);
  ctx.fill();
  if (watering > 0) {
    ctx.strokeStyle = '#7fc4e8';
    ctx.lineWidth = 2;
    for (let i = 0; i < 5; i += 1) {
      const dx = 42 + i * 5;
      const dy = 14 + ((i * 7) % 18);
      ctx.beginPath();
      ctx.moveTo(x + dx, y + dy);
      ctx.lineTo(x + dx + 2, y + dy + 8);
      ctx.stroke();
    }
  }
}

function drawPondAndShed(ctx) {
  // The pond: where the can is refilled.
  ctx.fillStyle = '#6fb7d9';
  ctx.beginPath();
  ctx.ellipse(POND.x + POND.w / 2, POND.y + POND.h / 2, POND.w / 2, POND.h / 2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#8fd0e8';
  ctx.beginPath();
  ctx.ellipse(POND.x + POND.w / 2 - 14, POND.y + POND.h / 2 - 10, POND.w / 4, POND.h / 4, 0, 0, Math.PI * 2);
  ctx.fill();
  text(ctx, 'POND — refill can (E)', POND.x + POND.w / 2, POND.y + POND.h + 16, 12, '#2b5a73', 'center');
  // The shed: a quiet corner of the garden.
  ctx.fillStyle = '#a9713f';
  roundRect(ctx, SHED.x, SHED.y, SHED.w, SHED.h, 8);
  ctx.fill();
  ctx.fillStyle = '#7a4a26';
  ctx.beginPath();
  ctx.moveTo(SHED.x - 8, SHED.y + 34);
  ctx.lineTo(SHED.x + SHED.w / 2, SHED.y - 18);
  ctx.lineTo(SHED.x + SHED.w + 8, SHED.y + 34);
  ctx.closePath();
  ctx.fill();
  text(ctx, 'SHED', SHED.x + SHED.w / 2, SHED.y + 70, 14, '#ffe9c4', 'center', '800');
  text(ctx, 'seeds sleep here', SHED.x + SHED.w / 2, SHED.y + 92, 11, '#ffe9c4', 'center');
}

function drawCalendar(ctx, day, seasonDayNumber, seasonName, seasonColor) {
  // The season's calendar: seven day cells, today filled in, past days ticked.
  const x = 330;
  const y = 14;
  ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
  roundRect(ctx, x, y, 620, 52, 10);
  ctx.fill();
  ctx.strokeStyle = '#c9b98a';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  text(ctx, `${seasonName} · Day ${seasonDayNumber} of ${DAYS_PER_SEASON}`, x + 14, y + 26, 14, '#4a3b1e', 'left', '800');
  text(ctx, `Season day ${seasonDayNumber}`, x + 14, y + 44, 11, '#8a7a55');
  for (let i = 0; i < DAYS_PER_SEASON; i += 1) {
    const cellX = x + 300 + i * 42;
    const isToday = i === seasonDayNumber - 1;
    const isPast = i < seasonDayNumber - 1;
    ctx.fillStyle = isToday ? seasonColor : isPast ? '#d8e8c8' : '#f2ecd8';
    ctx.strokeStyle = isToday ? '#ffffff' : '#c9b98a';
    ctx.lineWidth = isToday ? 3 : 1;
    roundRect(ctx, cellX, y + 10, 36, 32, 6);
    ctx.fill();
    ctx.stroke();
    text(ctx, String(i + 1), cellX + 18, y + 27, 13, isToday ? '#ffffff' : '#4a3b1e', 'center', '800');
    if (isPast) text(ctx, '✓', cellX + 18, y + 27, 11, '#5a8a3a', 'center', '800');
  }
  void day;
}

function drawHud(ctx, world, screen) {
  const state = world.state;
  // Top bar.
  ctx.fillStyle = 'rgba(43, 33, 19, 0.92)';
  ctx.fillRect(0, 0, VIEW.width, 80);
  text(ctx, '☀ Sunpetal Acres', 20, 30, 22, '#ffe9a8', 'left', '800');
  text(ctx, `Day ${state.day} · ${world.season().name}`, 20, 56, 13, '#d8cba8');
  drawCalendar(ctx, state.day, world.seasonDay(), world.season().name, world.season().color);
  // Coins and the goal.
  text(ctx, `🪙 ${state.coins} coins`, 990, 30, 20, '#ffd93b', 'left', '800');
  text(ctx, `goal ${WIN_COINS} · sold ${state.sold}`, 990, 56, 12, '#d8cba8');
  // The day's progress bar.
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  roundRect(ctx, 20, 72, 200, 5, 2);
  ctx.fill();
  ctx.fillStyle = '#ffd93b';
  roundRect(ctx, 20, 72, 200 * Math.min(1, state.dayTime / DAY_SECONDS), 5, 2);
  ctx.fill();

  // Bottom bar: seed inventory, harvest inventory, the can, and the buttons.
  ctx.fillStyle = 'rgba(43, 33, 19, 0.92)';
  ctx.fillRect(0, VIEW.height - 96, VIEW.width, 96);
  text(ctx, 'SEEDS — click or press 1–4, B buys one', 20, VIEW.height - 78, 11, '#d8cba8', 'left', '800');
  CROP_IDS.forEach((id, i) => {
    drawSeedPacket(ctx, 20 + i * 118, VIEW.height - 68, id, state.seeds[id], state.selected === id, CROPS[id].seedPrice);
  });
  // Harvest inventory.
  const hx = 520;
  text(ctx, 'HARVEST', hx, VIEW.height - 78, 11, '#d8cba8', 'left', '800');
  CROP_IDS.forEach((id, i) => {
    const x = hx + i * 92;
    ctx.fillStyle = '#ffffff';
    roundRect(ctx, x, VIEW.height - 68, 82, 64, 8);
    ctx.fill();
    ctx.fillStyle = CROPS[id].fruit;
    ctx.beginPath();
    ctx.arc(x + 16, VIEW.height - 40, 8, 0, Math.PI * 2);
    ctx.fill();
    text(ctx, CROPS[id].name, x + 24, VIEW.height - 48, 9, '#4a3b1e');
    text(ctx, `x${state.harvest[id]}`, x + 30, VIEW.height - 28, 14, '#2b2113', 'left', '800');
    const price = world.sellPrice(id);
    text(ctx, `${price}c${id === world.seasonBonusCrop() ? ' ×2!' : ''}`, x + 30, VIEW.height - 12, 10, id === world.seasonBonusCrop() ? '#c65d00' : '#8a7a55');
  });
  // The watering can gauge.
  const cx = 920;
  text(ctx, 'WATER CAN', cx, VIEW.height - 78, 11, '#d8cba8', 'left', '800');
  ctx.fillStyle = '#ffffff';
  roundRect(ctx, cx, VIEW.height - 68, 120, 20, 6);
  ctx.fill();
  ctx.fillStyle = '#5b8dbf';
  roundRect(ctx, cx + 2, VIEW.height - 66, 116 * (state.can / 10), 16, 5);
  ctx.fill();
  text(ctx, `${state.can}/10`, cx + 60, VIEW.height - 58, 12, '#2b2113', 'center', '800');
  text(ctx, 'refill at the pond', cx, VIEW.height - 36, 11, '#d8cba8');
  // Buttons: Sell and Sleep, side by side at the right end of the bar.
  const buttons = [
    { label: 'SELL (X)', x: 1055, w: 95 },
    { label: 'SLEEP (N)', x: 1158, w: 108 },
  ];
  for (const button of buttons) {
    ctx.fillStyle = '#e8a100';
    roundRect(ctx, button.x, VIEW.height - 68, button.w, 30, 8);
    ctx.fill();
    text(ctx, button.label, button.x + button.w / 2, VIEW.height - 53, 13, '#2b2113', 'center', '800');
  }
  text(ctx, 'E work · WASD walk · click a bed · P pause', 1055, VIEW.height - 20, 10, '#d8cba8', 'left');
  void screen;
}

function drawOverlay(ctx, title, lines, hint) {
  ctx.fillStyle = 'rgba(20, 16, 8, 0.72)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.fillStyle = '#fff8e0';
  roundRect(ctx, 340, 150, 600, 440, 16);
  ctx.fill();
  ctx.strokeStyle = '#c9a227';
  ctx.lineWidth = 3;
  ctx.stroke();
  text(ctx, title, 640, 200, 34, '#4a3b1e', 'center', '800');
  lines.forEach((line, i) => {
    text(ctx, line, 640, 260 + i * 30, 16, '#4a3b1e', 'center');
  });
  text(ctx, hint, 640, 540, 15, '#8a6d1f', 'center', '800');
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  const scale = () => {
    const rect = canvas.getBoundingClientRect();
    return { x: canvas.width / rect.width, y: canvas.height / rect.height };
  };

  function draw(world, screen, best) {
    const state = world.state;
    const season = world.season();
    // Sky and lawn in this season's palette.
    ctx.fillStyle = season.sky;
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    ctx.fillStyle = season.ground;
    ctx.fillRect(0, 80, VIEW.width, VIEW.height - 176);
    // A dirt path down the middle of the beds.
    ctx.fillStyle = '#c9a86a';
    ctx.fillRect(0, 590, VIEW.width, 40);
    // Soft sun and drifting clouds.
    ctx.fillStyle = '#fff3b0';
    ctx.beginPath();
    ctx.arc(1180, 130, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    for (const [cx, cy] of [[200, 130], [560, 110], [900, 150]]) {
      ctx.beginPath();
      ctx.ellipse(cx, cy, 46, 16, 0, 0, Math.PI * 2);
      ctx.ellipse(cx + 30, cy + 6, 34, 12, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    if (world.seasonIndex() === 3) {
      // Winter: a dusting of snow on the lawn.
      ctx.fillStyle = 'rgba(255,255,255,0.55)';
      for (let i = 0; i < 40; i += 1) {
        const sx = (i * 97) % VIEW.width;
        const sy = 100 + ((i * 61) % 480);
        ctx.beginPath();
        ctx.arc(sx, sy, 3, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    drawPondAndShed(ctx);
    for (let index = 0; index < state.plots.length; index += 1) {
      drawBed(ctx, index, state.plots[index], false);
    }
    drawGardener(ctx, state.gardener, state.watering);
    // Water droplets in flight.
    ctx.fillStyle = '#7fc4e8';
    for (const drop of state.droplets) {
      ctx.beginPath();
      ctx.arc(drop.x, drop.y, 3, 0, Math.PI * 2);
      ctx.fill();
    }
    drawHud(ctx, world, screen);
    // The message toast (font set before measuring, so the text fits its box).
    if (state.message && state.messageTime > 0) {
      ctx.font = `600 14px ${FONT}`;
      const w = ctx.measureText(state.message).width + 32;
      ctx.fillStyle = 'rgba(20, 16, 8, 0.85)';
      roundRect(ctx, (VIEW.width - w) / 2, 92, w, 34, 8);
      ctx.fill();
      text(ctx, state.message, VIEW.width / 2, 110, 14, '#ffe9a8', 'center');
    }
    if (screen === SCREEN_TITLE) {
      drawOverlay(ctx, '☀ Sunpetal Acres', [
        'Your own little garden, four seasons long.',
        'Plant seeds, keep the soil wet, harvest ripe crops,',
        'and sell them when the season pays double.',
        '',
        'WASD / arrows to walk · E to plant, water and harvest',
        '1–4 pick a seed · B buy seeds · X sell · N sleep',
        'Click a bed to walk over and work it.',
        '',
        `Earn ${WIN_COINS} coins to win the season. Best so far: ${best} coins.`,
      ], 'Press Enter or click to start gardening');
    } else if (screen === SCREEN_PAUSED) {
      drawOverlay(ctx, 'Paused', ['The garden waits for you.', '', 'The crops keep their moisture while you rest.'], 'Press P or click to keep gardening');
    } else if (screen === SCREEN_WIN) {
      drawOverlay(ctx, '🏆 Season Won!', [
        `You earned ${state.coins} coins — the garden is thriving!`,
        `${state.harvested} crops harvested, ${state.watered} waterings, ${state.planted} seeds planted.`,
        '',
        'Keep playing: a new season is already on its way.',
      ], 'Press Enter to keep gardening');
    }
  }

  return { draw, scale };
}
