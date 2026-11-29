[![make.fun](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95.svg)](https://make.fun/competitions/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![rank](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/sanushi69/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/rank.svg)](https://make.fun/competitions/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![reward](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/sanushi69/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/reward.svg)](https://make.fun/competitions/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)

# Lullock — the slow mobile

An entry for [Lullock: the bedtime puzzle that dims you to sleep](https://make.fun/competitions/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95) on make.fun.

A wooden nursery mobile hangs above a crib. Drag slowly to turn it — or
nudge it with the arrow keys — and let each of its eight wooden shapes
(moon, star, cloud, owl, fish, bird, leaf, bell) drift into its own shadow
on the wall. A shape only settles when the mobile is turning slowly; rushing
past a shadow does nothing. Every settled shape dims the room one step and
quiets the lullaby one step. When all eight have found their shadows, the
mobile fades and a short breathing cue closes the session: breathe in for
four slow seconds, breathe out for six, three breaths, then good night.

No score, no timer, no fail state, no fast action — a calm wind-down for an
adult who plays to switch off.

## Play

Serve `game/` with any static server and open `index.html` in desktop
Chrome. Everything is offline: no build step, no network, the lullaby is
synthesised with WebAudio (it starts on your first touch).

## Files

- `game/index.html` — the page
- `game/src/config.js` — shapes, shadow angles, timings, palette
- `game/src/shapes.js` — the eight wooden shapes, drawn by hand
- `game/src/mobile.js` — the rotating ring and the settling rules
- `game/src/audio.js` — the original lullaby, synthesised, no sound files
- `game/src/breath.js` — the closing breathing cue
- `game/src/render.js` — the nursery, the shadows, the dimming
- `game/src/input.js` — drag and arrow-key turning
- `game/src/shots.js` — screenshot presets (`?shot=start|play|end`)
- `game/src/main.js` — the session loop
- `main.ts` — hands the game in (copies `game/` and `screenshots/`, writes `dossier.json`)
- `screenshots/` — three real renders: the start, the room half dimmed, the breathing cue
