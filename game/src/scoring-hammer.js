// End scoring and the hammer: only the team holding shot rock scores, one point
// per stone closer than the opponent's best; a blank end keeps the hammer.
import { HOUSE, STONE_RADIUS, distanceToButton, otherTeam, stoneCountsInHouse } from "./sheet-geometry.js";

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
  if (!shot) return { team: null, count: 0, stones: [] };
  const rivalBest = Math.min(
    ...stones.filter((s) => s.team !== shot.team && stoneCountsInHouse(s)).map(distanceToButton),
    Infinity,
  );
  const counters = stones
    .filter((s) => s.team === shot.team && stoneCountsInHouse(s) && distanceToButton(s) < rivalBest)
    .sort((a, b) => distanceToButton(a) - distanceToButton(b));
  return { team: shot.team, count: counters.length, stones: counters };
}

export function scoreEnd(stones, hammerTeam) {
  const result = countingStones(stones);
  if (!result.team) {
    return { scorer: null, points: 0, blank: true, nextHammer: hammerTeam,
             headline: "BLANK END — hammer stays" };
  }
  const steal = result.team !== hammerTeam;
  return {
    scorer: result.team, points: result.count, blank: false,
    nextHammer: otherTeam(result.team),
    headline: steal
      ? `STEAL! ${result.team.toUpperCase()} takes ${result.count} without hammer`
      : `${result.team.toUpperCase()} scores ${result.count} with hammer`,
  };
}

export function liveCountPreview(stones) {
  const result = countingStones(stones);
  if (!result.team) return "House is empty — first draw counts";
  const shot = shotRock(stones);
  const inches = Math.round(distanceToButton(shot));
  return `${result.team.toUpperCase()} lying ${result.count} · shot rock ${inches <= 20 ? "on the button" : inches + "px from button"}`;
}

export function houseIsCrowded(stones) {
  return stones.filter((s) => s.live && distanceToButton(s) < HOUSE.radius + 70).length;
}
