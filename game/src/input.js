// Mouse and keyboard: converts pointer events to logical room coordinates,
// routes clicks to overlays first, then the inventory shelf, then hotspots
// (smallest rectangle wins, so the drawer beats the desk). Keyboard works
// the keypad, hints, journal and restart.
import { W, H, HOTSPOTS } from "./config.js";
import { interact, keypadPress, dialTurn, doorAttempt, requestHint, examineItem } from "./puzzles.js";
import { TOP_BUTTONS, inventorySlot, KEYPAD_KEYS, keypadRect, dialRect, OVERLAY_CLOSE, DOOR_TURN, START_BUTTON, AGAIN_BUTTON } from "./render-ui.js";
import { ensureAudio, sfx } from "./audio.js";
import { say } from "./state.js";

const inside = (p, r) => p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h;

export function attachInput(canvas, state, hooks) {
  function toLogical(event) {
    // Invert main.js's letterbox: the 1280x720 stage is centred and scaled
    // to fit, so pointer coordinates must undo that offset and scale.
    const rect = canvas.getBoundingClientRect();
    const scale = Math.min(rect.width / W, rect.height / H);
    return {
      x: (event.clientX - rect.left - (rect.width - W * scale) / 2) / scale,
      y: (event.clientY - rect.top - (rect.height - H * scale) / 2) / scale,
    };
  }
  function hotspotAt(p) {
    return HOTSPOTS.filter((h) => inside(p, h))
      .sort((a, b) => a.w * a.h - b.w * b.h)[0] || null;
  }

  canvas.addEventListener("pointermove", (event) => {
    const p = toLogical(event);
    const hot = state.screen === "play" && !state.overlay ? hotspotAt(p) : null;
    state.hover = hot ? hot.id : null;
    canvas.style.cursor = hot || state.overlay || state.screen !== "play" ? "pointer" : "default";
  });

  canvas.addEventListener("pointerdown", (event) => {
    ensureAudio();
    const now = hooks.now();
    const p = toLogical(event);
    if (state.screen === "title") {
      if (inside(p, START_BUTTON)) hooks.start();
      return;
    }
    if (state.screen === "win") {
      if (inside(p, AGAIN_BUTTON)) hooks.restart();
      return;
    }
    state.clicks++;
    for (const b of TOP_BUTTONS) {
      if (inside(p, b)) {
        if (b.id === "hint") requestHint(state, now);
        else state.overlay = state.overlay === b.id ? null : b.id;
        sfx.click();
        return;
      }
    }
    if (state.overlay) {
      if (inside(p, OVERLAY_CLOSE)) { state.overlay = null; sfx.click(); return; }
      if (state.overlay === "keypad") {
        KEYPAD_KEYS.forEach((k, i) => { if (inside(p, keypadRect(i))) keypadPress(state, k, now); });
      } else if (state.overlay === "dials") {
        for (let i = 0; i < 3; i++) if (inside(p, dialRect(i))) dialTurn(state, i, now);
      } else if (state.overlay === "door") {
        if (inside(p, DOOR_TURN)) doorAttempt(state, now);
      }
      return;
    }
    // inventory shelf
    for (let i = 0; i < state.inventory.length; i++) {
      if (inside(p, inventorySlot(i))) {
        const id = state.inventory[i];
        if (state.selected === id) examineItem(state, id, now);
        else { state.selected = id; sfx.click(); say(state, `Holding the ${id === "note" ? "torn note" : "object"} — click where it belongs.`, now, 2.6); }
        return;
      }
    }
    const hot = hotspotAt(p);
    if (hot) interact(state, hot.id, now);
  });

  window.addEventListener("keydown", (event) => {
    ensureAudio();
    const now = hooks.now();
    const key = event.key;
    if (state.screen === "title" && (key === "Enter" || key === " ")) { hooks.start(); return; }
    if (state.screen === "win" && (key === "Enter" || key === "r" || key === "R")) { hooks.restart(); return; }
    if (state.screen !== "play") return;
    if (key === "Escape") { state.overlay = null; return; }
    if (state.overlay === "keypad") {
      if (/^\d$/.test(key)) keypadPress(state, key, now);
      else if (key === "Backspace") keypadPress(state, "←", now);
      else if (key === "c" || key === "C") keypadPress(state, "C", now);
      return;
    }
    if (key === "h" || key === "H") requestHint(state, now);
    else if (key === "j" || key === "J") state.overlay = state.overlay === "journal" ? null : "journal";
    else if (key === "?") state.overlay = state.overlay === "help" ? null : "help";
    else if (key === "r" || key === "R") hooks.restart();
    else if (/^[1-6]$/.test(key)) {
      const id = state.inventory[Number(key) - 1];
      if (id) { state.selected = id; sfx.click(); }
    }
  });
}
