// The pixel-art things on the home page.

const FIELD = "carriers";  // the LEDs behind: "carriers" (spread and fade) or "ripples" (like water)

/* ---------- The things: t = time, e = 0 to 1 as the mouse comes near ---------- */
function microLeds(t, e) {                                           // grid 50: 5 x 5 round LEDs
  for (let i = 0; i < 25; i++) {
    const column = i % 5, row = Math.floor(i / 5), x = 4.5 + column * 10, y = 4.5 + row * 10;
    const ring = Math.hypot(column - 2, row - 2);
    const on = Math.max(Math.pow(Math.max(0, Math.sin(t * 1.8 - ring * 1.3)), 3), e);
    pxDisc(x, y, 4.2, "grey", 0.3);
    if (on > 0.05) pxDisc(x, y, 4.2, "blue", on);
    pxDisc(x, y, 1.6, "sky", 0.3 + on);
  }
}

function soldering(t, e) {                                          // grid 44
  px(1, 38, "green", 0.85, 27, 2);                                  // board
  px(5, 35, "ink", 0.8, 7, 2); for (let i = 5; i < 12; i += 2) px(i, 37, "gold", 1); // chip
  px(15, 37, "gold", 1, 7, 1);
  pxLine(18, 33, 22, 29, "grey", 1, 2);                             // tip
  pxLine(23, 26, 34, 15, "blue", 1, 4);                             // handle
  px(23, 28, "sky", 0.9, 2, 2);
  for (let i = 0; i < 26; i++) {                                    // wire tail, swaying
    const p = i / 25;
    px(37 + p * 5 + 3 * p * Math.sin(p * 6 + t * 1.5), 14 - p * 14, "ink", 0.8);
  }
  px(16, 35, "hot", 0.65 + 0.35 * Math.sin(t * 6), 4, 2);           // melted solder
  for (let i = 0; i < 8; i++) {                                     // smoke
    const p = (t * 0.3 + i / 8) % 1;
    px(16 + 3 * Math.sin(p * 7 + i), 32 - p * 30, "grey", 0.6 * (1 - p));
  }
  for (let i = 0; i < 14 * e; i++) {                                // sparks
    const p = (t * 1.8 + i * 0.37) % 1, a = i * 2.4;
    px(18 + Math.cos(a) * p * 16, 34 - Math.abs(Math.sin(a)) * p * 18 + p * p * 10, "hot", 1 - p);
  }
}

function cadCase(t, e) {                                            // grid 52: a 3D case for the Pico
  const turn = t * 0.35, open = 8 + 3 * Math.sin(t * 0.9) + 5 * e;
  const at = (x, y, z) => [                                         // 3D point to grid position
    25.5 + x * Math.cos(turn) - z * Math.sin(turn),
    34 + (x * Math.sin(turn) + z * Math.cos(turn)) * 0.45 - y * 0.9,
  ];
  const W = 18, D = 10, H = 9;
  const flat = (w, d, y) => [at(-w, y, -d), at(w, y, -d), at(w, y, d), at(-w, y, d)];
  const outline = (shape, colour, alpha) => shape.forEach((q, i) => pxLine(...q, ...shape[(i + 1) % shape.length], colour, alpha));
  const walls = [[-W, -D, W, -D], [W, -D, W, D], [W, D, -W, D], [-W, D, -W, -D]].map(([x1, z1, x2, z2], i) => ({
    shape: [at(x1, 0, z1), at(x2, 0, z2), at(x2, H, z2), at(x1, H, z1)], usb: i === 1,
    depth: (x1 + x2) * Math.sin(turn) + (z1 + z2) * Math.cos(turn),
  })).sort((a, b) => a.depth - b.depth);
  const wall = (w, alpha) => {
    pxShape(w.shape, "blue", alpha); outline(w.shape, "blue", 0.9);
    if (w.usb) pxShape([at(W, 3, -3), at(W, 3, 3), at(W, 6, 3), at(W, 6, -3)], "ink", 0.8);
  };
  pxShape(flat(W, D, 0), "blue", 0.2);
  wall(walls[0], 0.3); wall(walls[1], 0.3);                         // far walls
  pxShape(flat(14, 6, 2), "green", 0.9); pxShape(flat(3, 3, 3), "ink", 0.8); // the board inside
  wall(walls[2], 0.16); wall(walls[3], 0.16);                       // near walls, see-through
  const lid = flat(W, D, H + open);
  for (const [x, z] of [[-W, -D], [W, -D], [W, D], [-W, D]])        // guide lines to the lid
    if (Math.floor(t * 2) % 4) { const a = at(x, H, z), b = at(x, H + open, z); for (let i = 1; i < open; i += 2) px(a[0], a[1] + (b[1] - a[1]) * i / open, "hot", 0.7); }
  pxShape(lid, "sky", 0.45); outline(lid, "blue", 1);
  outline(flat(W, D, H + open - 1.5), "blue", 0.5);
}

const film = { layers: ["blue", "blue", "hot", "blue"], next: 0 };
function mbeChamber(t, e) {                                         // grid 52: cross section of an MBE chamber
  // Near the mouse: left side grows GaN, right side opens the indium shutter and grows InGaN
  const indium = e > 0.3 ? mx > 26 : film.layers.length % 3 === 2;
  if (!film.next) film.next = t + 1.2;
  if (t > film.next) {
    if (film.layers.length >= 10) film.layers = [];                 // a new wafer
    else film.layers.push(indium ? "hot" : "blue");
    film.next = t + 1.2;
  }
  const wall = [[14, 3], [38, 3], [47, 13], [47, 32], [38, 43], [14, 43], [5, 32], [5, 13]];
  pxShape(wall, "grey", 0.1);
  wall.forEach((q, i) => pxLine(...q, ...wall[(i + 1) % 8], "grey", 0.9, 2));
  for (const x of [9, 43]) for (let y = 15; y < 32; y += 2) px(x, y, "sky", 0.5); // cold shroud
  px(25, 0, "grey", 0.9, 3, 8);                                     // rotating sample holder
  px(17, 8, "grey", 0.9, 19, 2);
  px(18 + Math.floor(t * 8) % 16, 8, "hot", 1, 2, 2);
  px(18, 10, "ink", 0.85, 17, 1);                                   // wafer
  film.layers.forEach((colour, i) => px(18, 11 + i, colour, 0.9, 17, 1));
  const front = 11 + film.layers.length;
  for (const [x, y, name, colour, working] of [[12, 44, "Ga", "blue", true], [26, 47, "N", "green", true], [40, 44, "In", "hot", indium]]) {
    const way = (26 - x) * 0.12;
    for (let i = 0; i < 6; i++) pxLine(x - 2 - way * i * 0.4, y - 4 + i, x + 2 - way * i * 0.4, y - 4 + i, colour, 0.85); // source
    if (!working) { px(x - 3 + way, y - 7, "ink", 0.9, 7, 1); continue; }  // closed shutter
    for (let i = 0; i < 14; i++) {                                  // molecular beam
      const p = (t * 0.5 + i * 0.618) % 1, goal = 19 + (i * 7) % 15;
      px(x + (goal - x) * p, y - 6 + (front - y + 6) * p, colour, 0.9 - p * 0.3);
    }
  }
  c2d.textAlign = "center";
  words("Ga", 4, 49, 13, "blue", 1); words("N", 32, 51, 13, "green", 1); words("In", 48, 49, 13, "hot", 1);
  c2d.textAlign = "left";
}

function pico(t, e) {
  px(8, 2, "green", 0.85, 12, 25);
  px(11, 0, "grey", 1, 6, 4);                                       // USB
  px(11, 12, "ink", 0.9, 6, 6);                                     // chip
  const step = Math.floor(t * 10) % 12;
  for (let i = 0; i < 12; i++) {                                    // pins, with a running signal
    const active = e > 0.2 && i === step;
    px(7, 4 + i * 2, active ? "hot" : "gold", 1); px(20, 26 - i * 2, active ? "hot" : "gold", 1);
    if (active) { px(3, 4 + i * 2, "hot", 0.7, 3, 1); px(22, 26 - i * 2, "hot", 0.7, 3, 1); }
  }
  const on = Math.floor(t * (e > 0.5 ? 4 : 1)) % 2;
  if (on) px(9, 5, "sky", 0.4, 4, 4);
  px(10, 6, on ? "sky" : "ink", 1, 2, 2);                           // the LED
}

// Wurtzite GaN: a hexagonal cell with gallium and nitrogen atoms
const atoms = [], edges = [];
{
  const c = 1.626, third = 1 / Math.sqrt(3), gallium = [];
  for (const z of [0, c]) {
    gallium.push([0, 0, z]);
    for (let i = 0; i < 6; i++) gallium.push([Math.cos(i * Math.PI / 3), Math.sin(i * Math.PI / 3), z]);
  }
  for (let i = 0; i < 3; i++) {
    const a = Math.PI / 6 + i * 2 * Math.PI / 3;
    gallium.push([third * Math.cos(a), third * Math.sin(a), c / 2]);
  }
  for (const [x, y, z] of gallium) {
    atoms.push({ x, y, z: z - c / 2, ga: true });
    if (z + 0.375 * c <= c) atoms.push({ x, y, z: z + 0.375 * c - c / 2, ga: false });
  }
  const corners = atoms.filter(a => a.ga && Math.hypot(a.x, a.y) > 0.9);  // 6 below, 6 above
  for (let i = 0; i < 6; i++) edges.push([corners[i], corners[(i + 1) % 6]],
    [corners[i + 6], corners[(i + 1) % 6 + 6]], [corners[i], corners[i + 6]]);
}
function ganCrystal(t, e) {
  const turn = t * 0.4;
  for (const a of atoms) {
    const depth = a.x * Math.sin(turn) + a.y * Math.cos(turn);
    a.sx = 13.5 + 11 * (a.x * Math.cos(turn) - a.y * Math.sin(turn));
    a.sy = 13.5 - 10 * a.z + 4.5 * depth;
    a.near = 0.65 + 0.35 * depth;
  }
  for (const [a, b] of edges) pxLine(a.sx, a.sy, b.sx, b.sy, "grey", 0.3 + 0.2 * (a.near + b.near));
  for (const a of [...atoms].sort((p, q) => p.near - q.near)) {
    const pulse = e * Math.max(0, Math.sin(t * 5 - a.z * 4));
    if (a.ga) px(a.sx - 0.5, a.sy - 0.5, pulse > 0.5 ? "sky" : "blue", a.near, 2, 2);
    else px(a.sx, a.sy, "hot", a.near);
  }
}

function recombination(t, e) {                                      // grid 48: an LED with three quantum wells
  const wells = [16, 23, 30], band = (y, s) => {
    let x = 0;
    for (const w of wells) {
      pxLine(x, y, w, y, "grey", 0.9); pxLine(w, y, w, y + 3 * s, "grey", 0.9);
      pxLine(w, y + 3 * s, w + 4, y + 3 * s, "blue", 1); pxLine(w + 4, y, w + 4, y + 3 * s, "grey", 0.9);
      x = w + 4;
    }
    pxLine(x, y, 47, y, "grey", 0.9);
  };
  band(19, 1); band(39, -1);                                        // conduction and valence band
  const speed = 0.22;
  for (let j = 0; j < 4; j++) {
    const run = t * speed + j / 4, p = run % 1, well = wells[(Math.floor(run) + j) % 3] + 1;
    if (p < 0.6) {
      const go = Math.min(1, p / 0.42), fall = Math.max(0, (p - 0.45) / 0.15);
      const ex = 1 + (well - 1) * go, hx = 45 - (45 - well) * go;
      px(ex, (go < 1 ? 16 : 20) + fall * 7, "blue", 1, 3, 2);       // electron from the n side
      px(hx, (go < 1 ? 41 : 33) - fall * 4, "hot", 1, 3, 3);        // hole from the p side
      px(hx + 1, (go < 1 ? 42 : 34) - fall * 4, "ink", 0.9);
    } else {
      const q = (p - 0.6) / 0.4;                                    // they meet: light goes out
      pxDisc(well + 1, 29, 4 * (1 - q), "sky", 1 - q);
      for (let i = 0; i < 12; i++) px(well + 1 + 2 * Math.sin((q * 34 - i) * 0.9), 28 - q * 34 + i, "sky", (1 - i / 12) * (1 - q * 0.4));
    }
  }
}

function wavefunctions(t, e) {                                      // grid 48: states in a quantum well
  pxLine(0, 10, 9, 10, "grey", 0.9); pxLine(38, 10, 47, 10, "grey", 0.9);
  pxLine(9, 10, 9, 44, "grey", 0.9); pxLine(38, 10, 38, 44, "grey", 0.9); pxLine(9, 44, 38, 44, "grey", 0.9);
  [[1, 39, "blue"], [2, 30, "hot"], [3, 17, "green"]].forEach(([n, y, colour]) => {
    const size = n === 3 ? 5 * e : 4.5;
    for (let x = 10; x < 38; x += 2) px(x, y, "grey", 0.4);         // energy level
    let before = null;
    for (let x = 9; x <= 38; x++) {
      const now = y - size * Math.sin(n * Math.PI * (x - 9) / 29) * Math.cos(t * (0.8 + n * 0.7));
      if (before !== null && (n < 3 || e > 0.05)) pxLine(x - 1, before, x, now, colour, n === 3 ? e : 0.95);
      before = now;
    }
  });
}

function carrierDiffusion(t, e) {                                   // grid 48: carriers spread sideways and recombine
  const time = t * 0.5 % 4, spread = 2 + 7 * Math.sqrt(time), left = Math.exp(-time / 2.2);
  const centre = 23.5 + (Math.max(2, Math.min(45, mx)) - 23.5) * e; // near the mouse: the pulse moves there
  for (let x = 0; x < 48; x++) {
    const n = Math.exp(-Math.pow((x - centre) / spread, 2)) * left * Math.pow(2 / spread, 0.4);
    const high = Math.round(n * 27);
    for (let i = 0; i < high; i++) px(x, 30 - i, i > high - 2 ? "sky" : "blue", 0.35 + 0.6 * i / 27);
    px(x, 32, "grey", 0.6);
    px(x, 35, "blue", 0.12 + n * 1.6, 1, 3);                        // the quantum well lights up
  }
  px(0, 34, "grey", 0.35, 48, 1); px(0, 38, "grey", 0.35, 48, 6);   // layers of the LED
  for (let i = 0; i < 6; i++) {                                     // carriers moving left and right
    const far = (i + 1) / 6 * spread * 1.6;
    for (const x of [centre - far, centre + far]) if (x >= 0 && x < 47.5) px(x, 36, "sky", left);
  }
}

function diodeCurve(t, e) {                                         // grid 48: current against voltage of an LED
  pxLine(4, 2, 4, 42, "grey", 0.9); pxLine(4, 42, 45, 42, "grey", 0.9);
  const current = v => Math.min(1, Math.exp((v - 1) * 7));          // v from 0 to 1
  const sweep = 0.5 - 0.5 * Math.cos(t * 0.9), chosen = Math.max(0, Math.min(1, (mx - 4) / 38));
  const v = sweep * (1 - e) + chosen * e;                           // near the mouse: it sets the voltage
  let before = 42;
  for (let x = 4; x <= 42; x++) {
    const y = 42 - current((x - 4) / 38) * 36;
    pxLine(Math.max(4, x - 1), before, x, y, "blue", 0.9);
    before = y;
  }
  px(4 + v * 38 - 1, 42 - current(v) * 36 - 1, "hot", 1, 3, 3);     // where we are now
  const glow = current(v);                                          // the LED itself
  pxDisc(15, 11, 7, "sky", glow * 0.35);
  for (let y = 6; y < 15; y++) {                                    // curved top, straight sides
    const half = y < 10 ? Math.round(Math.sqrt(17 - (10 - y) ** 2)) : 4;
    px(15 - half, y, "grey", 0.4, half * 2 + 1, 1); px(15 - half, y, "blue", glow, half * 2 + 1, 1);
  }
  px(13, 11, "ink", 0.6, 1, 4); px(16, 10, "ink", 0.6, 2, 1); px(17, 11, "ink", 0.6, 1, 4); // metal parts inside
  px(10, 15, "grey", 0.9, 11, 1);                                   // flat base
  px(13, 16, "grey", 1, 1, 7); px(17, 16, "grey", 1, 1, 5);         // long and short leg
  words("I", 0, 8, 14, "ink", 0.9); words("V", 44, 47.5, 14, "ink", 0.9);
}

/* name, drawing, grid size, speed near the mouse. The first six are on the left, the others on the right. */
const LIST = [
  ["micro-LEDs", microLeds, 50, 2],
  ["MBE growth chamber", mbeChamber, 52, 1],
  ["GaN crystal", ganCrystal, 28, 2],
  ["Raspberry Pi Pico", pico, 28, 2],
  ["carrier diffusion", carrierDiffusion, 48, 1],
  ["C", codeWindow("C", ["int main() {", " light(450);", " return 0; }"]), 28, 2],
  ["electron + hole = light", recombination, 48, 2],
  ["soldering", soldering, 44, 2],
  ["A case for RPi Pico", cadCase, 52, 2],
  ["Python", codeWindow("PY", ["led = Pin(25)", "led.toggle()", "sleep(0.5)"]), 28, 2],
  ["quantum well wavefunctions", wavefunctions, 48, 1],
  ["LED I-V curve", diodeCurve, 48, 1],
];
