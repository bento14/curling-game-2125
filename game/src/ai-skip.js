// The Frost skip: reads the house, calls one of 6 shots (draw, guard, freeze,
// takeout, peel, draw-behind-cover), then searches aim/weight/turn by simulating
// up to 1,430 candidates (5 targets x 2 turns x 11 aims x 13 weights) on the
// same ice the player faces, and plays the best expected end score \u2014 gold
// lantern stones valued double, so it hunts yours and protects its own.
import { HACK, HOUSE, WEIGHT, clamp, distanceToButton, otherTeam } from "./sheet-geometry.js";
import { simulateShot } from "./stone-physics.js";
import { countingStones, shotRock } from "./scoring-hammer.js";

export function callTheShot(stones, team, stonesLeft, hasHammer) {
  const shot = shotRock(stones);
  const mine = stones.filter((s) => s.live && s.team === team);
  const theirs = stones.filter((s) => s.live && s.team !== team);
  if (!shot) return mine.length ? "draw" : "guard-or-draw";
  if (shot.team === team) {
    // Lying shot: protect it with a guard, or add a second counter late.
    return stonesLeft > 2 ? "guard" : "draw";
  }
  const guards = theirs.filter((s) => s.x > 820 && s.x < 940 && Math.abs(s.y - HOUSE.y) < 90);
  if (guards.length && stonesLeft > 3 && !hasHammer) return "peel";
  if (distanceToButton(shot) < 42 && stonesLeft <= 2) return "freeze";
  return "takeout";
}

function evaluatePosition(stones, team) {
  const count = countingStones(stones);
  let value = 0;
  if (count.team === team) value += count.points * 100; // lantern counting = 2
  if (count.team === otherTeam(team)) value -= count.points * 100;
  for (const stone of stones) {
    if (!stone.live) continue;
    const d = distanceToButton(stone);
    const closeness = clamp(1 - d / 260, 0, 1);
    // A lantern stone is worth double, so the skip hunts and guards gold.
    const worth = stone.lantern ? 2.1 : 1;
    value += (stone.team === team ? 1 : -1) * closeness * closeness * 26 * worth;
    if (stone.lantern && stone.team !== team && d < 120) value -= 34; // their gold must go
    if (stone.team === team && stone.x > 830 && stone.x < 945 && Math.abs(stone.y - HOUSE.y) < 80) value += 7; // a guard is an asset
  }
  return value;
}

export function planAiShot(stones, team, stonesLeft, hasHammer, skill = 0.86) {
  const call = callTheShot(stones, team, stonesLeft, hasHammer);
  const shot = shotRock(stones);
  const baseAngle = Math.atan2(HOUSE.y - HACK.y, HOUSE.x - HACK.x);
  const targets = [];
  if (call === "takeout" || call === "peel" || call === "freeze") {
    const victim = call === "peel"
      ? stones.filter((s) => s.live && s.team !== team && s.x > 800 && s.x < 950)
          .sort((a, b) => Math.abs(a.y - HOUSE.y) - Math.abs(b.y - HOUSE.y))[0] || shot
      : shot;
    if (victim) targets.push({ x: victim.x, y: victim.y });
  }
  targets.push({ x: HOUSE.x - 8, y: HOUSE.y }, { x: HOUSE.x - 55, y: HOUSE.y - 34 },
               { x: HOUSE.x - 55, y: HOUSE.y + 34 }, { x: 892, y: HOUSE.y });
  let best = null;
  for (const target of targets) {
    for (const spin of [-1, 1]) {
      for (let aimOff = -0.035; aimOff <= 0.035; aimOff += 0.007) {
        for (let speed = 330; speed <= 545; speed += 17) {
          const angle = Math.atan2(target.y - HACK.y, target.x - HACK.x) + aimOff - spin * 0.016;
          const sim = simulateShot(stones, { team, x: HACK.x, y: HACK.y, angle, speed, spin }, 8);
          let value = evaluatePosition(sim.stones, team);
          if (!sim.thrown.live) value -= 14;
          if (call === "guard" && sim.thrown.x > 830 && sim.thrown.x < 945) value += 16;
          if (!best || value > best.value) best = { value, angle, speed, spin, call };
        }
      }
    }
  }
  if (!best) best = { angle: baseAngle, speed: WEIGHT.draw, spin: 1, call: "draw", value: 0 };
  // The Frost skip lights its lantern stone late, on a draw or freeze it can
  // protect \u2014 or on its last stone, when saving it is no longer an option.
  best.lantern = stonesLeft <= 1 || (stonesLeft <= 3 && (call === "draw" || call === "freeze" || call === "guard-or-draw"));
  // Human hands: the skip is strong, not perfect. Error shrinks with skill.
  const wobble = 1 - skill;
  best.angle += (Math.random() - 0.5) * 0.012 * wobble * 4;
  best.speed += (Math.random() - 0.5) * 26 * wobble * 4;
  best.callLabel = { draw: "DRAW to the button", guard: "GUARD out front", takeout: "TAKEOUT — remove shot rock",
                     freeze: "FREEZE onto shot rock", peel: "PEEL the guard", "guard-or-draw": "DRAW behind cover" }[best.call] || "DRAW";
  return best;
}
