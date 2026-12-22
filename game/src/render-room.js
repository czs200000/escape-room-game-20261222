// Drawing the one room, in a single frame: arched window and rain, tide
// chart, stopped clock, stained glass, desk, keypad safe, orrery, dial
// cabinet, fuse box and the three-lock iron door. Everything is vector
// shapes on canvas — no image files — lit by a desk lamp and the moon.
import { W, ROOM_H, PALETTE as P, HOTSPOTS } from "./config.js";
import { locksLit } from "./state.js";

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}
function fill(ctx, color) { ctx.fillStyle = color; ctx.fill(); }
function line(ctx, x1, y1, x2, y2, color, width = 2) {
  ctx.strokeStyle = color; ctx.lineWidth = width; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
}
function circle(ctx, x, y, r, color) { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); fill(ctx, color); }
function text(ctx, str, x, y, size, color, align = "center", weight = 600, font = "Georgia, serif") {
  ctx.fillStyle = color; ctx.textAlign = align; ctx.textBaseline = "middle";
  ctx.font = `${weight} ${size}px ${font}`;
  ctx.fillText(str, x, y);
}

export function drawGlyph(ctx, symbol, x, y, size, color) {
  ctx.save(); ctx.translate(x, y); ctx.strokeStyle = color; ctx.fillStyle = color;
  ctx.lineWidth = Math.max(2, size * 0.09); ctx.lineCap = "round";
  if (symbol === "fern") {
    line(ctx, 0, size * 0.45, 0, -size * 0.45, color, size * 0.08);
    for (let i = 0; i < 5; i++) {
      const yy = size * 0.32 - i * size * 0.17, len = size * (0.42 - i * 0.06);
      line(ctx, 0, yy, -len, yy - size * 0.16, color, size * 0.07);
      line(ctx, 0, yy, len, yy - size * 0.16, color, size * 0.07);
    }
  } else if (symbol === "moon") {
    ctx.beginPath(); ctx.arc(0, 0, size * 0.42, Math.PI * 0.35, Math.PI * 1.65); ctx.stroke();
    ctx.beginPath(); ctx.arc(size * 0.22, 0, size * 0.34, Math.PI * 1.5, Math.PI * 0.5, true); ctx.stroke();
  } else if (symbol === "wave") {
    for (const dy of [-0.18, 0.14]) {
      ctx.beginPath();
      for (let i = 0; i <= 24; i++) {
        const px = -size * 0.45 + (i / 24) * size * 0.9;
        const py = size * dy + Math.sin(i / 24 * Math.PI * 2) * size * 0.11;
        i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
      }
      ctx.stroke();
    }
  } else if (symbol === "star") {
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 ? size * 0.18 : size * 0.44, a = -Math.PI / 2 + i * Math.PI / 5;
      const px = Math.cos(a) * r, py = Math.sin(a) * r;
      i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
    }
    ctx.closePath(); ctx.fill();
  } else if (symbol === "shell") {
    ctx.beginPath(); ctx.arc(0, size * 0.25, size * 0.42, Math.PI, 0); ctx.closePath(); ctx.stroke();
    for (let i = -2; i <= 2; i++) line(ctx, 0, size * 0.25, i * size * 0.19, -size * 0.14 + Math.abs(i) * size * 0.05, color, size * 0.06);
  } else { // key
    ctx.beginPath(); ctx.arc(-size * 0.22, 0, size * 0.2, 0, Math.PI * 2); ctx.stroke();
    line(ctx, -size * 0.02, 0, size * 0.44, 0, color, size * 0.09);
    line(ctx, size * 0.28, 0, size * 0.28, size * 0.2, color, size * 0.09);
    line(ctx, size * 0.44, 0, size * 0.44, size * 0.26, color, size * 0.09);
  }
  ctx.restore();
}

function drawWalls(ctx, state, t) {
  const grad = ctx.createLinearGradient(0, 0, 0, ROOM_H);
  grad.addColorStop(0, state.flags.powered ? "#1d4250" : "#17333d");
  grad.addColorStop(0.72, "#122832"); grad.addColorStop(1, "#0d1f27");
  ctx.fillStyle = grad; ctx.fillRect(0, 0, W, ROOM_H);
  // panel moulding + wallpaper diamonds
  ctx.strokeStyle = "rgba(159,216,210,0.07)"; ctx.lineWidth = 1;
  for (let x = 30; x < W; x += 64) for (let y = 36; y < 470; y += 64) {
    ctx.beginPath(); ctx.moveTo(x, y - 14); ctx.lineTo(x + 14, y); ctx.lineTo(x, y + 14); ctx.lineTo(x - 14, y); ctx.closePath(); ctx.stroke();
  }
  ctx.fillStyle = "#0e222b"; ctx.fillRect(0, 468, W, 10);
  ctx.fillStyle = "#1b3a46"; ctx.fillRect(0, 478, W, 4);
  // floorboards in perspective
  const floor = ctx.createLinearGradient(0, 482, 0, ROOM_H);
  floor.addColorStop(0, "#3a2a22"); floor.addColorStop(1, "#201612");
  ctx.fillStyle = floor; ctx.fillRect(0, 482, W, ROOM_H - 482);
  ctx.strokeStyle = "rgba(0,0,0,0.35)"; ctx.lineWidth = 2;
  for (let i = 0; i <= 16; i++) { ctx.beginPath(); ctx.moveTo(i * 80, 482); ctx.lineTo(i * 80 - 60 + i * 8, ROOM_H); ctx.stroke(); }
  for (const y of [512, 548, 588]) line(ctx, 0, y, W, y, "rgba(0,0,0,0.28)", 2);
  // rug with the fern/moon/wave vocabulary
  rr(ctx, 238, 548, 580, 66, 8); fill(ctx, "#5d2f35");
  rr(ctx, 250, 556, 556, 50, 6); fill(ctx, "#713c3a");
  const glyphs = ["fern", "moon", "wave"];
  for (let i = 0; i < 9; i++) drawGlyph(ctx, glyphs[i % 3], 292 + i * 60, 581, 30, "rgba(234,217,176,0.75)");
  void t;
}

function drawWindow(ctx, state, t) {
  const x = 292, y = 66, w = 214, h = 330;
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x, y + h); ctx.lineTo(x, y + 96); ctx.arc(x + w / 2, y + 96, w / 2, Math.PI, 0); ctx.lineTo(x + w, y + h); ctx.closePath();
  ctx.clip();
  const sky = ctx.createLinearGradient(0, y, 0, y + h);
  const dawn = state.flags.escaped;
  sky.addColorStop(0, dawn ? "#f2b879" : "#0b2233");
  sky.addColorStop(0.6, dawn ? "#e88f6a" : "#123a4d");
  sky.addColorStop(1, dawn ? "#7fb0a5" : "#1a4a55");
  ctx.fillStyle = sky; ctx.fillRect(x, y - 40, w, h + 40);
  circle(ctx, x + 148, y + 84, 27, dawn ? "#fff3cf" : "#e9e4c8");
  circle(ctx, x + 136, y + 76, 23, dawn ? "#f6c98d" : "#0e2c40");
  // sea + tide line
  ctx.fillStyle = dawn ? "rgba(46,125,123,0.85)" : "rgba(16,58,72,0.95)";
  ctx.fillRect(x, y + 252, w, 80);
  ctx.strokeStyle = "rgba(220,245,240,0.7)"; ctx.lineWidth = 2;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    for (let px = 0; px <= w; px += 8) {
      const py = y + 262 + i * 16 + Math.sin(px / 26 + t * 1.4 + i) * 3;
      px === 0 ? ctx.moveTo(x + px, py) : ctx.lineTo(x + px, py);
    }
    ctx.stroke();
  }
  // rain streaks, deterministic pseudo-random from the seed
  if (!dawn) {
    ctx.strokeStyle = "rgba(190,225,235,0.45)"; ctx.lineWidth = 1.4;
    let seed = state.rainSeed * 9973;
    const rand = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    for (let i = 0; i < 70; i++) {
      const rx = x + rand() * w, ry = y + ((rand() * h + t * 260) % h);
      line(ctx, rx, ry, rx - 5, ry + 17, "rgba(190,225,235,0.4)", 1.3);
    }
  }
  ctx.restore();
  // frame + muntins
  ctx.strokeStyle = "#08161d"; ctx.lineWidth = 12;
  ctx.beginPath(); ctx.moveTo(x, y + h); ctx.lineTo(x, y + 96); ctx.arc(x + w / 2, y + 96, w / 2, Math.PI, 0); ctx.lineTo(x + w, y + h); ctx.stroke();
  ctx.strokeStyle = P.brass; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.moveTo(x, y + h); ctx.lineTo(x, y + 96); ctx.arc(x + w / 2, y + 96, w / 2, Math.PI, 0); ctx.lineTo(x + w, y + h); ctx.stroke();
  line(ctx, x + w / 2, y - 8, x + w / 2, y + h, "#0c2029", 7);
  line(ctx, x, y + 180, x + w, y + 180, "#0c2029", 7);
  line(ctx, x, y + 282, x + w, y + 282, "#0c2029", 6);
  ctx.fillStyle = "#24343c"; ctx.fillRect(x - 14, y + h, w + 28, 14);
}

function drawBookshelf(ctx) {
  rr(ctx, 46, 140, 190, 352, 6); fill(ctx, "#2c1d16");
  rr(ctx, 56, 150, 170, 332, 4); fill(ctx, "#1d130e");
  const colors = ["#7a3b2e", "#2e5d5a", "#8a6d2f", "#4a3a6b", "#33526e", "#6e3a4a", "#54683a"];
  let seed = 41; const rand = () => { seed = (seed * 48271) % 2147483647; return seed / 2147483647; };
  for (let shelf = 0; shelf < 4; shelf++) {
    const baseY = 226 + shelf * 82;
    let bx = 64;
    while (bx < 206) {
      const bw = 12 + rand() * 10, bh = 52 + rand() * 16;
      const special = shelf === 1 && bx > 128 && bx < 150;
      ctx.fillStyle = special ? "#a8842f" : colors[Math.floor(rand() * colors.length)];
      ctx.fillRect(bx, baseY - bh, bw, bh);
      ctx.fillStyle = "rgba(234,217,176,0.65)"; ctx.fillRect(bx + 2, baseY - bh + 7, bw - 4, 3);
      bx += bw + 2.5;
    }
    ctx.fillStyle = "#3a281c"; ctx.fillRect(56, baseY, 170, 8);
  }
  text(ctx, "TIDES", 141, 268, 11, "#f4e3b2", "center", 700);
}

function drawFern(ctx, state, t) {
  const sway = Math.sin(t * 0.9) * 2;
  ctx.fillStyle = "#8a4a32";
  ctx.beginPath(); ctx.moveTo(96, 548); ctx.lineTo(186, 548); ctx.lineTo(174, 606); ctx.lineTo(108, 606); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#a55c3d"; ctx.fillRect(90, 532, 102, 18);
  ctx.fillStyle = "#2e2118"; ctx.fillRect(96, 530, 90, 8);
  if (state.flags.fernSearched) { circle(ctx, 150, 528, 9, "#4a3524"); circle(ctx, 126, 532, 6, "#3a2a1e"); }
  for (let i = 0; i < 11; i++) {
    const a = -Math.PI / 2 + (i - 5) * 0.24;
    const len = 78 - Math.abs(i - 5) * 7;
    const ex = 141 + Math.cos(a) * len + sway, ey = 532 + Math.sin(a) * len;
    ctx.strokeStyle = i % 2 ? "#3f7d4a" : "#57a05e"; ctx.lineWidth = 4; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(141, 534);
    ctx.quadraticCurveTo(141 + Math.cos(a) * len * 0.5, 534 + Math.sin(a) * len * 0.7, ex, ey); ctx.stroke();
    for (let j = 1; j <= 4; j++) {
      const px = 141 + (ex - 141) * j / 5, py = 534 + (ey - 534) * j / 5;
      line(ctx, px, py, px - 11, py - 5, "#6cb573", 2.4);
      line(ctx, px, py, px + 11, py - 5, "#6cb573", 2.4);
    }
  }
}

function drawChartAndClock(ctx, state, t) {
  // tide chart — the clue in plain sight
  rr(ctx, 528, 118, 106, 154, 4); fill(ctx, P.paper);
  rr(ctx, 528, 118, 106, 154, 4); ctx.strokeStyle = "#8a6d3f"; ctx.lineWidth = 2; ctx.stroke();
  text(ctx, "TIDE CHART", 581, 138, 13, "#4a3520", "center", 800);
  text(ctx, "glass coast", 581, 156, 10, "#7a5c34", "center", 400, "Georgia, serif");
  const rows = [["LOW", "22:40"], ["HIGH", "04:15"], ["LOW", "10:52"], ["HIGH", "16:31"]];
  rows.forEach(([k, v], i) => {
    const y = 182 + i * 24;
    text(ctx, k, 552, y, 11, "#5a4630", "left", 700);
    text(ctx, v, 622, y, 13, i === 1 ? "#8c2f22" : "#5a4630", "right", 800);
    if (i === 1) { ctx.strokeStyle = "#b6503c"; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.ellipse(598, y, 34, 13, -0.06, 0, Math.PI * 2); ctx.stroke(); }
  });
  circle(ctx, 581, 122, 4, P.red);
  // pendulum clock, stopped at 4:15 until the orrery wakes it
  rr(ctx, 656, 92, 88, 196, 10); fill(ctx, "#2c1d16");
  rr(ctx, 664, 100, 72, 180, 8); fill(ctx, "#1d130e");
  circle(ctx, 700, 146, 33, "#ead9b0");
  ctx.strokeStyle = P.brass; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(700, 146, 33, 0, Math.PI * 2); ctx.stroke();
  for (let i = 0; i < 12; i++) {
    const a = i * Math.PI / 6;
    line(ctx, 700 + Math.sin(a) * 27, 146 - Math.cos(a) * 27, 700 + Math.sin(a) * 31, 146 - Math.cos(a) * 31, "#4a3520", 2);
  }
  const hourA = ((4 + 15 / 60) / 12) * Math.PI * 2, minA = (15 / 60) * Math.PI * 2;
  line(ctx, 700, 146, 700 + Math.sin(hourA) * 18, 146 - Math.cos(hourA) * 18, "#2c1d16", 4.5);
  line(ctx, 700, 146, 700 + Math.sin(minA) * 27, 146 - Math.cos(minA) * 27, "#2c1d16", 3);
  circle(ctx, 700, 146, 4, P.brass);
  const swing = state.flags.orreryWound ? Math.sin(t * 2.4) * 0.32 : 0.1;
  const px = 700 + Math.sin(swing) * 62, py = 196 + Math.cos(swing) * 62;
  line(ctx, 700, 196, px, py, P.brass, 3);
  circle(ctx, px, py, 11, P.brassLight);
  text(ctx, "4:15", 700, 278, 12, "#c9a86a", "center", 700);
}

function drawStainedGlass(ctx, t) {
  rr(ctx, 762, 92, 158, 198, 8); fill(ctx, "#0c2029");
  const panels = [["fern", "#2e6b4f"], ["moon", "#3a4a7d"], ["wave", "#256b73"]];
  panels.forEach(([glyph, bg], i) => {
    const x = 770 + i * 50;
    rr(ctx, x, 102, 44, 178, 5); fill(ctx, bg);
    const glow = 0.16 + 0.05 * Math.sin(t * 1.3 + i * 2);
    ctx.fillStyle = `rgba(255,240,200,${glow})`; ctx.fillRect(x, 102, 44, 178);
    drawGlyph(ctx, glyph, x + 22, 176, 44, "#f2e4bb");
    text(ctx, glyph.toUpperCase(), x + 22, 248, 10, "#f2e4bb", "center", 800);
  });
  ctx.strokeStyle = P.brass; ctx.lineWidth = 2.5; rr(ctx, 762, 92, 158, 198, 8); ctx.stroke();
}

function drawDesk(ctx, state, t) {
  // lamp glow first so furniture sits in it
  const flicker = state.flags.powered ? 0.34 : 0.26 + Math.sin(t * 11) * 0.012;
  const glow = ctx.createRadialGradient(356, 392, 10, 356, 392, 250);
  glow.addColorStop(0, `rgba(255,196,110,${flicker})`); glow.addColorStop(1, "rgba(255,196,110,0)");
  ctx.fillStyle = glow; ctx.fillRect(90, 140, 560, 470);
  ctx.fillStyle = "#33221660"; ctx.fillRect(300, 584, 330, 8);
  rr(ctx, 300, 452, 330, 22, 4); fill(ctx, "#4a3120");
  rr(ctx, 312, 474, 306, 112, 4); fill(ctx, "#3a2818");
  // kneehole + legs
  ctx.fillStyle = "#241709"; ctx.fillRect(336, 486, 118, 100);
  // drawer (the brass lock)
  const open = state.flags.drawerOpen;
  rr(ctx, 470, 482, 140, 58, 4); fill(ctx, open ? "#54391f" : "#46301d");
  ctx.strokeStyle = "#6b4a2a"; ctx.lineWidth = 2; rr(ctx, 478, 490, 124, 42, 3); ctx.stroke();
  if (open) { ctx.fillStyle = "#17100a"; ctx.fillRect(482, 494, 116, 30); text(ctx, "empty now", 512, 510, 11, "#8a7350"); }
  circle(ctx, 572, 511, 6, P.brassLight);
  if (!open) { drawGlyph(ctx, "key", 572, 511, 22, "#2c1d16"); }
  rr(ctx, 470, 550, 140, 30, 4); fill(ctx, "#3f2a19");
  circle(ctx, 540, 565, 5, P.brass);
  // desktop: lamp, papers, teacup, tide table
  line(ctx, 356, 452, 356, 404, "#1c2a30", 6);
  ctx.beginPath(); ctx.moveTo(326, 406); ctx.lineTo(386, 406); ctx.lineTo(372, 372); ctx.lineTo(340, 372); ctx.closePath(); fill(ctx, "#2e7d7b");
  circle(ctx, 356, 404, 9, "#ffe6b0");
  ctx.save(); ctx.translate(452, 440); ctx.rotate(-0.06);
  ctx.fillStyle = P.paper; ctx.fillRect(-52, -14, 104, 26);
  ctx.strokeStyle = "rgba(90,70,48,0.6)"; ctx.lineWidth = 1.4;
  for (let i = 0; i < 3; i++) line(ctx, -44, -6 + i * 7, 40 - i * 12, -6 + i * 7, "rgba(90,70,48,0.55)", 1.4);
  ctx.restore();
  rr(ctx, 548, 430, 58, 20, 3); fill(ctx, "#7a3b2e");
  text(ctx, "TIDES", 577, 441, 10, "#f4e3b2", "center", 800);
  circle(ctx, 410, 442, 11, "#dfe9e4"); circle(ctx, 410, 442, 8, "#5a3a26");
}

function drawSafe(ctx, state) {
  const x = 656, y = 452;
  ctx.fillStyle = "rgba(0,0,0,0.35)"; ctx.fillRect(x + 6, y + 136, 150, 8);
  rr(ctx, x, y, 150, 140, 10); fill(ctx, "#26343c");
  rr(ctx, x + 8, y + 8, 134, 124, 8); fill(ctx, state.flags.safeOpen ? "#10181d" : "#31434e");
  ctx.strokeStyle = "#5a707c"; ctx.lineWidth = 2; rr(ctx, x + 8, y + 8, 134, 124, 8); ctx.stroke();
  if (state.flags.safeOpen) {
    ctx.save(); ctx.translate(x + 118, y + 70); ctx.rotate(0.5);
    rr(ctx, -8, -58, 46, 116, 7); fill(ctx, "#3d5462"); ctx.restore();
    text(ctx, "OPEN", x + 58, y + 66, 15, "#7fb069", "center", 800);
    drawGlyph(ctx, "key", x + 58, y + 96, 34, "rgba(201,151,63,0.5)");
  } else {
    // keypad face: display + 3x4 keys, readable at thumbnail size
    rr(ctx, x + 24, y + 18, 102, 28, 4); fill(ctx, "#0a1418");
    text(ctx, state.keypadEntry ? state.keypadEntry.padEnd(4, "·") : "· · · ·", x + 75, y + 33, 19, "#9fd8d2", "center", 800, "ui-monospace, monospace");
    const keys = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "C", "0", "←"];
    keys.forEach((k, i) => {
      const kx = x + 24 + (i % 3) * 36, ky = y + 54 + Math.floor(i / 3) * 20;
      rr(ctx, kx, ky, 30, 16, 3); fill(ctx, "#1a2a32");
      text(ctx, k, kx + 15, ky + 9, 11, "#cfe3de", "center", 700, "ui-monospace, monospace");
    });
    circle(ctx, x + 132, y + 26, 5, "#b6503c");
  }
  text(ctx, "SAFE", x + 75, y - 12, 11, "rgba(207,227,222,0.75)", "center", 800);
}

function drawOrreryAndCabinet(ctx, state, t) {
  // cabinet first, orrery stands on it
  rr(ctx, 828, 452, 190, 150, 8); fill(ctx, "#33241a");
  rr(ctx, 838, 462, 170, 130, 6); fill(ctx, state.flags.cabinetOpen ? "#1d130c" : "#402d1e");
  if (state.flags.cabinetOpen) {
    text(ctx, "OPEN", 923, 512, 16, "#7fb069", "center", 800);
    text(ctx, "fuse + iron key taken", 923, 540, 12, "#a98f66");
  } else {
    state.dials.forEach((sym, i) => {
      const cx = 878 + i * 46, cy = 520;
      circle(ctx, cx, cy, 21, "#1a2a32");
      ctx.strokeStyle = P.brass; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(cx, cy, 21, 0, Math.PI * 2); ctx.stroke();
      drawGlyph(ctx, sym, cx, cy, 30, "#f2e4bb");
      text(ctx, "▲", cx, cy - 30, 10, P.brassLight);
    });
    text(ctx, "SYMBOL DIALS", 923, 572, 11, "#c9a86a", "center", 800);
  }
  // orrery
  const cx = 923, cy = 392;
  ctx.fillStyle = "#241709"; ctx.fillRect(cx - 62, 438, 124, 14);
  line(ctx, cx, 438, cx, cy + 6, P.brass, 5);
  circle(ctx, cx, cy, 13, "#f2c14e");
  const spin = state.flags.orreryWound ? t * 0.55 : 0.7;
  const planets = [[38, 6, "#c96f4a", 1], [62, 8, "#7fb0c9", 0.62], [86, 10, "#a8c686", 0.4]];
  for (const [r, pr, color, speed] of planets) {
    ctx.strokeStyle = "rgba(201,151,63,0.45)"; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.ellipse(cx, cy, r, r * 0.34, 0, 0, Math.PI * 2); ctx.stroke();
    const a = spin * speed + r;
    circle(ctx, cx + Math.cos(a) * r, cy + Math.sin(a) * r * 0.34, pr, color);
  }
  // crank socket / fitted crank
  if (state.flags.orreryWound) {
    line(ctx, cx + 70, 430, cx + 92, 430, P.brassLight, 5);
    line(ctx, cx + 92, 430, cx + 92, 448, P.brassLight, 5);
    circle(ctx, cx + 92, 452, 6, "#7a3b2e");
  } else {
    rr(ctx, cx + 62, 422, 16, 16, 3); fill(ctx, "#10181d");
    ctx.strokeStyle = P.brass; ctx.lineWidth = 2; rr(ctx, cx + 62, 422, 16, 16, 3); ctx.stroke();
  }
}

function drawDoor(ctx, state, t) {
  const x = 1124, y = 104, w = 124, h = 498;
  const open = state.flags.escaped;
  // dawn spilling in
  if (open) {
    const spill = ctx.createLinearGradient(x, 0, x - 340, 0);
    spill.addColorStop(0, "rgba(255,214,150,0.55)"); spill.addColorStop(1, "rgba(255,214,150,0)");
    ctx.fillStyle = spill;
    ctx.beginPath(); ctx.moveTo(x, y + 60); ctx.lineTo(x, y + h); ctx.lineTo(x - 340, y + h); ctx.lineTo(x - 120, y + 160); ctx.closePath(); ctx.fill();
  }
  rr(ctx, x - 10, y - 14, w + 20, h + 14, 8); fill(ctx, "#0c1a21");
  if (open) {
    const dawn = ctx.createLinearGradient(0, y, 0, y + h);
    dawn.addColorStop(0, "#f6cf92"); dawn.addColorStop(0.55, "#eaa06f"); dawn.addColorStop(1, "#7fb0a5");
    ctx.fillStyle = dawn; ctx.fillRect(x, y, w, h);
    circle(ctx, x + 62, y + 150, 30, "#fff3cf");
    ctx.fillStyle = "rgba(46,90,90,0.8)";
    ctx.beginPath(); ctx.moveTo(x, y + 400);
    for (let px = 0; px <= w; px += 8) ctx.lineTo(x + px, y + 400 + Math.sin(px / 18 + t) * 5);
    ctx.lineTo(x + w, y + h); ctx.lineTo(x, y + h); ctx.closePath(); ctx.fill();
    // the door itself, swung toward the viewer
    ctx.save(); ctx.translate(x + w, y); ctx.transform(-0.32, 0.05, 0, 1, 0, 0);
    rr(ctx, 0, 0, w, h, 6); fill(ctx, "#2c3e46"); ctx.restore();
  } else {
    rr(ctx, x, y, w, h, 6); fill(ctx, "#2c3e46");
    for (let i = 0; i < 3; i++) {
      rr(ctx, x + 14, y + 26 + i * 150, w - 28, 128, 6); fill(ctx, "#24343e");
      ctx.strokeStyle = "#465c68"; ctx.lineWidth = 2; rr(ctx, x + 14, y + 26 + i * 150, w - 28, 128, 6); ctx.stroke();
    }
    for (const ry of [40, 190, 340, 470]) { circle(ctx, x + 12, y + ry, 4, "#7d939f"); circle(ctx, x + w - 12, y + ry, 4, "#7d939f"); }
    // porthole
    circle(ctx, x + w / 2, y + 88, 30, "#10262f");
    ctx.strokeStyle = P.brass; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(x + w / 2, y + 88, 30, 0, Math.PI * 2); ctx.stroke();
    drawGlyph(ctx, "wave", x + w / 2, y + 88, 38, "rgba(159,216,210,0.85)");
    // handle wheel + keyhole
    const hx = x + 34, hy = y + 300;
    ctx.strokeStyle = P.brass; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(hx, hy, 24, 0, Math.PI * 2); ctx.stroke();
    for (let i = 0; i < 3; i++) { const a = i * Math.PI * 2 / 3 + (state.flags.powered ? 0.4 : 0); line(ctx, hx, hy, hx + Math.cos(a) * 24, hy + Math.sin(a) * 24, P.brass, 5); }
    circle(ctx, hx, hy, 7, P.brassLight);
    rr(ctx, x + 78, y + 282, 30, 44, 6); fill(ctx, "#16242c");
    circle(ctx, x + 93, y + 298, 6, state.flags.powered ? "#ffe6b0" : "#0a1418");
    ctx.fillStyle = state.flags.powered ? "#ffe6b0" : "#0a1418"; ctx.fillRect(x + 90, y + 300, 6, 14);
  }
  // three lock lamps over the door — the room's scoreboard
  const lit = locksLit(state);
  const names = ["SAFE", "DIALS", "DOOR"];
  lit.forEach((on, i) => {
    const lx = x + 22 + i * 40;
    circle(ctx, lx, y - 34, 11, on ? "#7fb069" : "#3a2a26");
    ctx.strokeStyle = P.brass; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(lx, y - 34, 11, 0, Math.PI * 2); ctx.stroke();
    if (on) { circle(ctx, lx, y - 34, 20, "rgba(127,176,105,0.18)"); text(ctx, "✓", lx, y - 33, 13, "#0e2413", "center", 900); }
    text(ctx, names[i], lx, y - 16, 8.5, on ? "#a8d69a" : "rgba(207,227,222,0.55)", "center", 800);
  });
  // fuse box beside the door
  rr(ctx, 1040, 300, 66, 96, 6); fill(ctx, "#26343c");
  ctx.strokeStyle = "#5a707c"; ctx.lineWidth = 2; rr(ctx, 1040, 300, 66, 96, 6); ctx.stroke();
  text(ctx, "FUSE", 1073, 318, 11, "#cfe3de", "center", 800);
  if (state.flags.powered) {
    rr(ctx, 1062, 332, 22, 40, 8); fill(ctx, "rgba(255,230,176,0.9)");
    line(ctx, 1073, 338, 1073, 366, "#b6503c", 2.5);
    circle(ctx, 1073, 384, 4, "#7fb069");
  } else {
    rr(ctx, 1062, 332, 22, 40, 8); fill(ctx, "#0a1418");
    text(ctx, "empty", 1073, 384, 10, "#b6503c", "center", 700);
  }
}

function drawCat(ctx, t) {
  const breathe = Math.sin(t * 1.6) * 1.6;
  // asleep on top of the bookshelf, where the warm air collects
  ctx.save(); ctx.translate(141, 126); ctx.scale(0.72, 0.72);
  ctx.fillStyle = "#3d3a4a";
  ctx.beginPath(); ctx.ellipse(0, 0, 52, 19 + breathe * 0.4, 0, 0, Math.PI * 2); ctx.fill();
  circle(ctx, 44, -8 + breathe * 0.3, 17, "#454258");
  ctx.fillStyle = "#454258";
  ctx.beginPath(); ctx.moveTo(32, -20); ctx.lineTo(36, -34); ctx.lineTo(44, -22); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(48, -22); ctx.lineTo(56, -34); ctx.lineTo(58, -19); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "#3d3a4a"; ctx.lineWidth = 8; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(-48, 4); ctx.quadraticCurveTo(-72, 12, -58, -8 + Math.sin(t * 0.8) * 3); ctx.stroke();
  ctx.strokeStyle = "#d9d3e8"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(48, -9, 5, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke(); // closed eye
  text(ctx, "z", 68, -30 - (t * 8 % 14), 14, "rgba(217,211,232,0.7)", "center", 700);
  text(ctx, "z", 80, -46 - (t * 8 % 14), 18, "rgba(217,211,232,0.45)", "center", 700);
  ctx.restore();
}

export function drawRoom(ctx, state, t) {
  const shakeX = state.shake > 0 ? Math.sin(t * 70) * 5 * state.shake : 0;
  ctx.save(); ctx.translate(shakeX, 0);
  drawWalls(ctx, state, t);
  drawWindow(ctx, state, t);
  drawBookshelf(ctx);
  drawChartAndClock(ctx, state, t);
  drawStainedGlass(ctx, t);
  drawDesk(ctx, state, t);
  drawSafe(ctx, state);
  drawOrreryAndCabinet(ctx, state, t);
  drawDoor(ctx, state, t);
  drawFern(ctx, state, t);
  drawCat(ctx, t);
  // violet torch beam sweeps the bookshelf when the torch is selected
  if (state.selected === "torch" && state.screen === "play") {
    const beam = ctx.createLinearGradient(640, 640, 150, 300);
    beam.addColorStop(0, "rgba(155,126,222,0.30)"); beam.addColorStop(1, "rgba(155,126,222,0.05)");
    ctx.fillStyle = beam;
    ctx.beginPath(); ctx.moveTo(640, 648); ctx.lineTo(70, 220); ctx.lineTo(220, 180); ctx.closePath(); ctx.fill();
    text(ctx, "TIDES OF THE GLASS COAST", 141, 200, 12, "rgba(220,200,255,0.95)", "center", 800);
  }
  // hover outline + label
  const hover = HOTSPOTS.find((h) => h.id === state.hover);
  if (hover && state.screen === "play" && !state.overlay) {
    ctx.strokeStyle = "rgba(232,196,118,0.9)"; ctx.lineWidth = 2.5; ctx.setLineDash([7, 5]);
    rr(ctx, hover.x, hover.y, hover.w, hover.h, 8); ctx.stroke(); ctx.setLineDash([]);
    const label = hover.id === "drawer" && state.flags.drawerOpen ? "Open drawer — read the note" : hover.label;
    ctx.font = "700 15px Georgia, serif";
    const tw = ctx.measureText(label).width + 24;
    const lx = Math.min(Math.max(hover.x + hover.w / 2 - tw / 2, 8), W - tw - 8);
    const ly = Math.max(hover.y - 34, 8);
    rr(ctx, lx, ly, tw, 26, 13); fill(ctx, "rgba(8,19,26,0.88)");
    ctx.strokeStyle = "rgba(232,196,118,0.7)"; ctx.lineWidth = 1.5; rr(ctx, lx, ly, tw, 26, 13); ctx.stroke();
    text(ctx, label, lx + tw / 2, ly + 14, 15, "#f4e3b2");
  }
  ctx.restore();
}
