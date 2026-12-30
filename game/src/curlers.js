// The people on the ice, drawn top-down like the sheet: two sweepers scrubbing
// ahead of a running stone, the skip standing in the house holding the broom
// as the target, the thrower lunging out of the hack, and teammates waiting
// along the boards. Original Harborlight kit — Ember rust, Frost teal.
import { TEAMS } from "./sheet-geometry.js";

const SKIN = ["#f2c49b", "#d99a68", "#a96b42", "#f7d7b5"];

// One curler, seen from above at a slight angle so jacket, head and broom all
// read at contact-sheet size. `lean` tilts the body toward the direction of
// travel; `scrub` oscillates the broom head while sweeping.
export function drawCurler(ctx, x, y, teamId, options = {}) {
  const team = TEAMS[teamId];
  const lean = options.lean || 0;            // radians, body pitch toward +x
  const facing = options.facing ?? 1;        // 1 = toward house, -1 = toward hack
  const scrub = options.scrub || 0;          // -1..1 broom oscillation
  const skin = SKIN[options.variant % SKIN.length || 0];
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(facing, 1);
  // Soft shadow on the ice.
  ctx.fillStyle = "rgba(35,70,100,.28)";
  ctx.beginPath(); ctx.ellipse(3, 26, 20, 7, 0, 0, 7); ctx.fill();
  ctx.rotate(lean);
  // Legs: one planted, one trailing (the delivery lunge / sweeping stride).
  ctx.strokeStyle = "#26313d"; ctx.lineWidth = 8; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(-2, 8); ctx.lineTo(10, 24); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-4, 8); ctx.lineTo(-16, 22); ctx.stroke();
  // Shoes: slider white, gripper dark.
  ctx.fillStyle = "#f4f8fb"; ctx.beginPath(); ctx.ellipse(13, 26, 8, 4.4, 0.2, 0, 7); ctx.fill();
  ctx.fillStyle = "#1c242e"; ctx.beginPath(); ctx.ellipse(-19, 24, 8, 4.4, -0.2, 0, 7); ctx.fill();
  // Jacket body in team colour with a white chest stripe.
  const jacket = ctx.createLinearGradient(0, -22, 0, 16);
  jacket.addColorStop(0, team.light); jacket.addColorStop(0.35, team.main); jacket.addColorStop(1, team.dark);
  ctx.fillStyle = jacket;
  ctx.beginPath(); ctx.ellipse(0, -2, 15, 19, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = "rgba(20,35,50,.45)"; ctx.lineWidth = 1.6; ctx.stroke();
  ctx.fillStyle = "rgba(255,255,255,.92)";
  ctx.beginPath(); ctx.roundRect(-13, -6, 26, 6, 3); ctx.fill();
  ctx.save(); ctx.scale(facing, 1);   // un-mirror the chest lettering
  ctx.fillStyle = team.dark; ctx.font = "900 9px Georgia"; ctx.textAlign = "center";
  ctx.fillText(team.name, 0, 1.5); ctx.restore();
  // Arms reaching to the broom handle.
  const handX = 24 + scrub * 5, handY = 2 + scrub * 7;
  ctx.strokeStyle = team.dark; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(8, -10); ctx.lineTo(handX, handY - 8); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(9, 6); ctx.lineTo(handX - 3, handY + 9); ctx.stroke();
  ctx.fillStyle = skin;
  ctx.beginPath(); ctx.arc(handX, handY - 8, 4.4, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.arc(handX - 3, handY + 9, 4.4, 0, 7); ctx.fill();
  // Head with a team beanie and pom.
  ctx.fillStyle = skin; ctx.beginPath(); ctx.arc(2, -24, 10, 0, 7); ctx.fill();
  ctx.fillStyle = team.main;
  ctx.beginPath(); ctx.arc(2, -27, 10.4, Math.PI, 0); ctx.fill();
  ctx.fillRect(-8.4, -29, 20.8, 5);
  ctx.fillStyle = "#ffffff"; ctx.beginPath(); ctx.arc(2, -38, 4.6, 0, 7); ctx.fill();
  ctx.restore();
  return { handX: x + facing * (24 + scrub * 5), handY: y + 2 + scrub * 7 };
}

// A curling broom: long handle from the sweeper's hands to a wide brush head
// scrubbing the ice just ahead of the stone.
export function drawBroom(ctx, fromX, fromY, headX, headY, teamId, angle) {
  const team = TEAMS[teamId];
  ctx.save();
  ctx.strokeStyle = "#8a5a2b"; ctx.lineWidth = 4.6; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(fromX, fromY); ctx.lineTo(headX, headY); ctx.stroke();
  ctx.translate(headX, headY); ctx.rotate(angle);
  ctx.fillStyle = "rgba(35,70,100,.25)";
  ctx.beginPath(); ctx.ellipse(2, 5, 9, 24, 0, 0, 7); ctx.fill();
  ctx.fillStyle = team.main;
  ctx.beginPath(); ctx.roundRect(-8, -25, 16, 50, 7); ctx.fill();
  ctx.strokeStyle = team.dark; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = "rgba(255,255,255,.9)";
  for (let i = -20; i <= 20; i += 5.7) ctx.fillRect(-8, i, 16, 2.6);
  ctx.restore();
}

// The skip in the house: standing behind the button, broom planted as the
// target the thrower aims at, free arm pointing the line.
export function drawSkipAtHouse(ctx, x, y, teamId, time) {
  const bob = Math.sin(time * 2.4) * 1.6;
  drawBroom(ctx, x - 6, y + 6 + bob, x - 30, y + 34, teamId, 0.5);
  drawCurler(ctx, x, y + bob, teamId, { facing: -1, variant: 1 });
  const team = TEAMS[teamId];
  ctx.save();
  ctx.fillStyle = "rgba(13,24,40,.85)";
  ctx.beginPath(); ctx.roundRect(x - 44, y - 66 + bob, 88, 20, 9); ctx.fill();
  ctx.fillStyle = team.light; ctx.font = "900 12px Georgia"; ctx.textAlign = "center";
  ctx.fillText(`${team.name} SKIP`, x, y - 52 + bob);
  ctx.restore();
}

// Teammates waiting along the top boards, brooms resting, watching the end.
export function drawWaitingCurlers(ctx, time) {
  const spots = [
    { x: 300, team: "ember", variant: 2 }, { x: 368, team: "ember", variant: 3 },
    { x: 560, team: "frost", variant: 0 }, { x: 628, team: "frost", variant: 2 },
  ];
  for (const spot of spots) {
    const bob = Math.sin(time * 1.8 + spot.x) * 1.3;
    drawCurler(ctx, spot.x, 602 + bob, spot.team, { facing: 1, variant: spot.variant });
  }
}
