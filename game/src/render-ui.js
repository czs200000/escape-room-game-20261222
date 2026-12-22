// Interface layer: title bar, the inventory shelf, the narrator line, and
// every close-up overlay (torn note, tide chart, keypad, symbol dials, the
// iron door, journal, help, title and dawn). Button geometry lives here so
// input.js hit-tests exactly what is drawn.
import { W, H, ROOM_H, PALETTE as P, ITEMS, DIAL_ANSWER } from "./config.js";
import { formatTime, locksLit } from "./state.js";
import { drawGlyph } from "./render-room.js";

function rr(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
function text(ctx, str, x, y, size, color, align = "center", weight = 600, font = "Georgia, serif") {
  ctx.fillStyle = color; ctx.textAlign = align; ctx.textBaseline = "middle";
  ctx.font = `${weight} ${size}px ${font}`; ctx.fillText(str, x, y);
}
function wrap(ctx, str, x, y, maxW, size, color, lineH = size * 1.45, align = "left", weight = 500) {
  ctx.font = `${weight} ${size}px Georgia, serif`;
  const words = str.split(" "); let lineStr = "", yy = y;
  for (const word of words) {
    if (ctx.measureText(lineStr + word).width > maxW && lineStr) {
      text(ctx, lineStr.trim(), x, yy, size, color, align, weight); yy += lineH; lineStr = "";
    }
    lineStr += word + " ";
  }
  if (lineStr.trim()) text(ctx, lineStr.trim(), x, yy, size, color, align, weight);
  return yy;
}

export const TOP_BUTTONS = [
  { id: "hint", x: 952, y: 14, w: 92, h: 34, label: "Hint (H)" },
  { id: "journal", x: 1054, y: 14, w: 104, h: 34, label: "Journal (J)" },
  { id: "help", x: 1168, y: 14, w: 92, h: 34, label: "Help (?)" },
];
export function inventorySlot(i) { return { x: 196 + i * 104, y: ROOM_H + 14, w: 92, h: 68 }; }
export const KEYPAD_KEYS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "C", "0", "←"];
export function keypadRect(i) { return { x: 520 + (i % 3) * 84, y: 330 + Math.floor(i / 3) * 64, w: 72, h: 52 }; }
export function dialRect(i) { return { x: 452 + i * 140, y: 330, w: 116, h: 116 }; }
export const OVERLAY_CLOSE = { x: 884, y: 128, w: 44, h: 44 };
export const DOOR_TURN = { x: 530, y: 500, w: 220, h: 56 };
export const START_BUTTON = { x: 490, y: 512, w: 300, h: 62 };
export const AGAIN_BUTTON = { x: 490, y: 540, w: 300, h: 58 };

function drawItemIcon(ctx, id, x, y, size) {
  if (id === "brassKey" || id === "ironKey") drawGlyph(ctx, "key", x, y, size, id === "brassKey" ? P.brassLight : "#b9c9d1");
  else if (id === "torch") {
    ctx.save(); ctx.translate(x, y); ctx.rotate(-0.5);
    rr(ctx, -size * 0.14, -size * 0.1, size * 0.28, size * 0.52, 4); ctx.fillStyle = "#3a3f4a"; ctx.fill();
    ctx.beginPath(); ctx.moveTo(-size * 0.22, -size * 0.1); ctx.lineTo(size * 0.22, -size * 0.1);
    ctx.lineTo(size * 0.13, -size * 0.36); ctx.lineTo(-size * 0.13, -size * 0.36); ctx.closePath();
    ctx.fillStyle = P.violet; ctx.fill();
    ctx.restore();
  } else if (id === "note") {
    rr(ctx, x - size * 0.3, y - size * 0.38, size * 0.6, size * 0.76, 3); ctx.fillStyle = P.paper; ctx.fill();
    for (let i = 0; i < 4; i++) { ctx.strokeStyle = "rgba(90,70,48,0.7)"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x - size * 0.2, y - size * 0.22 + i * size * 0.16); ctx.lineTo(x + size * 0.2 - (i === 3 ? size * 0.16 : 0), y - size * 0.22 + i * size * 0.16); ctx.stroke(); }
  } else if (id === "crank") {
    ctx.strokeStyle = P.brassLight; ctx.lineWidth = size * 0.1; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(x - size * 0.36, y + size * 0.3); ctx.lineTo(x - size * 0.05, y + size * 0.3);
    ctx.lineTo(x - size * 0.05, y - size * 0.28); ctx.lineTo(x + size * 0.34, y - size * 0.28); ctx.stroke();
    ctx.beginPath(); ctx.arc(x + size * 0.38, y - size * 0.28, size * 0.13, 0, Math.PI * 2); ctx.fillStyle = "#a55c3d"; ctx.fill();
  } else if (id === "fuse") {
    rr(ctx, x - size * 0.16, y - size * 0.4, size * 0.32, size * 0.8, size * 0.14);
    ctx.fillStyle = "rgba(220,240,238,0.9)"; ctx.fill();
    ctx.strokeStyle = "#b6503c"; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(x, y - size * 0.3); ctx.lineTo(x, y + size * 0.3); ctx.stroke();
    ctx.fillStyle = "#8d99a3"; ctx.fillRect(x - size * 0.16, y - size * 0.46, size * 0.32, size * 0.12);
    ctx.fillRect(x - size * 0.16, y + size * 0.34, size * 0.32, size * 0.12);
  }
}

export function drawChrome(ctx, state, now) {
  // title bar
  const bar = ctx.createLinearGradient(0, 0, 0, 60);
  bar.addColorStop(0, "rgba(6,15,20,0.92)"); bar.addColorStop(1, "rgba(6,15,20,0)");
  ctx.fillStyle = bar; ctx.fillRect(0, 0, W, 64);
  text(ctx, "THE TIDEGLASS CONSERVATORY", 24, 30, 19, "#f4e3b2", "left", 800);
  const lit = locksLit(state).filter(Boolean).length;
  text(ctx, `locks ${lit} / 3  ·  ${formatTime(state.screen === "win" ? state.elapsed : Math.max(0, now - state.startedAt))}  ·  clicks ${state.clicks}`,
    700, 30, 15.5, "rgba(207,227,222,0.9)", "center", 600, "ui-monospace, monospace");
  const stalled = now - state.lastProgressAt > 45 && state.screen === "play";
  for (const b of TOP_BUTTONS) {
    rr(ctx, b.x, b.y, b.w, b.h, 17);
    ctx.fillStyle = b.id === "hint" && stalled ? "rgba(127,176,105,0.85)" : "rgba(16,38,47,0.88)"; ctx.fill();
    ctx.strokeStyle = "rgba(232,196,118,0.65)"; ctx.lineWidth = 1.5; rr(ctx, b.x, b.y, b.w, b.h, 17); ctx.stroke();
    text(ctx, b.label, b.x + b.w / 2, b.y + b.h / 2 + 1, 15, "#f4e3b2", "center", 700);
  }
  // inventory shelf
  const shelf = ctx.createLinearGradient(0, ROOM_H, 0, H);
  shelf.addColorStop(0, "#1a2e38"); shelf.addColorStop(1, "#0c1a21");
  ctx.fillStyle = shelf; ctx.fillRect(0, ROOM_H, W, H - ROOM_H);
  ctx.fillStyle = P.brass; ctx.fillRect(0, ROOM_H, W, 3);
  text(ctx, "INVENTORY", 24, ROOM_H + 34, 14, "#c9a86a", "left", 800);
  text(ctx, "click to hold · again to examine", 24, ROOM_H + 58, 11, "rgba(207,227,222,0.65)", "left", 500);
  for (let i = 0; i < 6; i++) {
    const s = inventorySlot(i);
    const id = state.inventory[i];
    rr(ctx, s.x, s.y, s.w, s.h, 10);
    ctx.fillStyle = id && state.selected === id ? "rgba(201,151,63,0.32)" : "rgba(255,255,255,0.045)"; ctx.fill();
    ctx.strokeStyle = id && state.selected === id ? P.brassLight : "rgba(159,216,210,0.28)";
    ctx.lineWidth = id && state.selected === id ? 2.6 : 1.4; rr(ctx, s.x, s.y, s.w, s.h, 10); ctx.stroke();
    if (id) {
      drawItemIcon(ctx, id, s.x + s.w / 2, s.y + 27, 42);
      text(ctx, ITEMS[id].name, s.x + s.w / 2, s.y + 58, 12.5, "#f4e3b2", "center", 700);
      if (state.selected === id) text(ctx, "HELD", s.x + s.w - 20, s.y + 11, 9, P.brassLight, "center", 900);
    } else text(ctx, "·", s.x + s.w / 2, s.y + s.h / 2, 20, "rgba(159,216,210,0.3)");
  }
  const held = state.selected ? ITEMS[state.selected].name : "empty hands";
  text(ctx, `holding: ${held}`, 1248, ROOM_H + 34, 14, "#cfe3de", "right", 600);
  text(ctx, "Esc closes · H hint · J journal", 1248, ROOM_H + 58, 11.5, "rgba(207,227,222,0.6)", "right", 500);
  // narrator line
  if (state.message && now < state.messageUntil && state.screen === "play") {
    ctx.font = "600 17px Georgia, serif";
    const lines = [];
    let cur = "";
    for (const word of state.message.split(" ")) {
      if (ctx.measureText(cur + word).width > 800 && cur) { lines.push(cur.trim()); cur = ""; }
      cur += word + " ";
    }
    if (cur.trim()) lines.push(cur.trim());
    const bh = 30 + lines.length * 24;
    rr(ctx, (W - 860) / 2, ROOM_H - bh - 12, 860, bh, 14);
    ctx.fillStyle = "rgba(6,15,20,0.9)"; ctx.fill();
    ctx.strokeStyle = "rgba(232,196,118,0.55)"; ctx.lineWidth = 1.5;
    rr(ctx, (W - 860) / 2, ROOM_H - bh - 12, 860, bh, 14); ctx.stroke();
    lines.forEach((l, i) => text(ctx, l, W / 2, ROOM_H - bh + 14 + i * 24, 17, "#f7ecd2"));
  }
}

function panel(ctx, title, subtitle) {
  ctx.fillStyle = "rgba(4,10,14,0.72)"; ctx.fillRect(0, 0, W, ROOM_H);
  rr(ctx, 330, 108, 620, 492, 18); ctx.fillStyle = "#12262f"; ctx.fill();
  ctx.strokeStyle = P.brass; ctx.lineWidth = 2.5; rr(ctx, 330, 108, 620, 492, 18); ctx.stroke();
  text(ctx, title, W / 2, 152, 30, "#f4e3b2", "center", 800);
  if (subtitle) text(ctx, subtitle, W / 2, 188, 16, "rgba(207,227,222,0.85)");
  rr(ctx, OVERLAY_CLOSE.x, OVERLAY_CLOSE.y, OVERLAY_CLOSE.w, OVERLAY_CLOSE.h, 22);
  ctx.fillStyle = "rgba(182,80,60,0.9)"; ctx.fill();
  text(ctx, "✕", OVERLAY_CLOSE.x + 22, OVERLAY_CLOSE.y + 23, 20, "#fff", "center", 800);
}

export function drawOverlay(ctx, state, now) {
  const o = state.overlay;
  if (!o) return;
  if (o === "note") {
    panel(ctx, "The torn note", "found in the desk drawer, in a hurried hand");
    rr(ctx, 430, 224, 420, 300, 6); ctx.fillStyle = P.paper; ctx.fill();
    ctx.save(); ctx.translate(W / 2, 374); ctx.rotate(-0.015); ctx.translate(-W / 2, -374);
    wrap(ctx, "“The tide chart keeps the safe honest — read the circled hour as four digits, no colon, no mercy.", 466, 272, 350, 21, "#4a3520", 32);
    wrap(ctx, "Wind what the safe gives you. Then let the glass tell the dials their order, left to right, the way you read a sentence.", 466, 388, 350, 21, "#4a3520", 32);
    text(ctx, "— M.", 792, 492, 20, "#7a3b2e", "right", 700);
    ctx.restore();
  } else if (o === "chart") {
    panel(ctx, "Tide chart — Glass Coast", "pinned beside the window, salt-curled at the corners");
    rr(ctx, 460, 222, 360, 320, 6); ctx.fillStyle = P.paper; ctx.fill();
    text(ctx, "TODAY'S TIDES", W / 2, 258, 20, "#4a3520", "center", 800);
    const rows = [["LOW WATER", "22:40", "0.4 m"], ["HIGH WATER", "04:15", "5.9 m"], ["LOW WATER", "10:52", "0.6 m"], ["HIGH WATER", "16:31", "5.4 m"]];
    rows.forEach(([k, v, m], i) => {
      const y = 312 + i * 56;
      text(ctx, k, 496, y, 16, "#5a4630", "left", 700);
      text(ctx, v, 700, y, 24, i === 1 ? "#8c2f22" : "#5a4630", "center", 800, "ui-monospace, monospace");
      text(ctx, m, 788, y, 16, "#5a4630", "right", 600);
      if (i === 1) { ctx.strokeStyle = "#b6503c"; ctx.lineWidth = 3.5; ctx.beginPath(); ctx.ellipse(700, y, 62, 24, -0.05, 0, Math.PI * 2); ctx.stroke(); }
    });
    text(ctx, "circled twice, in red — somebody meant this one", W / 2, 574, 15, "#7a5c34");
  } else if (o === "keypad") {
    panel(ctx, "Keypad safe", "four digits · the room has already told you them");
    rr(ctx, 520, 224, 240, 72, 10); ctx.fillStyle = "#0a1418"; ctx.fill();
    ctx.strokeStyle = "rgba(159,216,210,0.5)"; ctx.lineWidth = 2; rr(ctx, 520, 224, 240, 72, 10); ctx.stroke();
    const shown = (state.keypadEntry + "····").slice(0, 4).split("").join(" ");
    text(ctx, shown, W / 2, 262, 40, "#9fd8d2", "center", 800, "ui-monospace, monospace");
    KEYPAD_KEYS.forEach((k, i) => {
      const r = keypadRect(i);
      rr(ctx, r.x, r.y, r.w, r.h, 10); ctx.fillStyle = "#1d3642"; ctx.fill();
      ctx.strokeStyle = "rgba(232,196,118,0.45)"; ctx.lineWidth = 1.5; rr(ctx, r.x, r.y, r.w, r.h, 10); ctx.stroke();
      text(ctx, k, r.x + r.w / 2, r.y + r.h / 2 + 1, 24, "#f4e3b2", "center", 800, "ui-monospace, monospace");
    });
    text(ctx, "type digits on the keyboard, or click", W / 2, 588, 14, "rgba(207,227,222,0.7)");
  } else if (o === "dials") {
    panel(ctx, "Symbol-dial cabinet", "click each dial to turn it · the glass remembers the order");
    state.dials.forEach((sym, i) => {
      const r = dialRect(i);
      ctx.beginPath(); ctx.arc(r.x + 58, r.y + 58, 56, 0, Math.PI * 2); ctx.fillStyle = "#1a2a32"; ctx.fill();
      ctx.strokeStyle = sym === DIAL_ANSWER[i] ? "#7fb069" : P.brass; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(r.x + 58, r.y + 58, 56, 0, Math.PI * 2); ctx.stroke();
      for (let tick = 0; tick < 6; tick++) {
        const a = tick * Math.PI / 3;
        ctx.strokeStyle = "rgba(232,196,118,0.6)"; ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(r.x + 58 + Math.sin(a) * 48, r.y + 58 - Math.cos(a) * 48);
        ctx.lineTo(r.x + 58 + Math.sin(a) * 54, r.y + 58 - Math.cos(a) * 54);
        ctx.stroke();
      }
      drawGlyph(ctx, sym, r.x + 58, r.y + 58, 64, "#f2e4bb");
      text(ctx, sym.toUpperCase(), r.x + 58, r.y + 140, 15, "#cfe3de", "center", 800);
      text(ctx, "click to turn", r.x + 58, r.y + 162, 12.5, "rgba(207,227,222,0.6)");
    });
    text(ctx, state.flags.glassRead ? "your journal: fern · moon · wave" : "a sentence in stained glass, somewhere in this room", W / 2, 560, 16, "#a8d69a");
  } else if (o === "door") {
    panel(ctx, "The iron door", "three locks: the safe, the dials, and this");
    const f = state.flags;
    const rows = [
      ["1 · Keypad safe", f.safeOpen, f.safeOpen ? "opened — crank taken" : "still shut"],
      ["2 · Symbol dials", f.cabinetOpen, f.cabinetOpen ? "opened — fuse & iron key" : "still shut"],
      ["3 · Power + iron key", f.powered, f.powered ? "powered — turn the iron key" : "no power: the fuse box is empty"],
    ];
    rows.forEach(([label, on, note], i) => {
      const y = 262 + i * 74;
      rr(ctx, 430, y - 30, 420, 60, 12); ctx.fillStyle = on ? "rgba(127,176,105,0.16)" : "rgba(182,80,60,0.13)"; ctx.fill();
      ctx.beginPath(); ctx.arc(472, y, 17, 0, Math.PI * 2); ctx.fillStyle = on ? "#7fb069" : "#5a3530"; ctx.fill();
      text(ctx, on ? "✓" : "✕", 472, y + 1, 18, "#fff", "center", 900);
      text(ctx, label, 506, y - 11, 19, "#f4e3b2", "left", 800);
      text(ctx, note, 506, y + 15, 14.5, "rgba(207,227,222,0.85)", "left", 500);
    });
    rr(ctx, DOOR_TURN.x, DOOR_TURN.y, DOOR_TURN.w, DOOR_TURN.h, 28);
    ctx.fillStyle = f.powered ? P.brass : "#3a444c"; ctx.fill();
    text(ctx, "Turn the iron key", W / 2, DOOR_TURN.y + 29, 20, f.powered ? "#241a08" : "#9db3bc", "center", 800);
  } else if (o === "journal") {
    panel(ctx, "Journal", "what the room has told you so far");
    if (!state.journal.length) text(ctx, "Nothing yet. Start with something green.", W / 2, 330, 18, "#cfe3de");
    state.journal.forEach((entry, i) => {
      text(ctx, "·", 420, 252 + i * 42, 22, P.brassLight, "center", 900);
      wrap(ctx, entry, 446, 252 + i * 42, 430, 17.5, "#e8f0ec", 24);
    });
  } else if (o === "help") {
    panel(ctx, "How to escape", "one room, three locks, dawn outside");
    const lines = [
      "Click anything that catches your eye — the room answers.",
      "Found objects land on the inventory shelf. Click one to hold it,",
      "then click where it belongs. Click a held object again to examine it.",
      "Clues chain: each lock's answer is written somewhere in plain sight.",
      "Keyboard: digits work the keypad, H asks for a hint (after a stall),",
      "J opens the journal, Esc closes a close-up, R restarts.",
      "The three lamps over the door are your progress: safe, dials, door.",
    ];
    lines.forEach((l, i) => text(ctx, l, W / 2, 268 + i * 40, 18.5, "#e8f0ec"));
  }
  void now;
}

export function drawTitle(ctx, state, t) {
  ctx.fillStyle = "rgba(4,10,14,0.55)"; ctx.fillRect(0, 0, W, ROOM_H);
  text(ctx, "THE TIDEGLASS", W / 2, 168, 64, "#f4e3b2", "center", 800);
  text(ctx, "CONSERVATORY", W / 2, 238, 64, "#9fd8d2", "center", 800);
  drawGlyph(ctx, "fern", W / 2 - 90, 312, 52, "#7fb069");
  drawGlyph(ctx, "moon", W / 2, 312, 52, "#e8c476");
  drawGlyph(ctx, "wave", W / 2 + 90, 312, 52, "#9fd8d2");
  wrap(ctx, "Rain, a stopped clock, and a door with three locks. Search the fern, read the tide chart, crack the keypad safe, turn the symbol dials — and be out before the tide turns.", W / 2, 378, 760, 20, "#e8f0ec", 30, "center");
  const pulse = 1 + Math.sin(t * 2.6) * 0.015;
  ctx.save(); ctx.translate(W / 2, START_BUTTON.y + 31); ctx.scale(pulse, pulse); ctx.translate(-W / 2, -(START_BUTTON.y + 31));
  rr(ctx, START_BUTTON.x, START_BUTTON.y, START_BUTTON.w, START_BUTTON.h, 31);
  ctx.fillStyle = P.brass; ctx.fill();
  text(ctx, "Begin the escape", W / 2, START_BUTTON.y + 32, 24, "#241a08", "center", 800);
  ctx.restore();
  text(ctx, "mouse + keyboard · about five minutes · hints if you stall", W / 2, 606, 15, "rgba(207,227,222,0.8)");
  void state;
}

export function drawWin(ctx, state) {
  ctx.fillStyle = "rgba(20,16,10,0.45)"; ctx.fillRect(0, 0, W, ROOM_H);
  text(ctx, "OUT — INTO THE DAWN", W / 2, 170, 54, "#fff3cf", "center", 800);
  wrap(ctx, "The iron door swings on oiled hinges. Salt air, wet grass, the tide going out silver — and behind you, a cat still asleep on the warm rug.", W / 2, 248, 780, 20, "#fdf6e0", 30, "center");
  const mins = state.elapsed;
  const rank = state.hintsUsed === 0 && mins < 300 ? "Tide-reader — flawless" : state.hintsUsed <= 2 ? "Conservatory guest — escaped in style" : "Out is out — the tide forgives";
  rr(ctx, 440, 340, 400, 150, 16); ctx.fillStyle = "rgba(6,15,20,0.82)"; ctx.fill();
  ctx.strokeStyle = P.brass; ctx.lineWidth = 2; rr(ctx, 440, 340, 400, 150, 16); ctx.stroke();
  text(ctx, `time  ${formatTime(mins)}`, W / 2, 378, 22, "#f4e3b2", "center", 700, "ui-monospace, monospace");
  text(ctx, `clicks ${state.clicks}   ·   hints ${state.hintsUsed}`, W / 2, 416, 18, "#cfe3de", "center", 600, "ui-monospace, monospace");
  text(ctx, rank, W / 2, 456, 18, "#a8d69a", "center", 700);
  rr(ctx, AGAIN_BUTTON.x, AGAIN_BUTTON.y, AGAIN_BUTTON.w, AGAIN_BUTTON.h, 29);
  ctx.fillStyle = P.brass; ctx.fill();
  text(ctx, "Escape again", W / 2, AGAIN_BUTTON.y + 30, 22, "#241a08", "center", 800);
}
