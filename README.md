# The Tideglass Conservatory

[![make.fun bounty](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/czs200000/escape-room-game-20261222/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/czs200000/escape-room-game-20261222/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600)

A point-and-click escape room in a single frame. Rain on the arched window, a
clock stopped at 4:15, a cat asleep on the rug — and an iron door with three
locks between you and the dawn.

Built for the make.fun bounty: https://make.fun/bounty/best-escape-room-game-20261221-1600

## The three locks

1. **The keypad safe** — its four digits are written in plain sight, circled
   twice in red on the wall's tide chart.
2. **The symbol-dial cabinet** — fern, moon, wave: the stained glass reads
   like a sentence, left to right. But the latch is seized until the brass
   orrery is wound with what the safe gives you.
3. **The iron door** — dead without power. Fit the glass fuse, hold the iron
   key, and turn.

The chain starts smaller: something brass is hidden in the fern pot, and the
desk drawer it opens holds a violet torch and a torn note that points at the
chart. Every clue answers the next lock; nothing needs brute force.

## How to play

- **Mouse**: click anything that catches your eye. Found objects land on the
  inventory shelf — click one to hold it, then click where it belongs; click a
  held object again to examine it.
- **Keyboard**: digits work the keypad, `H` asks for a hint (hints wake once
  the room has stalled), `J` opens the journal of clues found, `Esc` closes a
  close-up, `1`–`6` select inventory items, `R` restarts.
- The three lamps over the door are your progress: safe, dials, door.
  A clean escape takes about five minutes.

## Run it

Static files, no build step, no network:

```sh
node serve.ts          # then open http://localhost:8080
# or any static server pointed at game/
```

Hand-in check (copies `game/` + `screenshots/` and writes `dossier.json`):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

All art is canvas vector drawing and all sound is synthesised WebAudio
(rain, key turns, dial clicks, chimes) — there are no image or audio files.

## Layout

- `game/src/config.js` — room geometry, items, hotspots, lock answers
- `game/src/state.js` — game state, journal, puzzle-chain stage
- `game/src/puzzles.js` — the clue chain: every hotspot, keypad, dials, hints
- `game/src/render-room.js` — the one room, drawn in a single frame
- `game/src/render-ui.js` — inventory shelf, close-ups, title and dawn
- `game/src/input.js` — mouse + keyboard routing
- `game/src/audio.js` — synthesised rain and lock sounds
- `game/src/shots.js` — screenshot presets (`?shot=cover|keypad|dials|escape`)
