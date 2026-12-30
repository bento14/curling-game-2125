// BUTTON & BROOM: LANTERN STONE — one gold stone per team counts double.
// 16 stones an end, 2 lantern stones, 5 weight zones, 6 AI shot calls.
// Fixed-timestep physics, a state machine for the match, input as named
// actions, and an AI skip that simulates up to 1,430 candidate shots.
import { HACK, HOUSE, LINES, WEIGHT, clamp, otherTeam, stoneInGuardZone } from "./sheet-geometry.js";
import { FIXED_STEP, anyStoneMoving, makeStone, simulateShot, stepAllStones, stoneSpeed } from "./stone-physics.js";
import { drawBrushTrail, drawSweepers, fadeBrushTrail, layBrushTrail } from "./curl-and-sweep.js";
import { countingStones, liveCountPreview, shotRock } from "./scoring-hammer.js";
import { planAiShot } from "./ai-skip.js";
import { advanceAfterStone, newMatch, nextEnd, startEnd, stonesInHand } from "./match-state.js";
import { bindInput, makeAim } from "./input-actions.js";
import { drawAimPreview, drawHarborBackdrop, drawImpactRipples, drawSheet, drawStone } from "./render-rink.js";
import { drawCallBanner, drawEndScoresStrip, drawScoreboard, drawShotCallout, drawSweepMeter, drawWeightGauge } from "./hud-scoreboard.js";
import { drawCurler, drawSkipAtHouse, drawWaitingCurlers } from "./curlers.js";
import { drawEndSummary, drawHelp, drawMatchOver, drawTitle } from "./overlays.js";
import { makeRinkSound } from "./sound-rink.js";
import { stageScreenshotScene } from "./screenshot-scenes.js";
import { lanternStatus } from "./lantern-stone.js";

const canvas = document.getElementById("curling-canvas");
const ctx = canvas.getContext("2d");
const sound = makeRinkSound();
let match = newMatch(4);
const aim = makeAim();
let trail = [], ripples = [], activeStone = null, snapshot = null;
let aimOffset = 0, preview = null, previewDirty = true;
let aiTimer = 0, aiPlan = null, sweepingNow = false, helpFrom = null;
let accumulator = 0, lastTime = performance.now(), clock = 0;

const shotName = new URLSearchParams(location.search).get("shot");
if (shotName) document.body.classList.add("shot");
const staged = shotName ? stageScreenshotScene(shotName, match, aim, trail, ripples) : null;
if (staged) { activeStone = staged.activeStone; sweepingNow = staged.sweeping; previewDirty = true; }

function refreshPreview() {
  if (match.phase !== "aim") { preview = null; return; }
  preview = simulateShot(match.stones,
    { team: "ember", x: HACK.x, y: HACK.y, angle: aim.angle + aimOffset, speed: aim.speed, spin: aim.spin });
  previewDirty = false;
}

function deliver(team, angle, speed, spin, lantern = false) {
  snapshot = match.stones.map((s) => ({ ...s }));
  const stone = makeStone(team, HACK.x, HACK.y);
  // One lantern stone per team per end: lit by choice (L / AI plan), or the
  // last stone lights itself so the gold is never wasted.
  stone.lantern = !match.lanternUsed[team] && (lantern || stonesInHand(match, team) <= 1);
  if (stone.lantern) match.lanternUsed[team] = true;
  stone.vx = Math.cos(angle) * speed; stone.vy = Math.sin(angle) * speed;
  stone.spin = spin; stone.thrown = true; stone.touched = false;
  match.stones.push(stone);
  match.thrown[team] += 1;
  activeStone = stone;
  match.phase = "sliding";
  preview = null;
}

function callShotPreset(call) {
  if (match.phase !== "aim") return;
  aim.call = call.toUpperCase();
  if (call === "draw") { aim.speed = WEIGHT.draw; aimAt(HOUSE.x - 6, HOUSE.y); }
  if (call === "guard") { aim.speed = WEIGHT.guard; aimAt(892, HOUSE.y); }
  if (call === "takeout") {
    aim.speed = WEIGHT.takeout;
    const target = shotRock(match.stones);
    aimAt(target ? target.x : HOUSE.x, target ? target.y : HOUSE.y);
  }
  previewDirty = true;
}
// Aim wide of the target: the turn brings the stone back as it slows.
function aimAt(x, y) { aim.angle = clamp(Math.atan2(y - HACK.y, x - HACK.x) - aim.spin * 0.03, -0.17, 0.17); aimOffset = 0; }

function settleStone() {
  const stone = activeStone;
  activeStone = null; sweepingNow = false; aim.sweeping = false;
  sound.setRumble(0, false);
  if (stone && stone.live && !stone.touched && stone.x < LINES.farHog) {
    stone.live = false;
    match.message = "HOGGED — short of the far hog line, stone removed";
  }
  // Free guard zone: before the 6th stone of the end, an opponent guard that was
  // removed from play is restored and the thrown stone is taken out.
  const thrownTotal = match.thrown.ember + match.thrown.frost;
  if (snapshot && thrownTotal <= 5 && stone) {
    const removedGuard = snapshot.some((before) =>
      before.team !== stone.team && stoneInGuardZone(before) &&
      !match.stones.some((now) => now.id === before.id && now.live));
    if (removedGuard) {
      match.stones = snapshot.map((s) => ({ ...s }));
      if (stone.lantern) match.lanternUsed[stone.team] = false; // gold restored with the guard
      match.message = "FREE GUARD ZONE — guard restored, thrown stone removed";
    }
  }
  snapshot = null;
  const result = advanceAfterStone(match);
  if (result && result.points > 0) sound.bell(result.points);
  if (match.phase === "ai") { aiTimer = 0.9; aiPlan = null; match.message = "Frost skip is reading the house…"; }
  if (match.phase === "aim") {
    match.message = match.hammer === "ember" && stonesInHand(match, "ember") === 1
      ? "HAMMER STONE — last stone of the end, make it count"
      : "Your stone — call the shot";
    callShotPreset("draw");
  }
  previewDirty = true;
}

function update(dt) {
  clock += dt;
  fadeBrushTrail(trail, dt);
  for (const ripple of ripples) ripple.life -= dt * 1.6;
  ripples = ripples.filter((r) => r.life > 0);
  if (match.phase === "ai") {
    aiTimer -= dt;
    if (aiTimer <= 0 && !aiPlan) {
      aiPlan = planAiShot(match.stones, "frost", stonesInHand(match, "frost"), match.hammer === "frost");
      match.lastCall = `Frost calls: ${aiPlan.callLabel}`;
      match.message = "Frost delivers…";
      aiTimer = 0.55;
    } else if (aiTimer <= 0 && aiPlan) {
      const plan = aiPlan; aiPlan = null;
      deliver("frost", plan.angle, plan.speed, plan.spin, plan.lantern && !match.lanternUsed.frost);
    }
  }
  if (match.phase === "sliding" && activeStone) {
    const mine = activeStone.team === "ember";
    sweepingNow = mine ? aim.sweeping : activeStone.x < 900 && stoneSpeed(activeStone) > 120;
    activeStone.swept = sweepingNow;
    if (sweepingNow) layBrushTrail(trail, activeStone, 1);
    sound.setRumble(stoneSpeed(activeStone), sweepingNow);
    if (!anyStoneMoving(match.stones)) settleStone();
  }
  if (previewDirty) refreshPreview();
}

function physicsStep() {
  if (match.phase !== "sliding") return;
  const events = stepAllStones(match.stones, FIXED_STEP);
  for (const event of events) {
    if (event.type === "clack" && event.power > 26) {
      ripples.push({ x: event.x, y: event.y, life: 1 });
      sound.clack(event.power);
    }
  }
}

function render() {
  drawHarborBackdrop(ctx, clock);
  drawSheet(ctx);
  drawBrushTrail(ctx, trail);
  drawWaitingCurlers(ctx, clock);
  const counters = new Set(countingStones(match.stones).stones.map((s) => s.id));
  const shot = shotRock(match.stones);
  const ordered = [...match.stones].sort((a, b) => a.y - b.y);
  for (const stone of ordered) {
    const dist = Math.round(Math.hypot(stone.x - HOUSE.x, stone.y - HOUSE.y) / 4);
    drawStone(ctx, stone, { counting: counters.has(stone.id), shot: shot && stone.id === shot.id,
      distLabel: shot && stone.id === shot.id ? `${dist}″ to button` : null });
  }
  // The defending skip stands in the house holding the broom target; the
  // thrower lunges out of the hack while aiming.
  const defending = match.turn === "ember" ? "frost" : "ember";
  drawSkipAtHouse(ctx, HOUSE.x + 102, HOUSE.y - 96, defending, clock);
  if (match.phase === "aim" || match.phase === "title") {
    drawCurler(ctx, HACK.x - 6, HACK.y + 52, "ember", { lean: 0.42, facing: 1, variant: 0 });
    const armed = aim.lantern || (!match.lanternUsed.ember && stonesInHand(match, "ember") <= 1);
    drawStone(ctx, { x: HACK.x, y: HACK.y, angle: 0.4, team: "ember", live: true, lantern: armed }, {});
  }
  if (activeStone && sweepingNow && stoneSpeed(activeStone) > 25) {
    drawSweepers(ctx, activeStone, activeStone.team, clock);
  }
  if (match.phase === "sliding" && activeStone) {
    const speed = stoneSpeed(activeStone);
    const named = `${match.message} ${match.lastCall}`.toUpperCase();
    const base = speed > 430 || named.includes("TAKEOUT") ? "💥 TAKEOUT!"
      : named.includes("GUARD") && !named.includes("DRAW") ? "🛡️ GUARD UP"
      : "🎯 DRAW TO THE BUTTON";
    const call = activeStone.lantern ? `★ LANTERN STONE ×2 — ${base}` : base;
    drawShotCallout(ctx, call, activeStone.team);
  }
  if (match.phase === "aim" && preview) drawAimPreview(ctx, preview.path, aim.spin);
  drawImpactRipples(ctx, ripples);
  drawScoreboard(ctx, match, liveCountPreview(match.stones),
    (m, team) => team === "ember" && aim.lantern && !m.lanternUsed.ember ? "ARMED ×2" : lanternStatus(m, team));
  drawWeightGauge(ctx, aim, match.phase);
  if (match.phase === "sliding" || match.phase === "ai") {
    drawCallBanner(ctx, match.message, match.lastCall);
    if (activeStone) drawSweepMeter(ctx, sweepingNow, stoneSpeed(activeStone));
  } else if (match.phase === "aim") {
    drawEndScoresStrip(ctx, match);
  }
  if (match.phase === "title") drawTitle(ctx, match);
  if (match.phase === "help") drawHelp(ctx);
  if (match.phase === "endSummary") drawEndSummary(ctx, match);
  if (match.phase === "matchOver") drawMatchOver(ctx, match);
}

function frame(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;
  if (!staged) {
    accumulator += dt;
    while (accumulator >= FIXED_STEP) { physicsStep(); accumulator -= FIXED_STEP; }
    update(dt);
  } else if (previewDirty) refreshPreview();
  render();
  requestAnimationFrame(frame);
}

function confirm() {
  sound.unlock();
  if (match.phase === "title") { startEnd(match); if (match.phase === "aim") callShotPreset("draw"); previewDirty = true; }
  else if (match.phase === "endSummary") { nextEnd(match); if (match.phase === "aim") callShotPreset("draw"); previewDirty = true; }
  else if (match.phase === "matchOver") { match = newMatch(match.totalEnds); trail = []; startEnd(match); previewDirty = true; }
  else if (match.phase === "help") { match.phase = helpFrom || "title"; }
}

bindInput(canvas, aim, {
  onAimPoint(x, y) { if (match.phase === "aim") { aimAt(x, y); previewDirty = true; } },
  onPointerDown() {
    sound.unlock();
    if (["title", "endSummary", "matchOver", "help"].includes(match.phase)) { confirm(); return; }
    if (match.phase === "aim") { deliver("ember", aim.angle + aimOffset, aim.speed, aim.spin, aim.lantern); aim.lantern = false; }
    else if (match.phase === "sliding") aim.sweeping = true;
  },
  onSpaceDown() {
    sound.unlock();
    if (["title", "endSummary", "matchOver"].includes(match.phase)) { confirm(); return; }
    if (match.phase === "aim") { deliver("ember", aim.angle + aimOffset, aim.speed, aim.spin, aim.lantern); aim.lantern = false; }
  },
  onSweepEnd() {},
  onWeightChange() { previewDirty = true; },
  onTurnChange() { previewDirty = true; },
  onFineAim(delta) { aimOffset = clamp(aimOffset + delta, -0.05, 0.05); previewDirty = true; },
  onCallShot(call) { callShotPreset(call); },
  onLantern() {
    if (match.phase !== "aim" || match.lanternUsed.ember) return;
    aim.lantern = !aim.lantern;
    match.message = aim.lantern
      ? "★ LANTERN ARMED — this gold stone counts DOUBLE if it is counting"
      : "Lantern saved — press L to light this stone";
  },
  onHelp() {
    if (match.phase === "help") { match.phase = helpFrom || "title"; }
    else { helpFrom = match.phase; match.phase = "help"; }
  },
  onMute() { sound.toggleMute(); },
  onRestart() { const ends = match.totalEnds; match = newMatch(ends); trail = []; ripples = []; activeStone = null; previewDirty = true; },
  onConfirm() { confirm(); },
  onEndsChoice() {},
});
window.addEventListener("keydown", (event) => {
  if (event.key.toLowerCase() === "f" && match.phase === "title") {
    match.totalEnds = match.totalEnds === 4 ? 6 : match.totalEnds === 6 ? 2 : 4;
  }
});
requestAnimationFrame(frame);
