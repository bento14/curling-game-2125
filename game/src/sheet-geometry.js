// Sheet geometry for Button & Broom: one top-down sheet, hack at left, house at right.
// All physics runs in canvas pixels so stones, rings and collisions stay truly circular.

export const VIEW = { width: 1280, height: 720 };
export const SHEET = { left: 64, right: 1216, top: 124, bottom: 648 };
export const HOUSE = { x: 1032, y: 386, radius: 96, fourFoot: 64, eightFoot: 96, button: 13 };
export const HACK = { x: 158, y: 386 };
export const LINES = { nearHog: 352, farHog: 838, tee: 1032, back: 1146, guardFront: 936 };
export const STONE_RADIUS = 17;
export const TEAMS = {
  ember: { id: "ember", name: "EMBER", skip: "You", main: "#e4572e", dark: "#9c2b12", light: "#ffb59d" },
  frost: { id: "frost", name: "FROST", skip: "AI Skip", main: "#1b8fa8", dark: "#0d5468", light: "#a9e6f2" },
};
export const WEIGHT = { min: 250, max: 575, draw: 392, guard: 358, takeout: 492 };

export function otherTeam(team) { return team === "ember" ? "frost" : "ember"; }
export function distanceToButton(stone) { return Math.hypot(stone.x - HOUSE.x, stone.y - HOUSE.y); }
export function stoneCountsInHouse(stone) {
  return stone.live && distanceToButton(stone) <= HOUSE.radius + STONE_RADIUS;
}
export function stoneInGuardZone(stone) {
  return stone.live && stone.x > LINES.farHog && stone.x < LINES.guardFront &&
    Math.abs(stone.y - HOUSE.y) < 150 && !stoneCountsInHouse(stone);
}
export function weightLabel(speed) {
  if (speed < 330) return "GUARD WEIGHT";
  if (speed < 425) return "DRAW WEIGHT";
  if (speed < 465) return "HIT & ROLL";
  if (speed < 530) return "TAKEOUT";
  return "PEEL WEIGHT";
}
export function clamp(value, lo, hi) { return Math.max(lo, Math.min(hi, value)); }
export function lerp(a, b, t) { return a + (b - a) * t; }
