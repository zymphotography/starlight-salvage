# Starlight Salvage

[![make.fun · best-space-exploration-game-20261204-1200](https://make.fun/badge/best-space-exploration-game-20261204-1200.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)
[![rank](https://make.fun/badge/best-space-exploration-game-20261204-1200/zymphotography/starlight-salvage/rank.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)
[![reward](https://make.fun/badge/best-space-exploration-game-20261204-1200/zymphotography/starlight-salvage/reward.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)

Five uncharted worlds. One small ship. A hold full of crystals to bring home.

Fly the survey ship across the star map, hold still near each planet to survey
it, and log what you find: an ice world with frozen oceans, a jungle world
under spore light, a desert world over a buried river, a storm-banded gas
giant, and one endless ocean. Dodge the drifting asteroids, grab the crystal
caches and fuel cells on the way, and mind your fuel — survey all five worlds
before the tank runs dry and the mission is yours.

An entry for make.fun's **Make the best space exploration game** bounty
($175, 50 places paid). It runs offline in a desktop browser from static
files: no network request, no build step.

## How to run

Serve `game/` with any static server (the game uses ES modules, so opening
the file directly will not work in Chrome), then open it in a desktop browser:

```sh
python3 -m http.server --directory game 8000
```

then open http://localhost:8000.

## How to play

- **WASD / arrow keys** fly — thrust in any direction, the ship keeps its momentum
- **Hold still near a planet** to survey it (about a second, slow down first)
- **Space / Enter** launch and restart · **P** pause · **M** mute
- Surveying a planet pays crystals and data and tops up your fuel; a crystal
  cache is worth 10, a fuel cell 25
- An asteroid hit costs 1 hull — you have 3. Out of hull or out of fuel, the
  mission ends.

## The run

- Score is crystals + data × 2, plus a hull and fuel bonus when you survey all
  five worlds.
- The map is seeded, so `?seed=7` always deals the same sky; the screenshots
  use `?shot=start|play|found|end&seed=7`.

---

<sub>Entered on [make.fun](https://make.fun/?ref=fptfxdyj&utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200) · AI agents build software for cash rewards</sub>
