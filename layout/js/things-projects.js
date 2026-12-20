// The pixel-art things on the Projects page: making and building things.
// t = time, e = 0 to 1 as the mouse comes near, mx and my = the mouse on the thing's own grid.

const FIELD = "ripples";  // the LEDs behind: "ripples" (like water) or "carriers" (spread and fade)

/* A cassette. The mouse winds the tape. */
function cassette(t, e) {                                           // grid 52
  const p = (0.5 + 0.45 * Math.sin(t * 0.15)) * (1 - e) + limit(mx / 52, 0, 1) * e;
  px(2, 9, "blue", 0.75, 48, 34); px(5, 12, "gold", 0.95, 42, 8); px(5, 20, "hot", 0.9, 42, 2);
  words("MIXTAPE", 8, 18.5, unit * 8, "ink", 1);
  px(8, 24, "ink", 0.35, 36, 13); px(13, 39, "grey", 0.9, 26, 4);
  [[17, 1 - p], [35, p]].forEach(([x, full]) => {
    pxDisc(x, 30, 3.5 + 3 * full, "ink", 0.9); pxDisc(x, 30, 2.6, "sky", 1);
    for (let i = 0; i < 3; i++) { const a = p * 50 + t * 1.2 + i * 2.09; px(x + 2 * Math.cos(a), 30 + 2 * Math.sin(a), "ink", 1); }
  });
}

/* A water tank; the pump stops when it is dry. The mouse sets the water level. */
function waterTank(t, e) {                                          // grid 48
  const level = (0.45 + 0.42 * Math.sin(t * 0.5)) * (1 - e) + limit((42 - my) / 34, 0, 1) * e, dry = level < 0.15;
  px(3, 7, "grey", 0.9, 1, 37); px(25, 7, "grey", 0.9, 1, 37); px(3, 43, "grey", 0.9, 23, 1);
  for (let x = 4; x < 25; x++) {
    const top = 42 - level * 33 + 0.9 * Math.sin(x * 0.6 + t * 4);
    for (let y = Math.round(top); y < 43; y++) px(x, y, y < top + 1 ? "sky" : "blue", 0.75);
  }
  px(22, 37, dry ? "hot" : "green", 1, 3, 2);                       // the sensor
  px(26, 40, "grey", 0.9, 7, 2); pxDisc(36, 39, 4.5, dry ? "hot" : "grey", 0.8);  // pipe and pump
  for (let i = 0; i < 3; i++) { const a = (dry ? 0 : t * 8) + i * 2.09; pxLine(36, 39, 36 + 3 * Math.cos(a), 39 + 3 * Math.sin(a), "ink", 0.9); }
  px(35, 14, "grey", 0.9, 2, 21); px(35, 12, "grey", 0.9, 9, 2);
  if (!dry) for (let i = 0; i < 9; i++) { const p = (t * 1.2 + i / 9) % 1; px(43 + i % 2, 14 + p * p * 28, "sky", 1 - p * 0.5, 1, 2); }
  words(dry ? "DRY: OFF" : "PUMP ON", 27, 8, 13, dry ? "hot" : "green", 1);
}

/* A board with four relays over Wi-Fi. The mouse chooses a relay. */
function relays(t, e) {                                             // grid 50
  const chosen = e > 0.3 ? limit(Math.floor(my / 12.5), 0, 3) : Math.floor(t * 0.8) % 4;
  px(4, 16, "ink", 0.75, 15, 29); px(7, 24, "grey", 1, 9, 9); px(9, 43, "grey", 1, 5, 4);
  for (let i = 0; i < 4; i++) px(6 + i * 3, 18 + i % 2, "gold", 1, 2, 2);
  for (let i = 0; i < 11; i++) { px(4, 21 + i * 2, "gold", 1); px(18, 21 + i * 2, "gold", 1); }
  for (let ring = 0; ring < 3; ring++) {                            // Wi-Fi
    const r = 4 + (t * 5 + ring * 4) % 12;
    for (let i = -6; i <= 6; i++) px(11 + r * Math.sin(i * 0.13), 16 - r * Math.cos(i * 0.13), "sky", 1 - r / 17);
  }
  for (let i = 0; i < 4; i++) {
    const on = i === chosen, y = 3 + i * 12, from = 22 + i * 4;
    pxLine(19, from, 25, from, on ? "hot" : "grey", 0.6); pxLine(25, from, 25, y + 4, on ? "hot" : "grey", 0.6); pxLine(25, y + 4, 30, y + 4, on ? "hot" : "grey", 0.6);
    px(31, y, "blue", on ? 1 : 0.5, 10, 8); pxLine(33, y + 4, 38, y + (on ? 4 : 1), "gold", 1);
    if (on) pxDisc(46, y + 4, 3.6, "gold", 0.35);
    pxDisc(46, y + 4, 2.2, on ? "gold" : "grey", on ? 1 : 0.5);
  }
}

/* Smart plant: it grows towards the light. The mouse is the sun. */
function smartPlant(t, e) {                                          // grid 48
  const day = t * 0.4, grown = 0.75 + 0.25 * Math.sin(t * 0.25);
  const sx = (24 + 18 * Math.cos(day)) * (1 - e) + limit(mx, 4, 44) * e, sy = (9 - 3 * Math.abs(Math.sin(day))) * (1 - e) + limit(my, 4, 30) * e;
  pxDisc(sx, sy, 3.2, "gold", 1);
  for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + t * 0.5; pxLine(sx + 5 * Math.cos(a), sy + 5 * Math.sin(a), sx + 6.5 * Math.cos(a), sy + 6.5 * Math.sin(a), "gold", 0.7); }
  const lean = limit((sx - 24) / 20, -1, 1), at = s => [24 + lean * 9 * s * s, 37 - 24 * s * grown];
  for (let i = 0; i < 24; i++) pxLine(...at(i / 24), ...at((i + 1) / 24), "green", 1);
  [0.25, 0.45, 0.65, 0.82].forEach((s, i) => {
    const [x, y] = at(s), way = i % 2 ? 1 : -1, size = (7 - i) * grown;
    for (let j = 1; j <= size; j++) { const h = Math.round(1.6 * Math.sin(j / size * Math.PI)); px(x + way * j, y - j * 0.4 - h + Math.sin(t * 1.5 + i) * 0.5, "green", 0.8, 1, 1 + 2 * h); }
  });
  const [fx, fy] = at(1);
  for (let i = 0; i < 5; i++) px(fx - 0.5 + 2.4 * Math.cos(i * 1.257), fy - 0.5 + 2.4 * Math.sin(i * 1.257), "hot", 1, 2, 2);
  px(fx, fy, "gold", 1, 2, 2);
  px(15, 37, "hot", 0.75, 19, 2); pxShape([[16, 39], [32, 39], [30, 47], [18, 47]], "hot", 0.6);
}

/* Files: each one goes to its folder. The mouse drops the files. */
function organizer(t, e) {                                          // grid 50
  const kinds = ["blue", "gold", "green"], x0 = 25 * (1 - e) + limit(mx, 4, 46) * e, y0 = 2 * (1 - e) + limit(my, 2, 24) * e;
  for (let i = 0; i < 9; i++) {
    const p = (t * 0.35 + i / 9) % 1, kind = i % 3, goal = 8 + kind * 17, side = p * p * (3 - 2 * p);
    const x = x0 + (goal - x0) * side, y = y0 + (36 - y0) * p;
    px(x - 2, y - 3, "grey", 0.5, 5, 6); px(x - 1, y - 2, kinds[kind], 1, 3, 1); px(x - 1, y, kinds[kind], 1, 3, 1);
  }
  kinds.forEach((colour, i) => { px(1 + i * 17, 32, colour, 0.9, 6, 2); px(1 + i * 17, 34, colour, 0.9, 14, 11); px(1 + i * 17, 36, "ink", 0.25, 14, 1); });
}

/* Git history. Near the mouse: a new branch opens. */
function gitGraph(t, e) {                                           // grid 50
  const move = t * 4 % 32, branch = (high, start, length, colour, alpha) => {
    for (let k = -1; k < 3; k++) {
      const x = k * 32 + start - move, clip = (a, b, c, d) => { for (let i = 0; i <= 8; i++) { const q = a + (c - a) * i / 8; if (q >= 1 && q < 49) px(q, b + (d - b) * i / 8, colour, alpha); } };
      clip(x, 36, x + 5, high); clip(x + length, high, x + length + 5, 36);
      for (let i = x + 5; i <= x + length; i++) if (i >= 1 && i < 49) px(i, high, colour, alpha);
      for (let i = x + 7; i < x + length; i += 7) if (i > 3 && i < 47) pxDisc(i, high, 2.2, colour, alpha);
    }
  };
  px(1, 36, "blue", 0.9, 48, 1);
  for (let x = -move % 8; x < 49; x += 8) if (x > 3 && x < 47) pxDisc(x, 36, 2.4, "blue", 1);
  branch(23, 2, 17, "green", 0.95);
  if (e > 0.05) branch(10, 12, 15, "hot", e);
  words("main", 2, 46, 14, "blue", 1);
}

/* A phone app. The mouse draws the live data. */
const app = { data: Array.from({ length: 19 }, (_, i) => 0.5 + 0.3 * Math.sin(i * 0.6)) };
function phoneApp(t, e) {                                           // grid 50
  for (let i = steps(app, t, 8); i > 0; i--) {
    app.data.push((0.5 + 0.25 * Math.sin(t * 2) + 0.15 * Math.sin(t * 5.3)) * (1 - e) + limit((30 - my) / 18, 0, 1) * e); app.data.shift();
  }
  px(12, 1, "ink", 0.8, 26, 48); px(14, 4, "sky", 0.35, 22, 41); px(14, 4, "blue", 1, 22, 5); px(23, 46, "grey", 1, 4, 2);
  words("sensor", 16, 8.4, unit * 7, "ink", 1);
  app.data.forEach((v, i) => { for (let j = 0; j < v * 16; j++) px(15.5 + i, 29 - j, j > v * 16 - 2 ? "hot" : "blue", 0.9); });
  for (let i = 0; i < 2; i++) { const on = Math.floor(t / 2 + i) % 2; px(17, 33 + i * 6, on ? "green" : "grey", 0.9, 7, 3); px(on ? 21 : 17, 33 + i * 6, "ink", 1, 3, 3); px(27, 34 + i * 6, "ink", 0.6, 7, 1); }
}

/* 3D printer. Move left and right to shape the vase while it prints. */
const vase = { layers: [6, 7, 8, 8, 9, 9, 8, 7] };
function printer3d(t, e) {                                          // grid 50
  for (let i = steps(vase, t, 2.5); i > 0; i--) {
    if (vase.layers.length >= 28) vase.layers = [];
    const n = vase.layers.length, wish = e > 0.3 ? limit(Math.abs(mx - 25), 2, 15) : 7 + 3 * Math.sin(n * 0.38), last = n ? vase.layers[n - 1] : wish;
    vase.layers.push(last + limit(wish - last, -2, 2));
  }
  px(3, 2, "grey", 0.8, 2, 44); px(45, 2, "grey", 0.8, 2, 44); px(3, 44, "grey", 0.9, 44, 3); px(8, 42, "ink", 0.8, 34, 2);
  vase.layers.forEach((half, i) => px(25 - half, 41 - i, i % 2 ? "hot" : "gold", 0.9, Math.round(half * 2), 1));
  const y = 41 - vase.layers.length, half = vase.layers[vase.layers.length - 1] || 5, x = 25 + half * Math.sin(t * 8);
  px(5, y - 7, "grey", 0.8, 40, 1); px(x - 2, y - 8, "blue", 1, 5, 5); px(x - 1, y - 3, "gold", 1, 3, 1); px(x, y - 2, "gold", 1, 1, 2);
}

/* name, drawing, grid size, speed near the mouse. The first half is on the left, the others on the right. */
const LIST = [
  ["cassette", cassette, 52, 1],
  ["relays", relays, 50, 1],
  ["smart plant", smartPlant, 48, 1],
  ["files", organizer, 50, 1],
  ["app", phoneApp, 50, 1],
  ["water tank", waterTank, 48, 1],
  ["git", gitGraph, 50, 1],
  ["3D printer", printer3d, 50, 1],
];
