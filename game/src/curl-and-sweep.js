// Curl and sweeping: a turning stone bends more as it slows; sweeping polishes the
// pebble ahead of it, cutting friction and straightening the line. The brush trail
// is real game state — a ribbon of polished ice that fades behind the sweepers.
import { clamp } from "./sheet-geometry.js";

export const ICE = { friction: 86, sweptFriction: 50, curl: 15.5, stopSpeed: 7 };

export function curlAcceleration(stone) {
  const speed = Math.hypot(stone.vx, stone.vy);
  if (speed < 1) return { ax: 0, ay: 0 };
  // Lateral bend grows as the stone slows (the classic late curl), eased by sweeping.
  const lateCurl = clamp(1.25 - speed / 430, 0.18, 1.15);
  const sweepEase = stone.swept ? 0.42 : 1;
  const bend = ICE.curl * stone.spin * lateCurl * sweepEase;
  return { ax: (-stone.vy / speed) * bend, ay: (stone.vx / speed) * bend };
}

export function frictionDeceleration(stone) {
  return stone.swept ? ICE.sweptFriction : ICE.friction;
}

export function makeBrushTrail() { return []; }

export function layBrushTrail(trail, stone, strength) {
  const speed = Math.hypot(stone.vx, stone.vy);
  if (speed < 20) return;
  const ux = stone.vx / speed, uy = stone.vy / speed;
  trail.push({
    x: stone.x + ux * 34, y: stone.y + uy * 34,
    px: -uy, py: ux, life: 1, strength,
  });
  if (trail.length > 420) trail.splice(0, trail.length - 420);
}

export function fadeBrushTrail(trail, dt) {
  for (const mark of trail) mark.life -= dt * 0.16;
  while (trail.length && trail[0].life <= 0) trail.shift();
}

export function drawBrushTrail(ctx, trail) {
  // Polished-ice ribbon: a smooth swept lane behind the brushes, brightest
  // where the brooms just passed and fading as the pebble frosts back over.
  if (trail.length < 2) return;
  ctx.save();
  ctx.lineCap = "round"; ctx.lineJoin = "round";
  const layers = [
    { width: 44, style: "rgba(110,175,225,0.20)" },
    { width: 32, style: "rgba(190,228,250,0.34)" },
    { width: 18, style: "rgba(255,255,255,0.42)" },
  ];
  for (const layer of layers) {
    ctx.strokeStyle = layer.style; ctx.lineWidth = layer.width;
    ctx.beginPath();
    trail.forEach((mark, i) => i === 0 ? ctx.moveTo(mark.x, mark.y) : ctx.lineTo(mark.x, mark.y));
    ctx.stroke();
  }
  // Faint bristle scratches along the lane edges.
  ctx.strokeStyle = "rgba(90,150,200,0.35)"; ctx.lineWidth = 1.6;
  for (const offset of [-15, 15]) {
    ctx.beginPath();
    trail.forEach((mark, i) => {
      const x = mark.x + mark.px * offset, y = mark.y + mark.py * offset;
      i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    });
    ctx.stroke();
  }
  ctx.restore();
}

export function drawSweepers(ctx, stone, teamColor, time) {
  // Two brush heads scrubbing just ahead of the stone, handles angled back.
  const speed = Math.hypot(stone.vx, stone.vy);
  if (speed < 20) return;
  const ux = stone.vx / speed, uy = stone.vy / speed;
  const px = -uy, py = ux;
  ctx.save();
  for (const side of [-1, 1]) {
    const scrub = Math.sin(time * 26 + side * 2.1) * 9;
    const bx = stone.x + ux * 42 + px * (side * 24 + scrub);
    const by = stone.y + uy * 42 + py * (side * 24 + scrub);
    ctx.strokeStyle = "#7a4a21"; ctx.lineWidth = 5; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx - ux * 58 + px * side * 26, by - uy * 58 + py * side * 26); ctx.stroke();
    ctx.save();
    ctx.translate(bx, by); ctx.rotate(Math.atan2(uy, ux));
    ctx.fillStyle = teamColor;
    ctx.beginPath(); ctx.roundRect(-7, -22, 14, 44, 6); ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,.85)";
    for (let i = -18; i <= 18; i += 6) ctx.fillRect(-7, i, 14, 2.4);
    ctx.restore();
  }
  ctx.restore();
}
