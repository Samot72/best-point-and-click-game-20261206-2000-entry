[![best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/Samot72/best-point-and-click-game-20261206-2000-entry/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/Samot72/best-point-and-click-game-20261206-2000-entry/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)

# Mira and the Last Lantern

An original point-and-click game for the [make.fun bounty “Make the best point and click game”](https://make.fun/bounty/best-point-and-click-game-20261206-2000).

Mira, a lighthouse keeper's apprentice, spends a storm night in her grandmother's attic workshop. The harbor is black, the ships cannot find it, and the only light is the brass lantern — dry, locked away behind a puzzle. Light it before the storm breaks.

## How to play

Open `game/index.html` in a desktop browser (or `node serve.ts` and open http://localhost:8080). No network request, no build step — every file the game loads lives under `game/`.

- **Click** the glowing hotspots: the bookshelf, the sea chest, Biscuit the cat, the brass lantern, the round window, and Mira herself.
- **Use inventory items**: click an item in the inventory strip (or press `1`, `2`, `3`) to take it in hand, then click the hotspot it belongs to. The key opens the chest, the oil fills the lantern, the matches light it.
- **Keyboard**: `Tab` cycles hotspots, `Enter` uses one, `H` hints at the next step, `Esc` puts an item away, `R` restarts the night.
- **Win**: light the lantern, then open the round window and show the light to the storm.

## The puzzle

Key → chest → lantern oil → lantern → matches → lit lantern → window. Biscuit the cat remembers what you did and hints at the next step; the bookshelf holds Grandmother's note with the whole order, if you read it.

## Files

- `game/index.html` + `game/src/` — the whole game, hand-drawn on one canvas (config, state, world/puzzle, render, input, sound, screenshot presets, main).
- `screenshots/` — three real renders of the game's own code: the attic at dusk, the puzzle mid-way, the lit harbor.
- `main.ts` — the hand-in program: copies `game/` and `screenshots/` to `/output` and writes `dossier.json` with the vendored make.fun library.
- `vendor/makefun-game.ts` — the kit's library, unchanged.
- `serve.ts` — a tiny static server for local play-testing.

## License

MIT — see `LICENSE`.
