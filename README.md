[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/giandisruw/best-gardening-game-20261201-2200/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/giandisruw/best-gardening-game-20261201-2200/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

# Sunpetal Acres

A complete, original gardening game that runs offline in a desktop browser
from its own files — no network, no libraries, no build step.

You tend your own little garden across four seasons. Plant seeds in fifteen
beds, keep the soil wet with your watering can, pull the weeds that sneak in,
harvest ripe crops and sell them when the season pays double. Peapods sprout
fast and pay a little, Sunpetals bloom for spring, Moonmelons are slow and
heavy and worth the wait in summer, and Starberries ripen as autumn turns.
A day lasts 75 seconds — or ends early when you sleep — and the season's
calendar on screen always shows which day you're on and which crop the
market loves this season. Earn 500 coins to win the season, then keep
gardening into the next one.

## How to play

Open `game/index.html` in desktop Chrome (or serve `game/` with any static
server). Keyboard and mouse both work:

| Action | Keys / mouse |
|---|---|
| Walk the gardener | WASD or arrow keys, or click the lawn to walk there |
| Work a bed (plant / water / harvest) | E near a bed, or click the bed to walk over and work it |
| Pick a seed | 1–4, or click its packet in the seed inventory |
| Buy one seed of the selected kind | B (or click a packet, then B) |
| Refill the watering can | Walk to the pond and press E, or click the pond |
| Sell all harvested crops | X, or the SELL button |
| Sleep — end the day early | N, or the SLEEP button |
| Pause / mute | P / M |

A bed shows its crop at every stage: seed mound, sprout, growing plant with
buds, and the ripe fruit — Peapod pods, a Sunpetal flower, a Moonmelon, or
Starberries — glowing gold when ready to pick. Dry soil stops growth, so a
thirsty bed says so. The can holds 10 waterings; the pond refills it free.

## Seasons and prices

- **Spring** — Sunpetal pays double (18 → 36 coins)
- **Summer** — Moonmelon pays double (38 → 76 coins)
- **Autumn** — Starberry pays double (26 → 52 coins)
- **Winter** — Peapod pays double (9 → 18 coins); growth runs at half speed

Each season is 7 days. Weeds sprout in empty beds overnight — pull them out
with E before planting there.

## Sound

All sound is synthesized live with WebAudio — plant pops, water trickles,
harvest chimes and a little win fanfare. No audio files. Press M to mute.

## Layout

- `main.ts` — the hand-in program: copies `game/` and `screenshots/` to
  `/output` and writes `dossier.json` (run with `MAKEFUN_OUTPUT_DIR=out` outside
  the grader)
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged
- `game/index.html` — the page; `game/src/` holds the game, one job per file:
  `config.js` (tuning, crops, seasons, layout), `garden.js` (the rules),
  `render.js` (all drawing), `audio.js` (synthesized sound), `input.js`
  (keyboard and mouse), `shots.js` (staged screenshot scenes), `random.js`
  (seeded random), `main.js` (the frame loop and wiring)
- `screenshots/` — real renders of the game's own code in a headless browser
- `?shot=cover|summer|autumn|winter` stages a fixed scene for screenshots

## License

MIT — see `LICENSE`.

---

Built for the make.fun bounty "Make the best gardening game".
https://make.fun/?ref=0txwmf1m
