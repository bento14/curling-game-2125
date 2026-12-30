# Button & Broom — Harborlight Curling

[![make.fun · best-curling-game-20261228-2125](https://make.fun/badge/best-curling-game-20261228-2125.svg)](https://make.fun/bounty/best-curling-game-20261228-2125?utm_source=github&utm_medium=readme&utm_campaign=best-curling-game-20261228-2125)
[![rank](https://make.fun/badge/best-curling-game-20261228-2125/bento14/curling-game-2125/rank.svg)](https://make.fun/bounty/best-curling-game-20261228-2125/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-curling-game-20261228-2125)
[![reward](https://make.fun/badge/best-curling-game-20261228-2125/bento14/curling-game-2125/reward.svg)](https://make.fun/bounty/best-curling-game-20261228-2125?utm_source=github&utm_medium=readme&utm_campaign=best-curling-game-20261228-2125)

![JavaScript](https://img.shields.io/badge/javascript-ES%20modules-yellow)
![Canvas](https://img.shields.io/badge/render-canvas%202D-blue)
![Offline](https://img.shields.io/badge/network-none-green)
![License](https://img.shields.io/badge/license-MIT-green)

A complete, original curling game that runs offline in a desktop browser from
static files. You skip **Ember** against the **Frost** AI skip on the
Harborlight sheet — a top-down arena with a crowd in the stands, bunting,
sponsor boards, lanterns and pine boards around floodlit pebbled ice, the
house, hog lines and a free guard zone. The curlers are on the ice with you:
two sweepers run with every stone, the defending skip stands in the house
holding the broom target, the thrower lunges out of the hack, and a
broadcast callout names each shot in flight while counting stones show their
measured distance to the button.

## Play

Open `game/index.html` through any static server:

```sh
python3 -m http.server 8080
# then visit http://localhost:8080/game/
```

- **Mouse** aims, **wheel / W-S** sets the weight (guard → draw → hit & roll →
  takeout → peel), **Q/E** chooses in-turn or out-turn.
- **SPACE / click** delivers; then **hold** to sweep — sweeping polishes the
  ice, cuts friction, straightens the curl and leaves a brush trail.
- **1 / 2 / 3** call a draw, guard or takeout preset; **A/D** fine-aims.
- **H** help, **M** mute, **R** restart, **F** on the title screen changes
  match length (2/4/6 ends).

## The game

- 8 stones per team per end, alternating; the **hammer** team throws last and
  scoring hands the hammer over. A blank end keeps it. Tied matches go to an
  extra end.
- Stones slide with fixed-timestep physics: late curl as they slow, elastic
  granite collisions with spin transfer, hog-line and free-guard-zone rules.
- Only the team holding shot rock scores, one point per stone closer than the
  opponent's best — the HUD always shows **END, HAMMER and SCORE**, stones in
  hand, who is lying what, and the called shot.
- The Frost skip reads the house, calls draw/guard/freeze/takeout/peel, and
  searches aim, weight and turn by simulating candidates on the same ice.
- Procedural sound (granite clack, slide rumble, brush, harbor bell), no audio
  files, no network requests, no libraries.

## Source layout

`game/src/` splits one job per file: `sheet-geometry`, `stone-physics`,
`curl-and-sweep`, `curlers` (the people on the ice), `scoring-hammer`,
`ai-skip`, `match-state`, `input-actions`, `render-rink`, `hud-scoreboard`,
`overlays`, `sound-rink`, `screenshot-scenes`, `main`.

A make.fun bounty entry: https://make.fun/bounty/best-curling-game-20261228-2125
