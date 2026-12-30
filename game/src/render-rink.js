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

const crowd = (() => {
  const rand = seededRandom(31337), fans = [];
  const coats = ["#e4572e", "#1b8fa8", "#e9c44a", "#7fb3d5", "#c65d8f", "#58b368", "#f0e6d2", "#8d6fc0"];
  for (let i = 0; i < 150; i++) fans.push({ x: 14 + rand() * 1252, row: Math.floor(rand() * 2),
    coat: coats[Math.floor(rand() * coats.length)], phase: rand() * 6.28 });
  return fans;
})();

export function drawHarborBackdrop(ctx, time) {
  const sky = ctx.createLinearGradient(0, 0, 0, 720);
  sky.addColorStop(0, "#16233a"); sky.addColorStop(0.5, "#1d2f47"); sky.addColorStop(1, "#101a2a");
  ctx.fillStyle = sky; ctx.fillRect(0, 0, 1280, 720);
  // Crowd in the stands along the far boards, bobbing as the end builds.
  for (const fan of crowd) {
    const y = 656 + fan.row * 26 + Math.sin(time * 3 + fan.phase) * 2.2;
    ctx.fillStyle = fan.coat;
    ctx.beginPath(); ctx.arc(fan.x, y + 9, 8.5, Math.PI, 0); ctx.fill();
    ctx.fillStyle = "#f2c49b";
    ctx.beginPath(); ctx.arc(fan.x, y, 5.6, 0, 7); ctx.fill();
  }
  // Bunting strung over the sheet: Harborlight club colours.
  const flagColors = ["#e4572e", "#ffd98a", "#1b8fa8", "#f4f9fc"];
  for (let i = 0; i < 26; i++) {
    const x = 40 + i * 48, sag = Math.sin(i / 25 * Math.PI) * 12;
    ctx.fillStyle = flagColors[i % 4];
    ctx.beginPath(); ctx.moveTo(x, 104 + sag * 0.4); ctx.lineTo(x + 22, 104 + sag * 0.4 + 2);
    ctx.lineTo(x + 11, 122 + sag * 0.4); ctx.closePath(); ctx.fill();
  }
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
  ice.addColorStop(0, "#a9d2ec"); ice.addColorStop(0.45, "#dceef9"); ice.addColorStop(1, "#b9dcf2");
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
  // Floodlit lanes down the sheet and the club emblem frozen into centre ice.
  for (let i = 0; i < 6; i++) {
    ctx.fillStyle = i % 2 ? "rgba(255,255,255,.10)" : "rgba(70,130,180,.07)";
    ctx.fillRect(SHEET.left + i * 192, SHEET.top, 192, SHEET.bottom - SHEET.top);
  }
  ctx.save();
  ctx.translate(560, HOUSE.y); ctx.rotate(-Math.PI / 2);
  ctx.fillStyle = "rgba(30,80,130,.16)"; ctx.font = "900 44px Georgia"; ctx.textAlign = "center";
  ctx.fillText("HARBORLIGHT", 0, 14);
  ctx.restore();
  ctx.strokeStyle = "rgba(30,80,130,.20)"; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(560, HOUSE.y, 86, 0, 7); ctx.stroke();
  ctx.beginPath(); ctx.arc(560, HOUSE.y, 58, 0, 7); ctx.stroke();
  // Sponsor boards painted along the near edge of the ice.
  const boards = ["BUTTON & BROOM", "★ LANTERN STONE ×2", "EMBER vs FROST", "ONE GOLD STONE = DOUBLE"];
  ctx.font = "900 15px Georgia"; ctx.textAlign = "center";
  boards.forEach((text, i) => {
    const x = 210 + i * 292;
    ctx.fillStyle = i % 2 ? "rgba(27,143,168,.85)" : "rgba(228,87,46,.85)";
    ctx.beginPath(); ctx.roundRect(x - 138, SHEET.top + 8, 276, 26, 6); ctx.fill();
    ctx.fillStyle = "#ffffff"; ctx.fillText(text, x, SHEET.top + 26);
  });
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
  ctx.fillText("FREE GUARD ZONE", (LINES.farHog + LINES.guardFront) / 2, SHEET.bottom - 44);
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
  const glow = ctx.createRadialGradient(HOUSE.x, HOUSE.y, 10, HOUSE.x, HOUSE.y, HOUSE.radius + 46);
  glow.addColorStop(0, "rgba(255,214,120,.34)"); glow.addColorStop(1, "rgba(255,214,120,0)");
  ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(HOUSE.x, HOUSE.y, HOUSE.radius + 46, 0, 7); ctx.fill();
  const rings = [ [HOUSE.radius, "#1d5fae"], [HOUSE.fourFoot, "#ffffff"], [36, "#d92b1f"], [HOUSE.button, "#fff7e0"] ];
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
  const drawR = STONE_RADIUS + 3.5;
  if (stone.lantern) { // gold halo: the lantern stone glows on the ice
    const halo = ctx.createRadialGradient(stone.x, stone.y, 4, stone.x, stone.y, drawR + 26);
    halo.addColorStop(0, "rgba(255,196,64,.75)"); halo.addColorStop(1, "rgba(255,196,64,0)");
    ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(stone.x, stone.y, drawR + 26, 0, 7); ctx.fill();
  }
  const body = ctx.createRadialGradient(stone.x - 7, stone.y - 8, 3, stone.x, stone.y, drawR + 2);
  if (stone.lantern) { body.addColorStop(0, "#ffe9a8"); body.addColorStop(0.55, "#e9b93a"); body.addColorStop(1, "#8a5a00"); }
  else { body.addColorStop(0, "#c3ced8"); body.addColorStop(0.55, "#8595a4"); body.addColorStop(1, "#43525f"); }
  ctx.fillStyle = body; ctx.beginPath(); ctx.arc(stone.x, stone.y, drawR, 0, 7); ctx.fill();
  ctx.strokeStyle = "#26313d"; ctx.lineWidth = 2.2; ctx.stroke();
  // Striking band in team colour, handle turned by the stone's rotation.
  ctx.strokeStyle = stone.lantern ? "#fff3cf" : team.main; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.arc(stone.x, stone.y, drawR - 5, 0, 7); ctx.stroke();
  ctx.translate(stone.x, stone.y); ctx.rotate(stone.angle);
  ctx.fillStyle = team.dark; ctx.beginPath(); ctx.roundRect(-13, -5.5, 26, 11, 5.5); ctx.fill();
  ctx.fillStyle = team.light; ctx.beginPath(); ctx.roundRect(-13, -5.5, 26, 4.2, 2); ctx.fill();
  ctx.fillStyle = "#eef4f8"; ctx.beginPath(); ctx.arc(0, 0, 3.2, 0, 7); ctx.fill();
  ctx.restore();
  if (options.counting) {
    ctx.strokeStyle = "rgba(255,196,64,.95)"; ctx.lineWidth = 3; ctx.setLineDash([6, 5]);
    ctx.beginPath(); ctx.arc(stone.x, stone.y, STONE_RADIUS + 6, 0, 7); ctx.stroke(); ctx.setLineDash([]);
  }
  if (options.shot) {
    ctx.fillStyle = "#8a5a00"; ctx.beginPath();
    ctx.roundRect(stone.x - 27, stone.y - STONE_RADIUS - 34, 54, 21, 10); ctx.fill();
    ctx.fillStyle = "#fff3cf"; ctx.font = "900 13px Georgia"; ctx.textAlign = "center";
    ctx.fillText("★ SHOT", stone.x, stone.y - STONE_RADIUS - 19);
  }
  if (stone.lantern) {
    ctx.font = "900 13px Georgia";
    const label = "★ ×2";
    const w = ctx.measureText(label).width + 16;
    ctx.fillStyle = "#8a5a00"; ctx.beginPath();
    ctx.roundRect(stone.x + 14, stone.y - STONE_RADIUS - 30, w, 21, 10); ctx.fill();
    ctx.strokeStyle = "#ffd98a"; ctx.lineWidth = 1.6; ctx.stroke();
    ctx.fillStyle = "#fff3cf"; ctx.textAlign = "center";
    ctx.fillText(label, stone.x + 14 + w / 2, stone.y - STONE_RADIUS - 15);
  }
  if (options.distLabel) {
    ctx.font = "900 12px Georgia";
    const w = ctx.measureText(options.distLabel).width + 14;
    ctx.fillStyle = "rgba(13,24,40,.85)"; ctx.beginPath();
    ctx.roundRect(stone.x - 58 - w / 2, stone.y + STONE_RADIUS + 14, w, 19, 9); ctx.fill();
    ctx.fillStyle = "#ffe9b8"; ctx.textAlign = "center";
    ctx.fillText(options.distLabel, stone.x - 58, stone.y + STONE_RADIUS + 28);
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
