// The Tideglass Conservatory — entry point. Owns the canvas, the frame
// loop and the screen lifecycle; the room, puzzles, interface and input
// each live in their own module.
import { W, H } from "./config.js";
import { createState, say } from "./state.js";
import { drawRoom } from "./render-room.js";
import { drawChrome, drawOverlay, drawTitle, drawWin } from "./render-ui.js";
import { attachInput } from "./input.js";
import { applyShot } from "./shots.js";
import { ensureAudio, sfx } from "./audio.js";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
let state = createState();
const boot = performance.now() / 1000;
const now = () => performance.now() / 1000 - boot;

function resize() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(window.innerWidth * dpr);
  canvas.height = Math.round(window.innerHeight * dpr);
}
window.addEventListener("resize", resize);
resize();

const hooks = {
  now,
  start() {
    ensureAudio();
    state.screen = "play";
    state.startedAt = now();
    state.lastProgressAt = now();
    sfx.chime();
    say(state, "The door clicks shut behind you. Three lamps, three locks — and a fern that looks far too pleased with itself.", now(), 6);
  },
  restart() {
    const fresh = createState();
    Object.assign(state, fresh);
    hooks.start();
  },
};
attachInput(canvas, state, hooks);

const params = new URLSearchParams(location.search);
applyShot(state, params.get("shot"), now());

function frame() {
  const t = now();
  if (state.shake > 0) state.shake = Math.max(0, state.shake - 0.04);
  // letterbox the 1280x720 stage into whatever window we are given
  const scale = Math.min(canvas.width / W, canvas.height / H);
  ctx.fillStyle = "#08131a";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.save();
  ctx.translate((canvas.width - W * scale) / 2, (canvas.height - H * scale) / 2);
  ctx.scale(scale, scale);
  ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.clip();
  drawRoom(ctx, state, t);
  drawChrome(ctx, state, t);
  if (state.screen === "title") drawTitle(ctx, state, t);
  else if (state.screen === "win") drawWin(ctx, state);
  else drawOverlay(ctx, state, t);
  ctx.restore();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
