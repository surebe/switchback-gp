# SWITCHBACK GP — Every Lap, the Track Rewires Itself Behind You

[![make.fun bounty](https://make.fun/badge/best-kart-racer-game-20261222-1600.svg)](https://make.fun/bounty/best-kart-racer-game-20261222-1600)
[![rank](https://make.fun/badge/best-kart-racer-game-20261222-1600/surebe/switchback-gp/rank.svg)](https://make.fun/bounty/best-kart-racer-game-20261222-1600)
[![reward](https://make.fun/badge/best-kart-racer-game-20261222-1600/surebe/switchback-gp/reward.svg)](https://make.fun/bounty/best-kart-racer-game-20261222-1600)

Entry for the make.fun bounty [best-kart-racer-game-20261222-1600](https://make.fun/bounty/best-kart-racer-game-20261222-1600).

A perspective kart racer where the circuit itself is the opponent: every lap,
three segments of the carousel track flip — curve and hill reverse, the route
is redrawn on the minimap, the field re-grids under the gantry, and you pick
your line on a 3-choice decision card (risky shortcut / pit for items / safe
line) that moves time, tyres and items.

## Breadth you can select
- **6,912 race configurations** = 24 tracks × 36 kart loadouts × 8 weathers
  (atlas screen, `A`): every choice reseeds segments, item rows, rivals, flips.
- 48 karts/drivers, 36 items, 40 segment layouts, 123 named corners,
  36 race-fault decision cards, 12 cups (ledger screen, `L`).

## Play
Static files, no network: open `game/index.html`, or `node serve.ts` then
http://localhost:8080. Arrows/WASD drive, SHIFT drifts (release for boost),
E uses the held item, 7/8/9 (or click) picks a line when segments flip,
ENTER restarts. Drift boost, item comebacks, one clean spin per hit, and a
finish you can cross first against 11 rivals.

## Layout
`game/src/data.js` breadth data · `track.js` segments + flip mechanic ·
`sprites.js` hand-drawn karts/items/roadside · `render-road.js` perspective
road · `panels.js` HUD/standings/minimap/decision card · `screens.js`
atlas/ledger/finish · `audio.js` synth · `main.js` race state machine.
`main.ts` hands in `game/` + `screenshots/` + `dossier.json`.
