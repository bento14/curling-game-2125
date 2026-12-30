// Deterministic screenshot scenes (?shot=cover|aim|takeout|end): real game state
// staged through the same match/stone objects the live game uses, frozen so the
// maker's screenshots show the LANTERN STONE twist in every frame \u2014 gold stone
// in flight, gold armed at the hack, gold as takeout target, gold scoring 2 \u2014
// plus house, both teams, brush trail, end, hammer and score.
import { makeStone } from "./stone-physics.js";
import { layBrushTrail } from "./curl-and-sweep.js";

function place(match, team, x, y, angle = 0.6, lantern = false) {
  const stone = makeStone(team, x, y);
  stone.angle = angle; stone.thrown = true; stone.lantern = lantern;
  if (lantern) match.lanternUsed[team] = true;
  match.stones.push(stone);
  return stone;
}
function layTrail(trail, fromX, toX, bendY) {
  for (let x = fromX; x <= toX; x += 9) {
    const t = (x - fromX) / (toX - fromX);
    const ghost = { x, y: 386 + Math.sin(t * Math.PI) * bendY, vx: 300, vy: Math.cos(t * Math.PI) * bendY * 2.2 };
    layBrushTrail(trail, ghost, 1);
  }
}
function base(match, end, ember, frost, hammer) {
  match.end = end; match.totalEnds = 4; match.hammer = hammer;
  match.score = { ember, frost }; match.stones = [];
  match.thrown = { ember: 5, frost: 5 }; match.turn = "ember";
  match.lanternUsed = { ember: false, frost: false };
  match.endScores = [{ end: 1, scorer: "ember", points: 2, blank: false },
                     { end: 2, scorer: "frost", points: 2, blank: false }];
}

export function stageScreenshotScene(name, match, aim, trail, ripples) {
  if (name === "cover") {
    base(match, 3, 3, 2, "ember");
    place(match, "ember", 1022, 372, 0.4);           // shot rock on the button
    place(match, "frost", 1068, 408, 2.1, true);   // Frost gold, counting ×2
    place(match, "ember", 982, 430, 1.2);
    place(match, "frost", 952, 338, 2.8);
    place(match, "ember", 892, 386, 0.9);            // centre guard
    place(match, "frost", 884, 300, 1.7);
    place(match, "frost", 1010, 452, 0.2);
    place(match, "ember", 1092, 352, 2.4);
    place(match, "frost", 918, 462, 1.0);
    const moving = place(match, "ember", 742, 352, 1.1, true); // Ember gold in flight
    moving.vx = 315; moving.vy = 26; moving.spin = 1; moving.swept = true; moving.moving = true;
    match.thrown.ember = 6; match.phase = "sliding"; match.turn = "ember";
    match.message = "SWEEPING — hurry hard!";
    match.lastCall = "★ Ember lantern draw around the guard — gold counts DOUBLE";
    layTrail(trail, 320, 706, -34);
    return { frozen: true, sweeping: true, activeStone: moving };
  }
  if (name === "aim") {
    base(match, 2, 2, 2, "frost");
    place(match, "frost", 1044, 378, 2.4, true);   // Frost gold already counting
    place(match, "ember", 1004, 420, 0.8);
    place(match, "frost", 976, 344, 1.9);
    place(match, "ember", 896, 318, 0.3);
    place(match, "frost", 1086, 430, 1.5);
    place(match, "ember", 946, 452, 2.2);
    place(match, "frost", 900, 410, 0.7);
    match.phase = "aim"; match.turn = "ember";
    aim.speed = 398; aim.spin = 1; aim.angle = -0.018; aim.call = "DRAW"; aim.lantern = true;
    match.message = "★ LANTERN ARMED — draw the gold stone to the button for ×2";
    match.lastCall = "Called shot: DRAW (1) · GUARD (2) · TAKEOUT (3) · L lantern";
    return { frozen: true, sweeping: false, activeStone: null };
  }
  if (name === "takeout") {
    base(match, 4, 4, 3, "ember");
    place(match, "frost", 1036, 384, 2.2, true);   // Frost gold = shot rock, must go
    place(match, "ember", 1078, 428, 0.5);
    place(match, "frost", 986, 448, 1.4);
    place(match, "ember", 952, 296, 2.9);
    place(match, "frost", 1098, 330, 0.9);
    place(match, "ember", 1002, 478, 1.8);
    const moving = place(match, "ember", 958, 366, 0.2);
    moving.vx = 468; moving.vy = 34; moving.spin = -1; moving.swept = true; moving.moving = true;
    match.thrown.ember = 7; match.phase = "sliding"; match.turn = "ember";
    match.message = "TAKEOUT WEIGHT — remove the Frost ★ lantern!";
    match.lastCall = "Hit and roll: kill their gold ×2, stay counting";
    layTrail(trail, 430, 922, 24);
    ripples.push({ x: 1012, y: 380, life: 0.75 }, { x: 1012, y: 380, life: 0.45 });
    return { frozen: true, sweeping: true, activeStone: moving };
  }
  if (name === "end") {
    base(match, 3, 5, 2, "frost"); // 2 + lantern 3 = 5, shown after scoring
    place(match, "ember", 1026, 380, 0.4, true);   // Ember gold on the button
    place(match, "ember", 1062, 416, 1.1);
    place(match, "frost", 1096, 352, 2.6);
    place(match, "ember", 980, 436, 2.0);
    place(match, "frost", 944, 318, 1.5);
    match.thrown = { ember: 8, frost: 8 };
    match.endScores.push({ end: 3, scorer: "ember", points: 3, blank: false, lantern: true, headline: "★ LANTERN LIT — EMBER scores 3 (gold counts double)" });
    match.phase = "endSummary";
    match.message = "★ LANTERN LIT — EMBER scores 3 (gold counts double)";
    return { frozen: true, sweeping: false, activeStone: null };
  }
  return null;
}
