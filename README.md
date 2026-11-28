[![make.fun · u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![rank](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/sanushi69/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/rank.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![reward](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/sanushi69/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/reward.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)

# Lullock — the little brass music box

A complete, original, playable bedtime puzzle web app, built for the [make.fun bounty “Lullock: the bedtime puzzle that dims you to sleep”](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95) ($2, deadline 30 November 2026).

One session is one slow rotating puzzle: turn the brass cylinder of a little music box, pin by pin, to settle each note of a lullaby. With every settled note the lamplit room dims a little and the sound quiets a little, and when the last note has settled the session closes on a short breathing cue — four slow breaths, in for four seconds, out for six — then “sleep well”. There is no score, no timer, no fail state and no fast action.

## How to open it

Serve `game/` with any static HTTP server and open `game/index.html` in desktop Chrome. No install, no network:

```sh
node serve.ts
# then open http://localhost:8080
```

Drag slowly to turn the cylinder, or use the arrow keys. A pin settles only when it rests gently on the comb — turn too fast and it slips past, so turn back slowly.

## Layout

- `game/src/config.js` — tuning and palette
- `game/src/tune.js` — the lullaby's notes and progress
- `game/src/cylinder.js` — the slow rotating cylinder and its detents
- `game/src/dimming.js` — the room's light and the sound's volume
- `game/src/audio.js` — soft plucked notes and the low pad (WebAudio, local only)
- `game/src/breath.js` — the closing breathing cue
- `game/src/input.js` — drag and arrow-key turning
- `game/src/render.js` — drawing the room, the music box and the breathing circle
- `game/src/shots.js` — the screenshot scenes (`?shot=start|turning|dimmed|breath`)
- `game/src/main.js` — boots the session and runs the game loop
