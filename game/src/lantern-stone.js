// THE LANTERN STONE — Harborlight's one twist on curling. Each team gets
// exactly ONE gold lantern stone per end (2 lantern stones among the 16
// stones of an end). Throw it whenever you dare: press L to light your next
// stone, or save it and your last stone lights itself. A lantern stone that
// is counting when the end finishes scores 2 points instead of 1 — so the
// gold stone is the one to guard, freeze on, and take out. Everything else
// is real curling: hammer, hog line, free guard zone, blank ends, steals.
export const LANTERN_POINTS = 2;
export const LANTERNS_PER_END = 2; // one per team

export function lanternStatus(match, team) {
  const onIce = match.stones.find((s) => s.lantern && s.team === team && s.live);
  if (onIce) return "in play \u00d72";
  if (match.lanternUsed && match.lanternUsed[team]) return "gone";
  return "ready (L)";
}
export function lanternCounting(stones) {
  return stones.filter((s) => s.lantern && s.live);
}
export function lanternHeadline(teamName, points) {
  return `★ LANTERN LIT \u2014 ${teamName} scores ${points} (gold stone counts double)`;
}
