// Title, help, end-summary and match-over overlays, drawn over the live sheet
// so the house, stones and scoreboard stay visible behind every panel.
import { TEAMS } from "./sheet-geometry.js";
import { matchHeadline } from "./match-state.js";

function panel(ctx, x, y, w, h) {
  ctx.fillStyle = "rgba(10,20,36,.90)"; ctx.beginPath(); ctx.roundRect(x, y, w, h, 18); ctx.fill();
  ctx.strokeStyle = "#ffd98a"; ctx.lineWidth = 2.5; ctx.stroke();
}
function centered(ctx, text, y, font, color = "#ffffff") {
  ctx.textAlign = "center"; ctx.font = font; ctx.fillStyle = color; ctx.fillText(text, 640, y);
}

export function drawTitle(ctx, match) {
  panel(ctx, 290, 168, 700, 392);
  centered(ctx, "BUTTON & BROOM", 238, "900 58px Georgia", "#ffd98a");
  centered(ctx, "★ LANTERN STONE — one gold stone per team counts DOUBLE", 274, "900 20px Georgia", "#ffd98a");
  const lines = [
    "Each end you hold ONE gold lantern stone. Press L to light it:",
    "if it is counting at the end it scores 2, not 1. Guard yours,",
    "take out theirs. Only shot-rock's team scores — hammer last.",
    "Mouse aim · wheel / W-S weight (5 zones) · Q-E in/out turn",
    "SPACE deliver, then HOLD to sweep. 1 draw · 2 guard · 3 takeout",
    `16 stones an end · 2 lantern stones · AI simulates 1,430 shots`,
    `Match: ${match.totalEnds} ends  (F changes ends: 2 / 4 / 6)`,
  ];
  lines.forEach((line, i) => centered(ctx, line, 318 + i * 27, i < 2 ? "700 19px Georgia" : "600 17px Georgia",
    i < 2 ? "#ffffff" : "#cfe0ee"));
  centered(ctx, "CLICK or press ENTER to throw the first stone", 538, "900 21px Georgia", "#7be495");
}

export function drawHelp(ctx) {
  panel(ctx, 300, 150, 680, 430);
  centered(ctx, "HOW AN END WORKS", 205, "900 34px Georgia", "#ffd98a");
  const lines = [
    "Teams alternate 8 stones. The hammer team throws last —",
    "a real advantage, so scoring hands the hammer over.",
    "A blank end (nobody scores) keeps the hammer.",
    "",
    "CURL: a turning stone bends late as it slows. Aim wide,",
    "let the turn bring it home. SWEEPING polishes the ice:",
    "less friction, straighter line — hurry hard to hold weight.",
    "",
    "★ LANTERN STONE: one gold stone per team per end. L lights",
    "your next stone (your last stone lights itself). Counting at",
    "the end, gold scores 2 — so guard it, freeze on it, take",
    "theirs out. The Frost skip hunts your gold the same way.",
    "",
    "Free guard zone: before the 6th stone, an opponent guard",
    "cannot be removed from play. Hog line: a stone that stops",
    "short of the far hog without touching anything is removed.",
    "",
    "H or CLICK to return",
  ];
  lines.forEach((line, i) => centered(ctx, line, 248 + i * 26, "600 17px Georgia", "#e6f0f8"));
}

export function drawEndSummary(ctx, match) {
  const last = match.endScores[match.endScores.length - 1];
  // Panel sits left of the house so the counting stones stay visible.
  panel(ctx, 150, 210, 540, 292);
  const cx = 420;
  const at = (text, y, font, color = "#ffffff") => {
    ctx.textAlign = "center"; ctx.font = font; ctx.fillStyle = color; ctx.fillText(text, cx, y);
  };
  at(`END ${last.end} COMPLETE`, 268, "900 36px Georgia", "#ffd98a");
  at(last.headline || match.message, 314, `900 ${(last.headline || "").length > 38 ? 17 : 22}px Georgia`,
    last.scorer ? TEAMS[last.scorer].light : "#ffffff");
  at(`EMBER ${match.score.ember}  —  ${match.score.frost} FROST`, 368, "900 42px Georgia");
  at(match.extraEnd ? "Tied — one extra end decides it!"
    : `Hammer next end: ${TEAMS[match.hammer].name} 🔨`, 414, "800 20px Georgia", "#ffe9b8");
  at("CLICK or ENTER for the next end", 464, "900 19px Georgia", "#7be495");
}

export function drawMatchOver(ctx, match) {
  panel(ctx, 280, 190, 720, 320);
  centered(ctx, match.winner === "ember" ? "🏆 EMBER WINS" : "FROST WINS", 272, "900 52px Georgia", "#ffd98a");
  centered(ctx, matchHeadline(match), 322, "800 20px Georgia");
  centered(ctx, `Final: EMBER ${match.score.ember} — ${match.score.frost} FROST over ${match.end} ends`, 372, "700 20px Georgia", "#cfe0ee");
  const strip = match.endScores.map((r) => r.blank ? `E${r.end} blank` : `E${r.end} ${TEAMS[r.scorer].name}+${r.points}`).join(" · ");
  centered(ctx, strip, 414, "700 16px Georgia", "#a9bfd2");
  centered(ctx, "CLICK or R for a rematch", 468, "900 20px Georgia", "#7be495");
}
