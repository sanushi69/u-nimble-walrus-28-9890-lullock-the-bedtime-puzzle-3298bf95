[![make.fun](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![rank](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/sanushi69/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/rank.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![build](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/sanushi69/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/build.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)

# Lullock: the lighthouse keeper

A bedtime puzzle that dims you to sleep — entry 3 for the [make.fun bounty](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95).

One slow session: turn the lighthouse lamp gently and rest its beam on each paper boat until it trusts the light and sails home. Each boat home dims the room a step and quiets the sea a step. When all eight boats are home the lamp goes dark, and a short breathing cue — three slow breaths in and out — closes the session.

No score, no timer, no fail state, no fast action.

## Play

Serve `game/` with any static server and open `index.html` in desktop Chrome:

```sh
node serve.ts
# then open http://localhost:8080
```

Drag slowly — or hold ← → — to turn the lamp. Rest the light on a boat for a moment to guide it home.

## Files

- `game/` — the game itself: `index.html` plus `src/` (config, random, world, input, audio, render, shots, main), one job per file.
- `main.ts` — hands the game in: copies `game/` and `screenshots/` to `/output` and writes `dossier.json`.
- `screenshots/` — four real renders of the game: the start, mid-session, nearly dark, and the breathing cue.
- `vendor/makefun-game.ts` — the dossier library from the bounty kit, unchanged.
