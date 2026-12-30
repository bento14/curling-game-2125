// Input abstraction: raw mouse/keyboard become named curling actions, so the
// match logic never reads a key code. Mouse aims, wheel/W-S set the weight,
// Q/E choose the turn, SPACE delivers and then becomes the sweep.
import { clamp, WEIGHT } from "./sheet-geometry.js";

export function makeAim() {
  return { angle: 0, speed: WEIGHT.draw, spin: 1, call: "DRAW", sweeping: false, lantern: false, mouseX: 1032, mouseY: 386 };
}

export function bindInput(canvas, aim, actions) {
  const toCanvas = (event) => {
    const rect = canvas.getBoundingClientRect();
    return { x: (event.clientX - rect.left) * canvas.width / rect.width,
             y: (event.clientY - rect.top) * canvas.height / rect.height };
  };
  canvas.addEventListener("pointermove", (event) => {
    const p = toCanvas(event);
    aim.mouseX = p.x; aim.mouseY = p.y;
    actions.onAimPoint(p.x, p.y);
  });
  canvas.addEventListener("pointerdown", (event) => {
    const p = toCanvas(event);
    actions.onPointerDown(p.x, p.y);
  });
  window.addEventListener("pointerup", () => { aim.sweeping = false; actions.onSweepEnd(); });
  canvas.addEventListener("wheel", (event) => {
    event.preventDefault();
    aim.speed = clamp(aim.speed - Math.sign(event.deltaY) * 7, WEIGHT.min, WEIGHT.max);
    actions.onWeightChange();
  }, { passive: false });
  window.addEventListener("keydown", (event) => {
    const key = event.key.toLowerCase();
    if (key === " ") { event.preventDefault(); if (!event.repeat) actions.onSpaceDown(); aim.sweeping = true; }
    else if (key === "q") { aim.spin = -1; actions.onTurnChange(); }
    else if (key === "e") { aim.spin = 1; actions.onTurnChange(); }
    else if (key === "w" || key === "arrowup") { aim.speed = clamp(aim.speed + 6, WEIGHT.min, WEIGHT.max); actions.onWeightChange(); }
    else if (key === "s" || key === "arrowdown") { aim.speed = clamp(aim.speed - 6, WEIGHT.min, WEIGHT.max); actions.onWeightChange(); }
    else if (key === "a" || key === "arrowleft") actions.onFineAim(-0.0022);
    else if (key === "d" || key === "arrowright") actions.onFineAim(0.0022);
    else if (key === "1") actions.onCallShot("draw");
    else if (key === "2") actions.onCallShot("guard");
    else if (key === "3") actions.onCallShot("takeout");
    else if (key === "l") actions.onLantern();
    else if (key === "h") actions.onHelp();
    else if (key === "m") actions.onMute();
    else if (key === "r") actions.onRestart();
    else if (key === "enter") actions.onConfirm();
  });
  window.addEventListener("keyup", (event) => {
    if (event.key === " ") { aim.sweeping = false; actions.onSweepEnd(); }
  });
}
