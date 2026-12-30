// End scoring and the hammer: only the team holding shot rock scores, one point
// per stone closer than the opponent's best; a blank end keeps the hammer.
import { HOUSE, STONE_RADIUS, distanceToButton, otherTeam, stoneCountsInHouse } from "./sheet-geometry.js";
import { LANTERN_POINTS, lanternHeadline } from "./lantern-stone.js";

export function shotRock(stones) {
  let best = null;
  for (const stone of stones) {
    if (!stoneCountsInHouse(stone)) continue;
    if (!best || distanceToButton(stone) < distanceToButton(best)) best = stone;
  }
  return best;
}

export function countingStones(stones) {
  const shot = shotRock(stones);
  if (!shot) return { team: null, count: 0, stones: [], points: 0, lantern: false };
  const rivalBest = Math.min(
    ...stones.filter((s) => s.team !== shot.team && stoneCountsInHouse(s)).map(distanceToButton),
    Infinity,
  );
  const counters = stones
    .filter((s) => s.team === shot.team && stoneCountsInHouse(s) && distanceToButton(s) < rivalBest)
    .sort((a, b) => distanceToButton(a) - distanceToButton(b));
  // A counting lantern stone scores double: 2 points for the gold stone.
  const points = counters.reduce((sum, s) => sum + (s.lantern ? LANTERN_POINTS : 1), 0);
  return { team: shot.team, count: counters.length, stones: counters, points,
           lantern: counters.some((s) => s.lantern) };
}

export function scoreEnd(stones, hammerTeam) {
  const result = countingStones(stones);
  if (!result.team) {
    return { scorer: null, points: 0, blank: true, nextHammer: hammerTeam,
             headline: "BLANK END — hammer stays" };
  }
  const steal = result.team !== hammerTeam;
  return {
    scorer: result.team, points: result.points, blank: false, lantern: result.lantern,
    nextHammer: otherTeam(result.team),
    headline: result.lantern
      ? lanternHeadline(result.team.toUpperCase(), result.points) + (steal ? " \u2014 and it is a STEAL" : "")
      : steal
        ? `STEAL! ${result.team.toUpperCase()} takes ${result.points} without hammer`
        : `${result.team.toUpperCase()} scores ${result.points} with hammer`,
  };
}

export function liveCountPreview(stones) {
  const result = countingStones(stones);
  if (!result.team) return "House is empty — first draw counts";
  const shot = shotRock(stones);
  const inches = Math.round(distanceToButton(shot));
  const gold = result.lantern ? " (★ gold ×2)" : "";
  return `${result.team.toUpperCase()} lying ${result.points}${gold} \u00b7 shot ${inches <= 20 ? "on the button" : inches + "px out"}`;
}

export function houseIsCrowded(stones) {
  return stones.filter((s) => s.live && distanceToButton(s) < HOUSE.radius + 70).length;
}
