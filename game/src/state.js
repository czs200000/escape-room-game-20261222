// Game state: one plain object every other module reads and mutates.
// Progress flags form the puzzle chain; `stage()` names where the player is
// so hints, lock lamps and the journal all agree with each other.
export function createState() {
  return {
    screen: "title", // title | play | win
    overlay: null, // null | note | chart | keypad | dials | door | journal | help
    startedAt: 0,
    elapsed: 0,
    clicks: 0,
    hintsUsed: 0,
    failures: 0,
    lastProgressAt: 0,
    inventory: [], // item ids, in pickup order
    selected: null, // item id held ready to use
    found: {}, // item id -> true once picked up
    flags: {
      fernSearched: false,
      drawerOpen: false,
      chartRead: false,
      glassRead: false,
      safeOpen: false,
      orreryWound: false,
      cabinetOpen: false,
      powered: false,
      keyTurned: false,
      escaped: false,
    },
    keypadEntry: "",
    dials: ["star", "shell", "key"], // deliberately wrong starting faces
    message: "",
    messageUntil: 0,
    journal: [],
    shake: 0,
    hover: null,
    rainSeed: 7,
  };
}

export function say(state, text, now, seconds = 4.2) {
  state.message = text;
  state.messageUntil = now + seconds;
  const el = document.getElementById("status");
  if (el) el.textContent = text;
}

export function logJournal(state, text) {
  if (!state.journal.includes(text)) state.journal.push(text);
}

export function give(state, itemId, now, announce) {
  if (state.found[itemId]) return false;
  state.found[itemId] = true;
  state.inventory.push(itemId);
  state.selected = itemId;
  state.lastProgressAt = now;
  if (announce) say(state, announce, now, 4.6);
  return true;
}

export function progress(state, now) {
  state.lastProgressAt = now;
}

// The chain, in the order a solver is meant to walk it. Used for hints and
// for the three lock lamps over the door.
export function stage(state) {
  const f = state.flags;
  if (f.escaped) return 8;
  if (f.powered) return 7;
  if (f.cabinetOpen) return 6;
  if (f.orreryWound) return 5;
  if (f.safeOpen) return 4;
  if (f.drawerOpen) return 3;
  if (state.found.brassKey) return 2;
  if (f.fernSearched) return 1;
  return 0;
}

export function locksLit(state) {
  const f = state.flags;
  return [f.safeOpen, f.cabinetOpen, f.powered && f.keyTurned];
}

export function formatTime(seconds) {
  const s = Math.max(0, Math.floor(seconds));
  return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
}
