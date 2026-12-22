// Screenshot presets (?shot=cover|keypad|dials|escape): each one parks the
// game in a real, reachable state — inventory filled by the actual chain,
// locks lit by the actual flags — so the cover shows a complete escape
// room at a glance: one room, three locks, the circled clue, a keypad and
// the shelf of found things.
import { say, logJournal } from "./state.js";

export function applyShot(state, shot, now) {
  if (!shot) return false;
  state.screen = "play";
  state.startedAt = now - 154;
  state.lastProgressAt = now;
  state.clicks = 23;
  const f = state.flags;
  const base = () => {
    f.fernSearched = true; f.drawerOpen = true; f.chartRead = true; f.glassRead = true;
    state.found = { brassKey: true, torch: true, note: true };
    state.inventory = ["brassKey", "torch", "note"];
    logJournal(state, "Brass key hidden in the fern pot.");
    logJournal(state, "Tide chart: high tide 04:15, circled twice in red.");
    logJournal(state, "Stained glass, left to right: fern, moon, wave.");
  };
  if (shot === "cover") {
    base();
    f.safeOpen = true; f.orreryWound = true;
    state.found.crank = true; state.inventory.push("crank");
    state.selected = "crank";
    state.dials = ["fern", "moon", "star"];
    state.hover = "cabinet";
    say(state, "Safe open, orrery wound — the dial cabinet is next. Fern, moon… and the glass says wave.", now, 9999);
  } else if (shot === "keypad") {
    base();
    state.selected = "note";
    state.keypadEntry = "041";
    state.overlay = "keypad";
  } else if (shot === "dials") {
    base();
    f.safeOpen = true; f.orreryWound = true;
    state.found.crank = true; state.inventory.push("crank");
    state.selected = "crank";
    state.dials = ["fern", "moon", "star"];
    state.overlay = "dials";
  } else if (shot === "escape") {
    base();
    f.safeOpen = true; f.orreryWound = true; f.cabinetOpen = true;
    f.powered = true; f.keyTurned = true; f.escaped = true;
    state.found = { ...state.found, crank: true, fuse: true, ironKey: true };
    state.inventory = ["brassKey", "torch", "note", "crank", "ironKey"];
    state.selected = "ironKey";
    state.dials = ["fern", "moon", "wave"];
    state.screen = "win";
    state.elapsed = 274;
    state.clicks = 41;
  } else return false;
  return true;
}
