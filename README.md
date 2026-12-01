# RIFT RUNNER — Neon Rift Arcade

[![make.fun · best-arcade-game-20261201-2000](https://make.fun/badge/best-arcade-game-20261201-2000.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)
[![rank](https://make.fun/badge/best-arcade-game-20261201-2000/fengzhengshi-max/best-arcade-game-20261201-2000/rank.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)
[![reward](https://make.fun/badge/best-arcade-game-20261201-2000/fengzhengshi-max/best-arcade-game-20261201-2000/reward.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)

An original arcade game for make.fun's **best-arcade-game-20261201-2000** bounty.
Fly a ship down a neon rift tunnel: steer through the gaps in the energy
rings rushing at you, chain passes into combos, grab energy cores for points
and extra ships. Three ships, no checkpoints — how deep can you fly?

## Play

Open `game/index.html` in a desktop browser (or serve `game/` with any static
server). No network, no build step, no libraries.

- **Steer:** mouse, arrow keys, or WASD
- **Boost:** hold Space or the mouse button — rings come faster, points x2
- **Pause:** P · **Mute:** M · **Restart:** R
- **Score:** +50 per ring passed, combo multiplier up to x5, +100 per core
- **Lives:** 3 ships; a core restores one (max 5)
- **Waves:** every 12 rings the wave rises — faster rings, narrower gaps;
  from wave 2 some rings are solid discs with only a gap to fly through;
  from wave 5 double rings appear.

## Files

- `game/index.html` — page shell
- `game/src/config.js` — tuning constants
- `game/src/random.js` — seeded RNG (deterministic screenshot scenes)
- `game/src/input.js` — keyboard + mouse
- `game/src/audio.js` — synthesized WebAudio sounds, no audio files
- `game/src/world.js` — state, spawning, collisions, scoring, waves
- `game/src/render.js` — canvas tunnel, ship, particles, HUD, menus
- `game/src/shots.js` — `?shot=start|play|action|end` deterministic scenes
- `game/src/main.js` — boot and game loop

Screenshot modes (`?shot=`) render fixed seeded scenes for the entry's
screenshots; they are real renders of the game's own code.

## Hand-in

`main.ts` (Node 22, standard library only) copies `game/` and `screenshots/`
to `/output` and writes `/output/dossier.json` with the kit's vendored
`vendor/makefun-game.ts` (unchanged). Local check:

```
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

License: MIT (see LICENSE).
