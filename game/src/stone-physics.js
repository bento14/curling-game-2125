// Stone physics at a fixed timestep: sliding friction, curl, elastic take-out
// collisions with a whisper of spin transfer, and sheet boundaries.
import { SHEET, STONE_RADIUS, clamp } from "./sheet-geometry.js";
import { ICE, curlAcceleration, frictionDeceleration } from "./curl-and-sweep.js";

export const FIXED_STEP = 1 / 120;

export function makeStone(team, x, y) {
  return { team, x, y, vx: 0, vy: 0, spin: 0, angle: 0, live: true, moving: false,
           swept: false, thrown: false, lantern: false, id: Math.random().toString(36).slice(2, 8) };
}

export function stoneSpeed(stone) { return Math.hypot(stone.vx, stone.vy); }
export function anyStoneMoving(stones) { return stones.some((s) => s.live && stoneSpeed(s) > ICE.stopSpeed); }

export function stepStone(stone, dt, events) {
  if (!stone.live) return;
  const speed = stoneSpeed(stone);
  if (speed <= ICE.stopSpeed) { stone.vx = 0; stone.vy = 0; stone.moving = false; return; }
  stone.moving = true;
  const curl = curlAcceleration(stone);
  stone.vx += curl.ax * dt;
  stone.vy += curl.ay * dt;
  const decel = frictionDeceleration(stone) * dt;
  const now = stoneSpeed(stone);
  const scale = Math.max(0, now - decel) / now;
  stone.vx *= scale; stone.vy *= scale;
  stone.x += stone.vx * dt;
  stone.y += stone.vy * dt;
  stone.angle += stone.spin * dt * clamp(now / 160, 0.15, 1.6);
  // Side lines and the back of the sheet retire a stone; the near end is a wall of boards.
  if (stone.y < SHEET.top + STONE_RADIUS * 0.4 || stone.y > SHEET.bottom - STONE_RADIUS * 0.4 ||
      stone.x > SHEET.right - 6) {
    stone.live = false; stone.vx = 0; stone.vy = 0;
    events.push({ type: "out", stone });
  }
  if (stone.x < SHEET.left + STONE_RADIUS) { stone.x = SHEET.left + STONE_RADIUS; stone.vx = Math.abs(stone.vx) * 0.4; }
}

export function collideStones(a, b, events) {
  if (!a.live || !b.live) return;
  const dx = b.x - a.x, dy = b.y - a.y;
  const dist = Math.hypot(dx, dy), min = STONE_RADIUS * 2;
  if (dist === 0 || dist >= min) return;
  const nx = dx / dist, ny = dy / dist;
  const overlap = (min - dist) / 2;
  a.x -= nx * overlap; a.y -= ny * overlap;
  b.x += nx * overlap; b.y += ny * overlap;
  const rvx = b.vx - a.vx, rvy = b.vy - a.vy;
  const along = rvx * nx + rvy * ny;
  if (along > 0) return;
  a.touched = true; b.touched = true;
  const restitution = 0.94; // granite on granite: lively, near-elastic
  const impulse = (-(1 + restitution) * along) / 2;
  a.vx -= impulse * nx; a.vy -= impulse * ny;
  b.vx += impulse * nx; b.vy += impulse * ny;
  // A glancing hit hands some turn across, so hit-and-roll shots bend away.
  const tangent = rvx * -ny + rvy * nx;
  b.spin = clamp(b.spin + tangent * 0.0016 + a.spin * 0.12, -1.4, 1.4);
  a.spin = clamp(a.spin - tangent * 0.0012, -1.4, 1.4);
  events.push({ type: "clack", x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, power: Math.abs(along) });
}

export function stepAllStones(stones, dt) {
  const events = [];
  for (const stone of stones) stepStone(stone, dt, events);
  for (let i = 0; i < stones.length; i++)
    for (let j = i + 1; j < stones.length; j++) collideStones(stones[i], stones[j], events);
  return events;
}

// Pure simulation used by the aim preview and the AI skip: same ice, no rendering.
export function simulateShot(stones, shot, seconds = 9) {
  const sim = stones.filter((s) => s.live).map((s) => ({ ...s, swept: false }));
  const thrown = makeStone(shot.team, shot.x, shot.y);
  thrown.vx = Math.cos(shot.angle) * shot.speed;
  thrown.vy = Math.sin(shot.angle) * shot.speed;
  thrown.spin = shot.spin; thrown.thrown = true;
  sim.push(thrown);
  const path = [{ x: thrown.x, y: thrown.y }];
  let t = 0, tick = 0;
  while (t < seconds && anyStoneMoving(sim)) {
    stepAllStones(sim, FIXED_STEP);
    t += FIXED_STEP; tick++;
    if (tick % 14 === 0) path.push({ x: thrown.x, y: thrown.y });
  }
  path.push({ x: thrown.x, y: thrown.y });
  return { stones: sim, thrown, path };
}
