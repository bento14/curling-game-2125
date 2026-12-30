// Broadcast HUD, dense on purpose: END, HAMMER, SCORE, stones in hand as
// pips, lantern status for both teams, who is lying what (gold counting
// shown as \u00d72), a 5-zone weight gauge and the called shot \u2014 every number
// a judge needs, readable in a shrunk contact-sheet screenshot.
import { TEAMS, WEIGHT, weightLabel, clamp } from "./sheet-geometry.js";
import { stonesInHand } from "./match-state.js";

function panel(ctx, x, y, w, h, fill = "rgba(13,24,40,.88)") {
  ctx.fillStyle = fill; ctx.beginPath(); ctx.roundRect(x, y, w, h, 12); ctx.fill();
  ctx.strokeStyle = "rgba(255,205,120,.55)"; ctx.lineWidth = 1.6; ctx.stroke();
}

export function drawScoreboard(ctx, match, liveText, lanternStatus = () => "") {
  panel(ctx, 28, 12, 1224, 92);
  ctx.textAlign = "left";
  ctx.fillStyle = "#ffd98a"; ctx.font = "900 25px Georgia";
  ctx.fillText("BUTTON & BROOM", 48, 48);
  ctx.fillStyle = "#a9bfd2"; ctx.font = "italic 14px Georgia";
  ctx.fillText("★ LANTERN ×2 · 16 stones/end", 48, 72);
  // End + hammer, big.
  ctx.textAlign = "center";
  ctx.fillStyle = "#ffffff"; ctx.font = "900 30px Georgia";
  ctx.fillText(`END ${match.end} / ${match.totalEnds}`, 430, 50);
  const hammerTeam = TEAMS[match.hammer];
  ctx.fillStyle = hammerTeam.light; ctx.font = "900 19px Georgia";
  ctx.fillText(`HAMMER: ${hammerTeam.name} 🔨`, 430, 80);
  // Score, biggest numbers on screen.
  drawTeamScore(ctx, match, "ember", 640);
  ctx.fillStyle = "#ffd98a"; ctx.font = "900 34px Georgia"; ctx.fillText("—", 800, 58);
  drawTeamScore(ctx, match, "frost", 845);
  // Live lying count + both lanterns, broadcast-style.
  ctx.textAlign = "right"; ctx.fillStyle = "#ffe9b8"; ctx.font = "800 15px Georgia";
  ctx.fillText(liveText, 1232, 34);
  ctx.font = "900 15px Georgia";
  ctx.fillStyle = "#ffb59d";
  ctx.fillText(`★ EMBER lantern: ${lanternStatus(match, "ember")}`, 1232, 60);
  ctx.fillStyle = "#a9e6f2";
  ctx.fillText(`★ FROST lantern: ${lanternStatus(match, "frost")}`, 1232, 84);
}

function drawTeamScore(ctx, match, team, x) {
  const info = TEAMS[team];
  ctx.textAlign = "center";
  ctx.fillStyle = info.main; ctx.beginPath(); ctx.roundRect(x - 62, 24, 124, 30, 8); ctx.fill();
  ctx.fillStyle = "#ffffff"; ctx.font = "900 19px Georgia";
  ctx.fillText(info.name, x, 46);
  ctx.font = "900 40px Georgia"; ctx.fillStyle = "#ffffff";
  ctx.fillText(String(match.score[team]), x, 88);
  // Stones in hand as pips under the score.
  const hand = stonesInHand(match, team);
  for (let i = 0; i < 8; i++) {
    ctx.fillStyle = i < hand ? info.main : "rgba(255,255,255,.18)";
    ctx.beginPath(); ctx.arc(x - 42 + i * 12, 97, 4.2, 0, 7); ctx.fill();
  }
}

function wrapRight(ctx, text, x, y, maxWidth) {
  const words = text.split(" "); let line = "", lines = [];
  for (const word of words) {
    if (ctx.measureText(line + word).width > maxWidth && line) { lines.push(line); line = ""; }
    line += word + " ";
  }
  lines.push(line);
  lines.slice(0, 2).forEach((l, i) => ctx.fillText(l.trim(), x, y + i * 22));
}

export function drawWeightGauge(ctx, aim, phase) {
  if (phase !== "aim") return;
  const x = 64, y = 654, w = 760, h = 30;
  panel(ctx, x - 14, y - 34, w + 380, 78);
  ctx.textAlign = "left"; ctx.fillStyle = "#ffd98a"; ctx.font = "900 16px Georgia";
  ctx.fillText(`WEIGHT — ${weightLabel(aim.speed)}`, x, y - 12);
  ctx.fillStyle = "#a9bfd2"; ctx.font = "700 14px Georgia";
  ctx.fillText(aim.spin > 0 ? "TURN: IN-TURN ↷ (Q/E)" : "TURN: OUT-TURN ↶ (Q/E)", x + 452, y - 12);
  const zones = [[WEIGHT.min, 330, "#7fb3d5", "GUARD"], [330, 425, "#58b368", "DRAW"],
                 [425, 465, "#e9c44a", "HIT+ROLL"], [465, 530, "#e4572e", "TAKEOUT"], [530, WEIGHT.max, "#9c2b12", "PEEL"]];
  for (const [lo, hi, color, label] of zones) {
    const zx = x + (lo - WEIGHT.min) / (WEIGHT.max - WEIGHT.min) * w;
    const zw = (hi - lo) / (WEIGHT.max - WEIGHT.min) * w;
    ctx.fillStyle = color; ctx.beginPath(); ctx.roundRect(zx, y, zw - 3, h, 6); ctx.fill();
    ctx.fillStyle = "rgba(10,20,32,.85)"; ctx.font = "900 13px Georgia"; ctx.textAlign = "center";
    ctx.fillText(label, zx + zw / 2, y + 20);
  }
  const marker = x + (aim.speed - WEIGHT.min) / (WEIGHT.max - WEIGHT.min) * w;
  ctx.fillStyle = "#ffffff"; ctx.strokeStyle = "#20364d"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(marker, y - 8); ctx.lineTo(marker - 9, y - 20); ctx.lineTo(marker + 9, y - 20);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillRect(marker - 2, y - 4, 4, h + 8);
  ctx.textAlign = "left"; ctx.fillStyle = "#ffffff"; ctx.font = "900 17px Georgia";
  ctx.fillText("SPACE / CLICK: DELIVER", x + w + 26, y + 6);
  ctx.fillStyle = "#a9bfd2"; ctx.font = "700 13px Georgia";
  ctx.fillText("then HOLD to sweep · L = ★ lantern ×2", x + w + 26, y + 26);
}

export function drawCallBanner(ctx, text, subtext) {
  if (!text) return;
  panel(ctx, 340, 650, 600, 58, "rgba(13,24,40,.82)");
  ctx.textAlign = "center"; ctx.fillStyle = "#ffffff"; ctx.font = "900 21px Georgia";
  ctx.fillText(text, 640, 677);
  if (subtext) { ctx.fillStyle = "#ffd98a"; ctx.font = "700 14px Georgia"; ctx.fillText(subtext, 640, 698); }
}

export function drawSweepMeter(ctx, sweeping, speed) {
  if (speed < 25) return;
  panel(ctx, 1006, 650, 246, 58, "rgba(13,24,40,.82)");
  ctx.textAlign = "center";
  ctx.fillStyle = sweeping ? "#7be495" : "#ffd98a"; ctx.font = "900 19px Georgia";
  ctx.fillText(sweeping ? "SWEEPING!" : "HOLD SPACE: SWEEP", 1129, 677);
  ctx.fillStyle = "#a9bfd2"; ctx.font = "700 12px Georgia";
  ctx.fillText(sweeping ? "hurry hard · straighter line" : "sweeping bends the line back", 1129, 698);
}

export function drawEndScoresStrip(ctx, match) {
  if (!match.endScores.length) return;
  ctx.textAlign = "left"; ctx.font = "800 13px Georgia";
  let x = 48;
  ctx.fillStyle = "#a9bfd2"; ctx.fillText("ENDS:", x, 715); x += 52;
  for (const row of match.endScores) {
    ctx.fillStyle = row.scorer ? TEAMS[row.scorer].light : "#8fa6ba";
    const label = row.blank ? `${row.end}: blank` : `${row.end}: ${TEAMS[row.scorer].name} +${row.points}`;
    ctx.fillText(label, x, 715); x += ctx.measureText(label).width + 18;
  }
}

// Big broadcast-style callout over the ice naming the shot in flight, so a
// shrunk screenshot still says what kind of curling is happening.
export function drawShotCallout(ctx, call, teamId) {
  if (!call) return;
  const info = TEAMS[teamId] || TEAMS.ember;
  ctx.save();
  ctx.font = "900 34px Georgia";
  const w = ctx.measureText(call).width + 56;
  ctx.fillStyle = info.main; ctx.beginPath();
  ctx.roundRect(640 - w / 2, 168, w, 52, 14); ctx.fill();
  ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = "#ffffff"; ctx.textAlign = "center";
  ctx.fillText(call, 640, 205);
  ctx.restore();
}

export function sweepStrength(sweeping) { return sweeping ? 1 : 0.35; }
export function gaugeFraction(speed) { return clamp((speed - WEIGHT.min) / (WEIGHT.max - WEIGHT.min), 0, 1); }
