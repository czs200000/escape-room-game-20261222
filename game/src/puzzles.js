// The puzzle chain. Every hotspot click lands here; each lock answers the
// clue that precedes it, so the room can be solved by reading it:
//   fern -> brass key -> desk drawer -> note + violet torch
//   tide chart (04:15 circled) -> keypad safe -> crank handle
//   crank -> orrery winds, stained glass reads fern / moon / wave
//   symbol dials -> glass fuse + iron key -> fuse box -> powered door
import { SAFE_CODE, DIAL_SYMBOLS, DIAL_ANSWER, ITEMS } from "./config.js";
import { say, give, logJournal, progress, stage } from "./state.js";
import { sfx } from "./audio.js";

function need(state, now, itemId, text) {
  state.failures++;
  sfx.deny();
  say(state, text, now);
  if (state.inventory.includes(itemId)) state.selected = itemId;
}

export function interact(state, id, now) {
  const f = state.flags;
  switch (id) {
    case "fern":
      if (!f.fernSearched) {
        f.fernSearched = true;
        progress(state, now);
        give(state, "brassKey", now, "Under the fern's damp soil: a brass key. Someone hid it in plain sight.");
        logJournal(state, "Brass key hidden in the fern pot.");
        sfx.pickup();
      } else say(state, "Only soil and a very smug fern.", now);
      break;
    case "books":
      say(state, state.selected === "torch"
        ? "The violet beam picks out one spine: 'TIDES OF THE GLASS COAST'. Its neighbour leans like it was pulled often."
        : "Botany, tides, clockwork. One spine is polished by thumbs: 'TIDES OF THE GLASS COAST'.", now);
      sfx.click();
      break;
    case "window":
      say(state, "Rain needling the glass, the tide coming in black and silver. The moon is exactly over the fern bed.", now);
      sfx.thunder();
      break;
    case "chart":
      state.overlay = "chart";
      if (!f.chartRead) { f.chartRead = true; logJournal(state, "Tide chart: high tide 04:15, circled twice in red."); }
      sfx.click();
      break;
    case "clock":
      say(state, f.orreryWound
        ? "The pendulum swings again, keeping tide-time: four-fifteen, always four-fifteen."
        : "Stopped at 4:15. The pendulum hangs like it is listening for something to wind it.", now);
      sfx.click();
      break;
    case "glass":
      if (!f.glassRead) { f.glassRead = true; logJournal(state, "Stained glass, left to right: fern, moon, wave."); progress(state, now); }
      say(state, "Stained glass in three panels: a fern, a moon, a wave. Left to right, like a sentence.", now);
      sfx.click();
      break;
    case "desk":
      say(state, "Ink, a cold cup of tea, and a tide table open at today. The drawer below is locked.", now);
      sfx.click();
      break;
    case "drawer":
      if (f.drawerOpen) { state.overlay = "note"; break; }
      if (state.selected === "brassKey" || state.inventory.includes("brassKey")) {
        if (state.selected !== "brassKey") { need(state, now, "brassKey", "The drawer lock is brass. Select the brass key on the shelf, then try again."); break; }
        f.drawerOpen = true; progress(state, now);
        sfx.keyTurn(); setTimeout(() => sfx.drawer(), 180);
        give(state, "torch", now, "The drawer sighs open: a violet torch and a torn note.");
        give(state, "note", now);
        state.selected = "note";
        logJournal(state, "Drawer: violet torch + torn note about the tide chart.");
        state.overlay = "note";
      } else need(state, now, "brassKey", "Locked. A small brass lock, and no key in hand yet. Search the room's green corners.");
      break;
    case "safe":
      if (f.safeOpen) say(state, "The safe stands open and empty, smelling of machine oil.", now);
      else { state.overlay = "keypad"; state.keypadEntry = ""; sfx.click(); }
      break;
    case "orrery":
      if (f.orreryWound) { say(state, "Planets circle a brass sun. The moon pointer rests on a fern engraved in the base.", now); break; }
      if (state.selected === "crank") {
        f.orreryWound = true; progress(state, now);
        sfx.crank(); setTimeout(() => sfx.chime(), 650);
        say(state, "The crank bites. Planets swing, the clock wakes — and a panel under the orrery clicks loose, baring the dial cabinet's latch.", now, 5.4);
        logJournal(state, "Orrery wound: the symbol-dial cabinet can now be opened.");
      } else if (state.inventory.includes("crank")) need(state, now, "crank", "A square socket waits on the orrery's side. Select the crank handle first.");
      else say(state, "A brass orrery, planets frozen mid-orbit. Its side socket is empty — it wants a crank.", now);
      break;
    case "cabinet":
      if (f.cabinetOpen) { say(state, "The cabinet is open; velvet dents show where a fuse and a key lay.", now); break; }
      if (!f.orreryWound) { need(state, now, "crank", "Three symbol dials — but the latch is seized. Something in this room must be wound first."); break; }
      state.overlay = "dials"; sfx.click();
      break;
    case "fusebox":
      if (f.powered) { say(state, "The new fuse glows faintly. The door circuit hums.", now); break; }
      if (state.selected === "fuse") {
        f.powered = true; progress(state, now);
        state.inventory = state.inventory.filter((i) => i !== "fuse");
        state.selected = state.inventory.includes("ironKey") ? "ironKey" : null;
        sfx.power();
        say(state, "The fuse seats with a tick. Lamps bloom, the door's third lock lamp turns green — power is back.", now, 5.2);
        logJournal(state, "Fuse fitted: the iron door is powered.");
      } else if (state.inventory.includes("fuse")) need(state, now, "fuse", "An empty fuse slot, contacts bright. Select the glass fuse, then fit it.");
      else say(state, "Fuse box: one slot empty, scorch marks around it. The door will not move without power.", now);
      break;
    case "door":
      state.overlay = "door"; sfx.click();
      break;
    case "cat":
      sfx.cat();
      say(state, "The cat opens one eye from the top of the bookshelf, judges your progress, and goes back to sleep.", now);
      break;
    case "rug":
      say(state, "A woven rug: fern, moon, wave, fern, moon, wave — the conservatory's whole vocabulary.", now);
      sfx.click();
      break;
    default:
      sfx.click();
  }
}

export function keypadPress(state, key, now) {
  if (key === "C") { state.keypadEntry = ""; sfx.click(); return; }
  if (key === "←") { state.keypadEntry = state.keypadEntry.slice(0, -1); sfx.click(); return; }
  if (!/^\d$/.test(key) || state.keypadEntry.length >= 4) return;
  state.keypadEntry += key;
  sfx.beep(key);
  if (state.keypadEntry.length === 4) {
    if (state.keypadEntry === SAFE_CODE) {
      state.flags.safeOpen = true; progress(state, now);
      state.overlay = null;
      sfx.chime();
      give(state, "crank", now, "04:15 — high tide. The safe opens on a crank handle, oiled and ready.");
      logJournal(state, "Safe code 0415 (circled high tide). Crank handle inside.");
    } else {
      state.failures++; state.shake = 1;
      sfx.deny();
      say(state, "The keypad blinks red. Four digits, and the room has already told you them somewhere.", now);
      state.keypadEntry = "";
    }
  }
}

export function dialTurn(state, index, now) {
  if (state.flags.cabinetOpen) return;
  const cur = DIAL_SYMBOLS.indexOf(state.dials[index]);
  state.dials[index] = DIAL_SYMBOLS[(cur + 1) % DIAL_SYMBOLS.length];
  sfx.dial();
  if (state.dials.join() === DIAL_ANSWER.join()) {
    state.flags.cabinetOpen = true; progress(state, now);
    state.overlay = null;
    sfx.chime();
    give(state, "fuse", now, "Fern, moon, wave — the cabinet opens: a glass fuse and a heavy iron key.");
    give(state, "ironKey", now);
    state.selected = "fuse";
    logJournal(state, "Dials fern/moon/wave: glass fuse + iron key.");
  }
}

export function doorAttempt(state, now) {
  const f = state.flags;
  if (!f.powered) { need(state, now, "fuse", "The iron door is dead weight without power. Its fuse box is on the wall beside it."); return; }
  if (!state.inventory.includes("ironKey")) { say(state, "Power hums, but the keyhole is empty. An iron key exists somewhere in this room.", now); sfx.deny(); return; }
  if (state.selected !== "ironKey") { need(state, now, "ironKey", "Select the iron key on the shelf, then turn it in the door."); return; }
  f.keyTurned = true; f.escaped = true;
  state.overlay = null;
  state.screen = "win";
  state.elapsed = now - state.startedAt;
  sfx.keyTurn(); setTimeout(() => { sfx.door(); sfx.win(); }, 350);
  logJournal(state, "Iron key turned. Out into the dawn.");
}

const HINTS = [
  "Something green is hiding something small. Search the fern.",
  "The brass key fits one lock in this room — low, wooden, in the desk.",
  "Select the brass key on the shelf, then click the desk drawer.",
  "Read the note, then look at the wall chart it points to. A circled time is four digits.",
  "The safe wants the circled high tide as HHMM. The crank inside fits the orrery.",
  "Wind the orrery, then read the stained glass left to right for the dial cabinet.",
  "Fern, moon, wave. The cabinet holds a fuse and the iron key.",
  "Fit the fuse in the box beside the door — select it first — then turn the iron key.",
  "You are already out. Breathe.",
];

export function requestHint(state, now) {
  const stalled = now - state.lastProgressAt > 45 || state.failures >= 2;
  if (!stalled && state.hintsUsed === 0) {
    say(state, "The room is still talking to you — keep looking. (Hints wake after a stall, or press H again to insist.)", now);
    state.failures++; // insisting counts toward waking the hint
    return;
  }
  state.hintsUsed++;
  say(state, `Hint: ${HINTS[stage(state)]}`, now, 6);
  sfx.click();
}

export function examineItem(state, itemId, now) {
  if (itemId === "note") { state.overlay = "note"; return; }
  say(state, `${ITEMS[itemId].name} — ${ITEMS[itemId].blurb}`, now);
}
