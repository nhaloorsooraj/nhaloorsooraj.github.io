// Moving background, made with p5.js. A page switches it on with "background: about" (or another name) at its top.
// 1. A field of small LEDs that react to the mouse.
// 2. Pixel-art things at the sides. Each page has its own file: things-about.js, things-blog.js and so on.

const CELL = 24;        // distance between LEDs
const SPREAD = 0.2;     // how fast the glow spreads (max 0.24)
const LIFETIME = 0.95;  // how much glow is left after each step (0 to 1)

let cols, rows, carriers, before, things, c2d;
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

const COLOURS = {
  light: { blue: "#1f3fd6", sky: "#6f8cff", green: "#1c8a4e", gold: "#c98a00", hot: "#e8590c", grey: "#8a90a0", ink: "#222838", red: "#ff0000", white: "#ffffff", skin: "#c68a5e", hair: "#2a201c", cloth: "#39415c", paper: "#e4d3ab" },
  dark: { blue: "#5c7cff", sky: "#b4c4ff", green: "#37b26c", gold: "#f2b92e", hot: "#ff8a3d", grey: "#7d8498", ink: "#dfe4f5", red: "#ff2020", white: "#ffffff", skin: "#c68a5e", hair: "#5e4a40", cloth: "#5a668f", paper: "#eadfc4" },
};

/* ---------- Pixel drawing: every thing has its own grid, for example 28 x 28 ---------- */
let ox, oy, unit, strength, palette;
let mx, my;             // the mouse, measured on the grid of the thing being drawn

function px(x, y, colour, alpha = 1, w = 1, h = 1) {
  c2d.globalAlpha = Math.max(0, Math.min(1, alpha)) * strength;
  c2d.fillStyle = palette[colour];
  x = Math.round(x); y = Math.round(y);
  for (let i = 0; i < w; i++) for (let j = 0; j < h; j++)
    c2d.fillRect(ox + (x + i) * unit, oy + (y + j) * unit, unit * 0.85, unit * 0.85);
}
function pxLine(x1, y1, x2, y2, colour, alpha, thick = 1) {
  const n = Math.max(1, Math.ceil(Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1))));
  for (let i = 0; i <= n; i++) px(x1 + (x2 - x1) * i / n, y1 + (y2 - y1) * i / n, colour, alpha, thick, thick);
}
function pxDisc(cx, cy, r, colour, alpha) {
  for (let x = Math.ceil(cx - r); x <= cx + r; x++) for (let y = Math.ceil(cy - r); y <= cy + r; y++)
    if (Math.hypot(x - cx, y - cy) <= r) px(x, y, colour, alpha);
}
function pxShape(points, colour, alpha) {                           // filled polygon
  const ys = points.map(p => p[1]);
  for (let y = Math.ceil(Math.min(...ys)); y <= Math.max(...ys); y++) {
    const hits = [];
    points.forEach(([x1, y1], i) => {
      const [x2, y2] = points[(i + 1) % points.length];
      if ((y1 <= y) !== (y2 <= y)) hits.push(x1 + (y - y1) / (y2 - y1) * (x2 - x1));
    });
    hits.sort((a, b) => a - b);
    if (hits.length > 1) for (let x = Math.ceil(hits[0]); x <= hits[1]; x++) px(x, y, colour, alpha);
  }
}
function words(message, x, y, size, colour, alpha) {
  c2d.globalAlpha = alpha * strength;
  c2d.fillStyle = palette[colour];
  c2d.font = `${size}px VT323, monospace`;
  c2d.fillText(message, ox + x * unit, oy + y * unit);
}

function codeFrame(name) {                                          // a small code window, grid 28
  px(0, 4, "grey", 0.8, 28, 1); px(0, 24, "grey", 0.8, 28, 1);
  px(0, 5, "grey", 0.8, 1, 19); px(28 - 1, 5, "grey", 0.8, 1, 19);
  px(2, 6, "hot", 0.9); px(4, 6, "gold", 0.9); px(6, 6, "green", 0.9);
  words(name, 19, 7.4, unit * 3.6, "grey", 1);
}
function codeWindow(name, lines) {
  return (t, e) => {
    codeFrame(name);
    const total = lines.join("").length;
    let left = Math.floor(t * 6) % (total + 25);         // typing, then a pause
    lines.forEach((line, i) => {
      const part = line.slice(0, Math.max(0, left));
      const typing = left >= 0 && left < line.length;
      words(part + (typing && t * 2 % 1 < 0.6 ? "_" : ""), 2, 12 + i * 4.6, unit * 4.7, i % 2 ? "ink" : "blue", 1);
      left -= line.length;
    });
  };
}

// How many steps a toy must calculate now, for a given number of steps per second
function steps(toy, t, perSecond) {
  if (toy.last === undefined || t - toy.last > 0.5) toy.last = t;
  const n = Math.floor((t - toy.last) * perSecond);
  toy.last += n / perSecond;
  return n;
}
const limit = (value, low, high) => Math.max(low, Math.min(high, value));

/* ---------- LED field ---------- */
function inject(x, y, amount) {
  const i = Math.floor(x / CELL), j = Math.floor(y / CELL);
  if (i >= 0 && j >= 0 && i < cols && j < rows) carriers[j * cols + i] = Math.min(3, carriers[j * cols + i] + amount);
}
function spreadCarriers() {
  const next = new Float32Array(carriers.length);
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    const i = y * cols + x, n = carriers[i];
    const l = x ? carriers[i - 1] : n, r = x < cols - 1 ? carriers[i + 1] : n;
    const u = y ? carriers[i - cols] : n, d = y < rows - 1 ? carriers[i + cols] : n;
    const change = l + r + u + d - 4 * n;
    next[i] = FIELD === "ripples" ? (2 * n - before[i] + 0.22 * change) * 0.95 : (n + SPREAD * change) * LIFETIME;
  }
  before = carriers;
  carriers = next;
}
function drawField(t, margin) {
  c2d.fillStyle = palette.blue;
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    const wave = 0.5 + 0.5 * Math.sin(x * 0.35 + t * 0.7 + 2 * Math.sin(y * 0.25 - t * 0.4));
    const level = Math.min(1, wave * 0.25 + Math.abs(carriers[y * cols + x]));
    const cx = (x + 0.5) * CELL, cy = (y + 0.5) * CELL;
    const behindText = cx > margin && cx < width - margin;          // keep the text easy to read
    const size = 3 + level * 8;
    c2d.globalAlpha = (0.1 + level * 0.55) * (behindText ? 0.3 : 1);
    c2d.fillRect(cx - size / 2, cy - size / 2, size, size);
  }
}

/* ---------- p5 ---------- */
function resetField() {
  cols = Math.ceil(width / CELL); rows = Math.ceil(height / CELL);
  carriers = new Float32Array(cols * rows); before = new Float32Array(cols * rows);
}
function setup() {
  pixelDensity(Math.min(window.devicePixelRatio || 1, 2));
  createCanvas(windowWidth, windowHeight).id("background");
  c2d = drawingContext;
  frameRate(30);
  things = LIST.map(([name, paint, grid, speed], i) => ({ name, paint, grid, speed, excited: 0, phase: i * 1.7, clock: i * 1.7 + (calm ? 3 : 0) }));
  resetField();
  if (calm) { noLoop(); document.fonts.ready.then(() => redraw()); }
}
function windowResized() { resizeCanvas(windowWidth, windowHeight); resetField(); }
function mousePressed() { inject(mouseX, mouseY, 3); for (let i = 0; i < 8; i++) inject(mouseX + CELL * Math.cos(i), mouseY + CELL * Math.sin(i), 2); }

function draw() {
  clear();
  const t = calm ? 3 : millis() / 1000;
  palette = COLOURS[document.documentElement.dataset.theme === "dark" ? "dark" : "light"];
  const margin = Math.max(0, (width - 800) / 2), PER_SIDE = LIST.length / 2;
  const moving = mouseX !== pmouseX || mouseY !== pmouseY;
  if (moving) inject(mouseX, mouseY, FIELD === "ripples" ? 0.35 : 0.9);
  if (frameCount % 25 === 0) inject(random(width), random(height), 2.5);  // random flashes
  spreadCarriers();
  drawField(t, margin);

  const roomy = margin > 110;                                       // space beside the text?
  const big = typeof BIG !== "undefined", two = margin > 250 && !big;                                         // space for two columns?
  const size = !roomy ? 96 : big ? Math.min(440, margin * 0.92, (height - 130) / 1.25) : two ? Math.min(165, margin * 0.43, height / 4.8) : Math.min(150, margin * 0.75, height / 5.4);
  const shownNow = two ? PER_SIDE : Math.min(4, PER_SIDE), TURN = 14;                   // not all fit: take turns, in seconds
  const round = Math.floor(t / TURN), inRound = t % TURN;
  const fade = two || calm || PER_SIDE <= 4 ? 1 : Math.min(1, inRound, TURN - inRound);

  things.forEach((thing, i) => {
    const left = i < PER_SIDE, place = i % PER_SIDE;
    const slot = two ? place : ((place - round * shownNow) % PER_SIDE + PER_SIDE) % PER_SIDE;
    if (slot >= shownNow) { thing.excited = 0; return; }
    let x = margin / 2, high = shownNow > 1 ? slot / (shownNow - 1) : 0.5;                            // high: 0 = top, 1 = bottom
    if (!roomy) x = size * 0.45;
    if (two) { x = margin * (slot % 2 ? 0.74 : 0.26); const rows = Math.ceil(PER_SIDE / 2) - 1, low = rows > 1 ? 0.16 : 0.33; high = Math.floor(slot / 2) * (1 - low) / rows + (slot % 2) * low; }
    if (!left) x = width - x;
    const top = 56 + size / 2 + 12, bottom = height - size / 2 - 30; // the menu above, the name below
    const y = top + high * (bottom - top) + 5 * Math.sin(t * 0.8 + thing.phase);
    const close = Math.hypot(mouseX - x, mouseY - y) < size * 0.65;
    thing.excited += ((close ? 1 : 0) - thing.excited) * 0.12;
    unit = size / thing.grid;
    ox = x - size / 2; oy = y - size / 2;
    strength = (roomy ? big ? 1 : 0.7 + 0.3 * thing.excited : 0.14) * fade;   // faint when behind text
    mx = (mouseX - ox) / unit; my = (mouseY - oy) / unit;
    thing.clock += Math.min(deltaTime / 1000, 0.1) * (1 + (thing.speed - 1) * thing.excited);
    const name = thing.paint(thing.clock, thing.excited) || thing.name;
    if (roomy && thing.excited > 0.05) {
      c2d.textAlign = "center";
      words(name, thing.grid / 2, thing.grid + 14 / unit, 16, "ink", thing.excited);
      c2d.textAlign = "left";
    }
  });
  c2d.globalAlpha = 1;
}
