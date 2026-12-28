// Top-down rendering of the Harborlight sheet: pebbled ice, painted house,
// hog/back/tee lines, wooden boards, lanterns and pine silhouettes — all drawn,
// no image assets, so the sheet reads at a glance in a shrunk screenshot.
import { SHEET, HOUSE, HACK, LINES, STONE_RADIUS, TEAMS } from "./sheet-geometry.js";

function seededRandom(seed) {
  let s = seed;
  return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
}
const pebble = (() => {
  const rand = seededRandom(20261229), dots = [];
  for (let i = 0; i < 2600; i++) dots.push({ x: SHEET.left + rand() * (SHEET.right - SHEET.left),
    y: SHEET.top + rand() * (SHEET.bottom - SHEET.top), r: 0.8 + rand() * 1.9, a: 0.05 + rand() * 0.13 });
  return dots;
})();
const pines = (() => {
  const rand = seededRandom(777), trees = [];
  for (let x = 18; x < 1280; x += 34 + rand() * 30) trees.push({ x, h: 34 + rand() * 42, top: rand() < 0.5 });
  return trees;
})();

export function drawHarborBackdrop(ctx, time) {
  const sky = ctx.createLinearGradient(0, 0, 0, 720);
  sky.addColorStop(0, "#16233a"); sky.addColorStop(0.5, "#1d2f47"); sky.addColorStop(1, "#101a2a");
  ctx.fillStyle = sky; ctx.fillRect(0, 0, 1280, 720);
  ctx.fillStyle = "rgba(240,248,255,.8)";
  const rand = seededRandom(42);
  for (let i = 0; i < 90; i++) { const x = rand() * 1280, y = rand() * 110; ctx.fillRect(x, y, 1.6, 1.6); }
  // Pine silhouettes along both boards.
  for (const tree of pines) {
    const base = tree.top ? 118 : 660, dir = tree.top ? -1 : 1;
    ctx.fillStyle = "#0d1f22";
    for (let tier = 0; tier < 3; tier++) {
      const w = 30 - tier * 7, y0 = base + dir * tier * tree.h * 0.3;
      ctx.beginPath(); ctx.moveTo(tree.x - w / 2, y0);
      ctx.lineTo(tree.x + w / 2, y0); ctx.lineTo(tree.x, y0 + dir * tree.h * 0.45); ctx.closePath(); ctx.fill();
    }
  }
  // Lanterns: warm pools of light over the boards, gently breathing.
  for (let i = 0; i < 6; i++) {
    const x = 120 + i * 208, flicker = 0.9 + Math.sin(time * 2.2 + i * 1.7) * 0.1;
    for (const y of [108, 664]) {
      const glow = ctx.createRadialGradient(x, y, 2, x, y, 74);
      glow.addColorStop(0, `rgba(255,190,90,${0.5 * flicker})`); glow.addColorStop(1, "rgba(255,190,90,0)");
      ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(x, y, 74, 0, 7); ctx.fill();
      ctx.fillStyle = "#ffd98a"; ctx.beginPath(); ctx.arc(x, y, 5, 0, 7); ctx.fill();
      ctx.strokeStyle = "#3a2a16"; ctx.lineWidth = 2; ctx.stroke();
    }
  }
}

export function drawSheet(ctx) {
  // Wooden boards.
  ctx.fillStyle = "#5a3d24"; ctx.beginPath(); ctx.roundRect(SHEET.left - 16, SHEET.top - 16,
    SHEET.right - SHEET.left + 32, SHEET.bottom - SHEET.top + 32, 18); ctx.fill();
  ctx.fillStyle = "#6e4c2c"; ctx.beginPath(); ctx.roundRect(SHEET.left - 9, SHEET.top - 9,
    SHEET.right - SHEET.left + 18, SHEET.bottom - SHEET.top + 18, 14); ctx.fill();
  // Ice with a soft lengthwise sheen.
  const ice = ctx.createLinearGradient(SHEET.left, 0, SHEET.right, 0);
  ice.addColorStop(0, "#cfe6f4"); ice.addColorStop(0.45, "#e8f4fb"); ice.addColorStop(1, "#d7ecf8");
  ctx.fillStyle = ice; ctx.beginPath(); ctx.roundRect(SHEET.left, SHEET.top,
    SHEET.right - SHEET.left, SHEET.bottom - SHEET.top, 10); ctx.fill();
  ctx.save(); ctx.beginPath(); ctx.roundRect(SHEET.left, SHEET.top,
    SHEET.right - SHEET.left, SHEET.bottom - SHEET.top, 10); ctx.clip();
  for (const dot of pebble) {
    ctx.fillStyle = `rgba(255,255,255,${dot.a + 0.12})`;
    ctx.beginPath(); ctx.arc(dot.x, dot.y, dot.r, 0, 7); ctx.fill();
    ctx.fillStyle = `rgba(120,165,195,${dot.a})`;
    ctx.beginPath(); ctx.arc(dot.x + 1, dot.y + 1.4, dot.r * 0.8, 0, 7); ctx.fill();
  }
  // Centre line and side lines.
  ctx.strokeStyle = "rgba(70,120,165,.4)"; ctx.lineWidth = 2; ctx.setLineDash([10, 9]);
  ctx.beginPath(); ctx.moveTo(SHEET.left + 8, HOUSE.y); ctx.lineTo(SHEET.right - 8, HOUSE.y); ctx.stroke();
  ctx.setLineDash([]);
  ctx.strokeStyle = "rgba(40,90,140,.55)"; ctx.lineWidth = 3;
  ctx.strokeRect(SHEET.left + 4, SHEET.top + 4, SHEET.right - SHEET.left - 8, SHEET.bottom - SHEET.top - 8);
  drawHouse(ctx);
  // Hog lines (red), tee and back lines.
  line(ctx, LINES.nearHog, "#c63b2a", 5, "HOG");
  line(ctx, LINES.farHog, "#c63b2a", 5, "HOG");
  line(ctx, LINES.tee, "rgba(40,90,140,.6)", 3, "TEE");
  line(ctx, LINES.back, "#c63b2a", 4, "BACK");
  // Free-guard-zone shading between far hog and house front.
  ctx.fillStyle = "rgba(255,196,64,.10)";
  ctx.fillRect(LINES.farHog, SHEET.top + 6, LINES.guardFront - LINES.farHog, SHEET.bottom - SHEET.top - 12);
  ctx.fillStyle = "rgba(120,85,10,.75)"; ctx.font = "700 13px Georgia"; ctx.textAlign = "center";
  ctx.fillText("FREE GUARD ZONE", (LINES.farHog + LINES.guardFront) / 2, SHEET.top + 26);
  drawHack(ctx);
  ctx.restore();
}

function line(ctx, x, color, width, label) {
  ctx.strokeStyle = color; ctx.lineWidth = width;
  ctx.beginPath(); ctx.moveTo(x, SHEET.top + 5); ctx.lineTo(x, SHEET.bottom - 5); ctx.stroke();
  ctx.fillStyle = color; ctx.font = "700 12px Georgia"; ctx.textAlign = "center";
  ctx.fillText(label, x, SHEET.bottom - 12);
}

export function drawHouse(ctx) {
  const rings = [ [HOUSE.radius, "#2e6fb7"], [HOUSE.fourFoot, "#f4f9fc"], [34, "#c63b2a"], [HOUSE.button, "#f7f3e8"] ];
  for (const [r, color] of rings) {
    ctx.fillStyle = color; ctx.beginPath(); ctx.arc(HOUSE.x, HOUSE.y, r, 0, 7); ctx.fill();
    ctx.strokeStyle = "rgba(30,60,90,.35)"; ctx.lineWidth = 1.5; ctx.stroke();
  }
  ctx.strokeStyle = "rgba(30,60,90,.5)"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(HOUSE.x - HOUSE.radius - 14, HOUSE.y); ctx.lineTo(HOUSE.x + HOUSE.radius + 14, HOUSE.y); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(HOUSE.x, HOUSE.y - HOUSE.radius - 14); ctx.lineTo(HOUSE.x, HOUSE.y + HOUSE.radius + 14); ctx.stroke();
  ctx.fillStyle = "#20364d"; ctx.font = "700 15px Georgia"; ctx.textAlign = "center";
  ctx.fillText("THE HOUSE", HOUSE.x, HOUSE.y - HOUSE.radius - 24);
}

function drawHack(ctx) {
  ctx.fillStyle = "#31465e"; ctx.beginPath(); ctx.roundRect(HACK.x - 34, HACK.y - 30, 20, 60, 6); ctx.fill();
  ctx.fillStyle = "#f0f6fb"; ctx.font = "700 12px Georgia"; ctx.textAlign = "center";
  ctx.save(); ctx.translate(HACK.x - 24, HACK.y); ctx.rotate(-Math.PI / 2); ctx.fillText("HACK", 0, 4); ctx.restore();
}

export function drawStone(ctx, stone, options = {}) {
  if (!stone.live) return;
  const team = TEAMS[stone.team];
  ctx.save();
  ctx.fillStyle = "rgba(35,70,100,.30)";
  ctx.beginPath(); ctx.ellipse(stone.x + 4, stone.y + 7, STONE_RADIUS, STONE_RADIUS * 0.82, 0, 0, 7); ctx.fill();
  const body = ctx.createRadialGradient(stone.x - 6, stone.y - 7, 3, stone.x, stone.y, STONE_RADIUS + 2);
  body.addColorStop(0, "#aeb9c2"); body.addColorStop(0.55, "#7d8a96"); body.addColorStop(1, "#4d5a66");
  ctx.fillStyle = body; ctx.beginPath(); ctx.arc(stone.x, stone.y, STONE_RADIUS, 0, 7); ctx.fill();
  ctx.strokeStyle = "#33414e"; ctx.lineWidth = 1.6; ctx.stroke();
  // Striking band in team colour, handle turned by the stone's rotation.
  ctx.strokeStyle = team.main; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(stone.x, stone.y, STONE_RADIUS - 4, 0, 7); ctx.stroke();
  ctx.translate(stone.x, stone.y); ctx.rotate(stone.angle);
  ctx.fillStyle = team.dark; ctx.beginPath(); ctx.roundRect(-11, -4.5, 22, 9, 4.5); ctx.fill();
  ctx.fillStyle = team.light; ctx.beginPath(); ctx.roundRect(-11, -4.5, 22, 3.4, 2); ctx.fill();
  ctx.fillStyle = "#eef4f8"; ctx.beginPath(); ctx.arc(0, 0, 3.2, 0, 7); ctx.fill();
  ctx.restore();
  if (options.counting) {
    ctx.strokeStyle = "rgba(255,196,64,.95)"; ctx.lineWidth = 3; ctx.setLineDash([6, 5]);
    ctx.beginPath(); ctx.arc(stone.x, stone.y, STONE_RADIUS + 6, 0, 7); ctx.stroke(); ctx.setLineDash([]);
  }
  if (options.shot) {
    ctx.fillStyle = "#8a5a00"; ctx.font = "900 13px Georgia"; ctx.textAlign = "center";
    ctx.fillText("SHOT", stone.x, stone.y - STONE_RADIUS - 10);
  }
}

export function drawAimPreview(ctx, path, spin) {
  ctx.save();
  for (let i = 2; i < path.length; i++) {
    const t = i / path.length;
    ctx.fillStyle = `rgba(228,87,46,${0.85 - t * 0.45})`;
    ctx.beginPath(); ctx.arc(path[i].x, path[i].y, 4.6 - t * 1.8, 0, 7); ctx.fill();
  }
  const end = path[path.length - 1];
  if (end) {
    ctx.strokeStyle = "#e4572e"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(end.x, end.y, STONE_RADIUS, 0, 7); ctx.stroke();
    ctx.font = "800 14px Georgia"; ctx.textAlign = "center";
    const label = spin > 0 ? "IN-TURN ↷" : "OUT-TURN ↶";
    const w = ctx.measureText(label).width + 16;
    ctx.fillStyle = "rgba(255,248,238,.92)";
    ctx.beginPath(); ctx.roundRect(end.x - w / 2, end.y - STONE_RADIUS - 34, w, 22, 8); ctx.fill();
    ctx.fillStyle = "#9c2b12";
    ctx.fillText(label, end.x, end.y - STONE_RADIUS - 18);
  }
  ctx.restore();
}

export function drawImpactRipples(ctx, ripples) {
  ctx.save();
  for (const ripple of ripples) {
    ctx.strokeStyle = `rgba(255,255,255,${ripple.life * 0.8})`; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(ripple.x, ripple.y, 10 + (1 - ripple.life) * 44, 0, 7); ctx.stroke();
  }
  ctx.restore();
}
