# Concepts compared + 3x analysis / 3x file review (MAXIMAL gate)

Bounty: best-curling-game-20261228-2125 — $100, paid 50. Judge criteria in order:
(1) complete curling shown in screenshots: top-down sheet, house, stones of both
teams, brush trail, end/hammer/score on screen; (2) fun/depth: believable curl,
takeouts + draws, hammer advantage; (3) feel: weight matches shot, sweeping bends
the line; (4) look/originality; (5) source structure in the outline.
Judge view = contact sheet (cover 768x480, rest small) + short source outline.

## Concepts
- A. Vertical full sheet, camera follows stone, house inset. Rejected: house is
  small in the cover shot; criterion 1 wants the house readable at a glance.
- B. **Chosen:** horizontal full sheet, hack left, house right, whole end always
  visible; big house, both teams, brush trail and HUD in every screenshot.
  Original Harborlight club identity (lanterns, pines, Ember vs Frost).
- C. Isometric/3D rink. Rejected: criterion says "seen from above"; 3D risks
  readability and physics clarity for no judging gain.

## 3x analysis
1. Criteria/judge: cover shot stages a sweeping draw mid-end — house with both
   teams, guard, brush trail + sweepers, END 3/4, HAMMER: EMBER, score 3-2.
   Aim shot shows trajectory preview + named weight zones; takeout shot shows
   impact ripples + trail; end shot shows scoring summary over the house.
2. Winning pattern/differentiation: most entries will be a stone, a target and
   a score. Depth here is real and named in the outline: hammer/blank/steal,
   free guard zone, hog line, AI skip that simulates candidate shots, sweeping
   that measurably changes friction/curl, weight zones matching shot calls.
3. Weaknesses found + fixed: curl initially too strong for presets (aim now
   compensates wide, preview shows true path); guard weight stopped short of
   the FGZ (348 -> 358, verified stop 899px in zone); draw preset verified
   stopping 28px off the button; AI search timed at ~150ms, then densified.

## 3x file review
1. Compliance: static game/ only, no network references (grep: no http in game/),
   vendor/makefun-game.ts byte-identical to kit (sha256 checked), LICENSE MIT,
   4 screenshots 1280x720 JPEG under 256 KiB, main.ts copies game/+screenshots/
   and writes dossier via buildDossier.
2. Entry files: index.html loads one module; 13 source files, one job each,
   function names describe curling actions for the judge outline.
3. Package: README with badges, LICENSE, CANDIDATES.md; screenshots are real
   headless-Chrome renders of staged game state (?shot= scenes), unedited.

## Verification
- node --check passes on every game/src/*.js.
- Physics probes: draw/guard/takeout stops, takeout removes shot rock and the
  thrown stone stays; scoring/blank/steal logic unit-checked in Node.
- Screenshots eyeballed at full size and contact-sheet size before push.

## v2 upgrade (round 1 rank 2469, far outside paid 50 — judge-visible rebuild)
Directions compared: (A) bigger stones/house only — helps readability but the
sheet still reads empty; (B) arena + people (crowd, bunting, sponsor boards,
sweepers/skip/thrower as curlers) — completeness the judge can see;
(C) broadcast shot callouts + measured distance-to-button labels;
(D) denser staged scenes (10-11 stones, takeout closer to impact).
Chosen: B+C+D with A's bolder stones/house, physics and rules untouched.
3x analysis: (1) criteria — sheet/house/both teams/brush trail/end/hammer/
score now joined by people, crowd and a named shot in every frame;
(2) differentiation — a living arena and measured counting stones vs the
usual lone-stone-on-ice; (3) weaknesses fixed — pale empty ice, popsicle
brooms, no players, end panel hiding the house.
3x file review: compliance (static, no network, vendor unchanged), entry
files (new curlers.js one job, node --check clean), package (README/badges,
4 fresh real renders, blind A/B vs v1 before submit).
