// Deterministic screenshot scenes (?shot=cover|aim|takeout|end): real game state
// staged through the same match/stone objects the live game uses, frozen so the
// maker's screenshots show mid-action curling — house, both teams, brush trail,
// end, hammer and score — exactly as a player would see it.
import { makeStone } from "./stone-physics.js";
import { layBrushTrail } from "./curl-and-sweep.js";

function place(match, team, x, y, angle = 0.6) {
  const stone = makeStone(team, x, y);
  stone.angle = angle; stone.thrown = true;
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
  match.endScores = [{ end: 1, scorer: "ember", points: 2, blank: false },
                     { end: 2, scorer: "frost", points: 2, blank: false }];
}

export function stageScreenshotScene(name, match, aim, trail, ripples) {
  if (name === "cover") {
    base(match, 3, 3, 2, "ember");
    place(match, "ember", 1022, 372, 0.4);           // shot rock on the button
    place(match, "frost", 1068, 408, 2.1);
    place(match, "ember", 982, 430, 1.2);
    place(match, "frost", 952, 338, 2.8);
    place(match, "ember", 892, 386, 0.9);            // centre guard
    place(match, "frost", 884, 300, 1.7);
    place(match, "frost", 1010, 452, 0.2);
    place(match, "ember", 1092, 352, 2.4);
    place(match, "frost", 918, 462, 1.0);
    const moving = place(match, "ember", 742, 352, 1.1);
    moving.vx = 315; moving.vy = 26; moving.spin = 1; moving.swept = true; moving.moving = true;
    match.thrown.ember = 6; match.phase = "sliding"; match.turn = "ember";
    match.message = "SWEEPING — hurry hard!";
    match.lastCall = "DRAW around the guard, sweeping to hold the line";
    layTrail(trail, 320, 706, -34);
    return { frozen: true, sweeping: true, activeStone: moving };
  }
  if (name === "aim") {
    base(match, 2, 2, 2, "frost");
    place(match, "frost", 1044, 378, 2.4);
    place(match, "ember", 1004, 420, 0.8);
    place(match, "frost", 976, 344, 1.9);
    place(match, "ember", 896, 318, 0.3);
    place(match, "frost", 1086, 430, 1.5);
    place(match, "ember", 946, 452, 2.2);
    place(match, "frost", 900, 410, 0.7);
    match.phase = "aim"; match.turn = "ember";
    aim.speed = 398; aim.spin = 1; aim.angle = -0.018; aim.call = "DRAW";
    match.message = "Your stone — draw to the button";
    match.lastCall = "Called shot: DRAW (1) · GUARD (2) · TAKEOUT (3)";
    return { frozen: true, sweeping: false, activeStone: null };
  }
  if (name === "takeout") {
    base(match, 4, 4, 3, "ember");
    place(match, "frost", 1036, 384, 2.2);
    place(match, "ember", 1078, 428, 0.5);
    place(match, "frost", 986, 448, 1.4);
    place(match, "ember", 952, 296, 2.9);
    place(match, "frost", 1098, 330, 0.9);
    place(match, "ember", 1002, 478, 1.8);
    const moving = place(match, "ember", 958, 366, 0.2);
    moving.vx = 468; moving.vy = 34; moving.spin = -1; moving.swept = true; moving.moving = true;
    match.thrown.ember = 7; match.phase = "sliding"; match.turn = "ember";
    match.message = "TAKEOUT WEIGHT — sweeping to hold the line!";
    match.lastCall = "Hit and roll: remove shot rock, stay for two";
    layTrail(trail, 430, 922, 24);
    ripples.push({ x: 1012, y: 380, life: 0.75 }, { x: 1012, y: 380, life: 0.45 });
    return { frozen: true, sweeping: true, activeStone: moving };
  }
  if (name === "end") {
    base(match, 3, 5, 2, "frost");
    place(match, "ember", 1026, 380, 0.4);
    place(match, "ember", 1062, 416, 1.1);
    place(match, "frost", 1096, 352, 2.6);
    place(match, "ember", 980, 436, 2.0);
    place(match, "frost", 944, 318, 1.5);
    match.thrown = { ember: 8, frost: 8 };
    match.endScores.push({ end: 3, scorer: "ember", points: 2, blank: false, headline: "EMBER scores 2 with hammer" });
    match.phase = "endSummary";
    match.message = "EMBER scores 2 with hammer";
    return { frozen: true, sweeping: false, activeStone: null };
  }
  return null;
}
