// Match state machine: title -> aim -> sliding -> (next stone | end summary) ->
// match over, with hammer, end scores and stones-in-hand tracked in one place.
import { otherTeam } from "./sheet-geometry.js";
import { scoreEnd } from "./scoring-hammer.js";

export const STONES_PER_END = 8;

export function newMatch(totalEnds = 4) {
  return {
    phase: "title", // title | aim | sliding | ai | endSummary | matchOver | help
    totalEnds, end: 1, hammer: "frost", // visitor Frost starts with hammer; you throw first
    score: { ember: 0, frost: 0 }, endScores: [],
    stones: [], thrown: { ember: 0, frost: 0 }, turn: "ember",
    message: "", lastCall: "", winner: null, extraEnd: false,
    lanternUsed: { ember: false, frost: false }, // one gold lantern stone per team per end
  };
}

export function stonesInHand(match, team) { return STONES_PER_END - match.thrown[team]; }
export function endIsFinished(match) {
  return match.thrown.ember >= STONES_PER_END && match.thrown.frost >= STONES_PER_END;
}

export function startEnd(match) {
  match.stones = [];
  match.thrown = { ember: 0, frost: 0 };
  match.lanternUsed = { ember: false, frost: false };
  match.turn = otherTeam(match.hammer); // non-hammer throws first, hammer throws last
  match.phase = match.turn === "ember" ? "aim" : "ai";
  match.message = `End ${match.end} — ${match.hammer.toUpperCase()} holds the hammer`;
}

export function advanceAfterStone(match) {
  if (endIsFinished(match)) return finishEnd(match);
  match.turn = otherTeam(match.turn);
  // If one side is out of stones (cannot happen with equal counts, kept for safety).
  if (stonesInHand(match, match.turn) <= 0) match.turn = otherTeam(match.turn);
  match.phase = match.turn === "ember" ? "aim" : "ai";
  return null;
}

export function finishEnd(match) {
  const result = scoreEnd(match.stones, match.hammer);
  if (result.scorer) match.score[result.scorer] += result.points;
  match.endScores.push({ end: match.end, ...result });
  match.hammer = result.nextHammer;
  match.message = result.headline;
  const tied = match.score.ember === match.score.frost;
  if (match.end >= match.totalEnds && !tied) {
    match.phase = "matchOver";
    match.winner = match.score.ember > match.score.frost ? "ember" : "frost";
  } else {
    match.phase = "endSummary";
    match.extraEnd = match.end >= match.totalEnds && tied;
  }
  return result;
}

export function nextEnd(match) {
  match.end += 1;
  if (match.extraEnd) match.totalEnds = match.end;
  startEnd(match);
}

export function matchHeadline(match) {
  if (match.phase !== "matchOver") return "";
  return match.winner === "ember"
    ? `EMBER WINS ${match.score.ember}–${match.score.frost} — the Harborlight cup is yours`
    : `FROST WINS ${match.score.frost}–${match.score.ember} — the skip keeps the cup`;
}
