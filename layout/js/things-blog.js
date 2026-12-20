// The pixel-art toys on the blog page. Most of them really calculate the physics.
// t = time, e = 0 to 1 as the mouse comes near, mx and my = the mouse on the toy's own grid.

const FIELD = "ripples";  // the LEDs behind: "ripples" (like water) or "carriers" (spread and fade)

/* Pendulum with its phase portrait. Near the mouse: you hold it. Move away: it swings. */
const bob = { angle: 1, speed: 0, trail: [] };
function pendulum(t, e) {                                           // grid 50
  const held = e > 0.5, G = 12, dt = 1 / 120;
  for (let i = steps(bob, t, 120); i > 0; i--) {
    if (held) { bob.angle = limit(Math.atan2(mx - 25, Math.max(0.1, my - 3)), -1.5, 1.5); bob.speed = 0; continue; }
    const energy = bob.speed ** 2 / 2 + G * (1 - Math.cos(bob.angle));
    bob.speed += (-G * Math.sin(bob.angle) + 0.05 * (5.5 - energy) * bob.speed) * dt;
    bob.angle += bob.speed * dt;
    if (i % 4 === 0) bob.trail.push([bob.angle, bob.speed]);
  }
  bob.trail = bob.trail.slice(-60);
  const x = 25 + 21 * Math.sin(bob.angle), y = 3 + 21 * Math.cos(bob.angle);
  px(17, 1, "grey", 0.9, 17, 2);
  pxLine(25, 3, x, y, "grey", 0.9);
  pxDisc(x, y, 3.3, held ? "hot" : "blue", 1);
  pxLine(10, 39, 40, 39, "grey", 0.4); pxLine(25, 30, 25, 48, "grey", 0.4); // angle across, speed up
  bob.trail.forEach(([a, v], i) => px(25 + a * 10, 39 - v * 1.9, "sky", 0.2 + 0.8 * i / 60));
  px(25 + bob.angle * 10 - 0.5, 39 - bob.speed * 1.9 - 0.5, "hot", 1, 2, 2);
}

/* Double slit. Near the mouse: move up or down to change the distance between the slits. */
function doubleSlit(t, e) {                                         // grid 46
  const k = 2 * Math.PI / 5, gap = 6 + (limit(Math.abs(my - 23), 2.5, 13) - 6) * e, push = t * 5;
  const slits = [23 - gap, 23 + gap];
  for (let y = 2; y < 45; y++) {
    for (let x = 0; x < 12; x++) { const a = Math.cos(k * x - push); if (a > 0.3) px(x, y, "blue", a * 0.6); }
    if (slits.every(s => Math.abs(y - s) > 1.2)) px(12, y, "ink", 0.8, 2, 1);
    const r = slits.map(s => x => Math.hypot(x - 13, y - s));
    for (let x = 14; x < 38; x++) {
      const a = (Math.cos(k * r[0](x) - push) + Math.cos(k * r[1](x) - push)) / 2;
      if (a > 0.3) px(x, y, "blue", a * 0.8);
    }
    const bright = Math.cos(k * (r[0](38) - r[1](38)) / 2) ** 2;    // what the screen records
    px(39, y, "hot", 0.15 + 0.85 * bright, 1 + Math.round(bright * 5), 1);
  }
}

/* A book. Near the mouse: ideas fly out. */
function book(t, e) {                                               // grid 44
  px(3, 18, "blue", 0.9, 2, 23); px(40, 18, "blue", 0.9, 2, 23); px(5, 39, "blue", 0.9, 35, 2); // cover
  px(5, 16, "grey", 0.35, 17, 23); px(23, 16, "grey", 0.35, 17, 23);
  for (let i = 0; i < 7; i++) { px(7, 19 + i * 3, "ink", 0.45, i % 3 === 2 ? 8 : 13, 1); px(25, 19 + i * 3, "ink", 0.45, i % 3 === 1 ? 9 : 13, 1); }
  px(22, 16, "ink", 0.5, 1, 24);
  const turn = Math.min(1, t * 0.4 % 1.5), reach = 17 * Math.cos(turn * Math.PI), lift = 8 * Math.sin(turn * Math.PI);
  if (turn < 1) {                                                   // the page that turns
    const page = [[22.5, 16], [22.5 + reach, 16 - lift], [22.5 + reach, 38 - lift], [22.5, 38]];
    pxShape(page, "sky", 0.75); pxLine(...page[1], ...page[2], "blue", 0.9);
  }
  ["ψ", "∫", "π", "Σ", "λ", "{ }", "∇"].forEach((sign, i) => {
    const p = (t * 0.3 + i / 7) % 1;
    words(sign, 20 + (i - 3) * 6 * p + 2 * Math.sin(t + i), 15 - p * 15, 18, i % 2 ? "hot" : "blue", e * (1 - p));
  });
}

/* A reference list. Near the mouse: the long author list becomes "et al." */
const bib = { shown: 32, tail: 0 };
function bibliography(t, e) {                                       // grid 28
  const all = "Bohr, Curie,\nRaman, Bose,\nNoether", end = " et al.", short = e > 0.3 || t % 12 > 8;
  for (let i = steps(bib, t, 22); i > 0; i--) {
    if (short) { if (bib.shown > 4) bib.shown--; else if (bib.tail < end.length) bib.tail++; }
    else if (bib.tail) bib.tail--; else if (bib.shown < all.length) bib.shown++;
  }
  codeFrame("BIB");
  (all.slice(0, bib.shown) + end.slice(0, bib.tail)).split("\n").forEach((line, i) =>
    words(line, 2, 12 + i * 4.6, unit * 4.7, bib.tail ? "hot" : i % 2 ? "ink" : "blue", 1));
}

/* Quantum fluctuations: pairs appear from empty space, separate, meet again and vanish.
   A pair with more energy lives shorter. Near the mouse: more pairs, around you. */
const chance = n => Math.abs(Math.sin(n * 127.1 + 11.7) * 43758.5) % 1;   // a fixed "random" number from 0 to 1
function fluctuations(t, e) {                                       // grid 46
  for (let x = 1; x < 46; x += 2) for (let y = 1; y < 46; y += 2) {  // the restless field
    const wave = Math.sin(x * 0.31 + t * 1.7) * Math.sin(y * 0.37 - t * 1.3) + Math.sin((x + y) * 0.23 - t * 2.1) * Math.sin((x - y) * 0.29 + t * 1.1);
    const edge = 1 - Math.hypot(x - 23, y - 23) / 25;
    if (edge > 0) px(x, y, wave > 0 ? "blue" : "sky", Math.min(1, edge * 2) * (0.08 + 0.3 * wave * wave));
  }
  for (let i = 0; i < 8 + Math.round(8 * e); i++) {
    const life = 0.7 + (i % 5) * 0.45, run = t / life + i * 0.37, n = Math.floor(run) * 31 + i * 7, q = run % 1;
    const a = chance(n) * 2 * Math.PI, r = 17 * Math.sqrt(chance(n + 1)), way = chance(n + 2) * Math.PI;
    let x = 23 + r * Math.cos(a), y = 23 + r * Math.sin(a);
    if (i % 2) { x += (limit(mx, 4, 42) + (x - 23) * 0.4 - x) * e; y += (limit(my, 4, 42) + (y - 23) * 0.4 - y) * e; }
    const apart = 3.6 * life * Math.sin(q * Math.PI), bend = 1.5 * Math.sin(q * 2 * Math.PI);
    const dx = apart * Math.cos(way) - bend * Math.sin(way), dy = apart * Math.sin(way) + bend * Math.cos(way);
    const flash = Math.max(0, 1 - Math.min(q, 1 - q) * 9);
    if (flash > 0) { pxDisc(x, y, 1 + 2.5 * flash, "gold", flash * 0.8); continue; }
    pxLine(x - dx, y - dy, x + dx, y + dy, "grey", 0.25);
    px(x + dx - 1, y + dy - 1, "blue", 1, 2, 2); px(x - dx - 1, y - dy - 1, "hot", 1, 2, 2);  // particle and antiparticle
  }
}

/* Newton's cradle. Near the mouse: two balls swing instead of one. */
function cradle(t, e) {                                             // grid 48
  const swing = Math.cos(t * 3);
  px(5, 5, "grey", 0.9, 38, 2); px(5, 7, "grey", 0.6, 1, 34); px(42, 7, "grey", 0.6, 1, 34); px(2, 41, "grey", 0.9, 44, 2);
  for (let i = 0; i < 5; i++) {
    const share = swing > 0 ? [1, e, 0, 0, 0][i] : [0, 0, 0, e, 1][i];
    const angle = -swing * 0.55 * share, top = 24 + (i - 2) * 6;
    const x = top + 25 * Math.sin(angle), y = 7 + 25 * Math.cos(angle);
    pxLine(top, 7, x, y - 3, "grey", 0.5);
    pxDisc(x, y, 2.6, share > 0.5 ? "hot" : "blue", 0.95);
  }
  const hit = Math.max(0, 1 - Math.abs(swing) * 6);                 // a flash when they touch
  for (let i = 0; i < 5; i++) px(22 + i, 37 + (i % 2), "sky", hit);
}

/* Lorenz attractor: two paths that start almost the same. The mouse turns it. */
const storm = { paths: null, count: 0 };
function butterfly(t, e) {                                          // grid 52
  const move = p => {
    const [x, y, z] = p, dt = 0.008;
    return [x + 10 * (y - x) * dt, y + (x * (28 - z) - y) * dt, z + (x * y - 8 / 3 * z) * dt];
  };
  const advance = () => { for (const path of storm.paths) { path.push(move(path[path.length - 1])); if (path.length > 900) path.shift(); } };
  if (!storm.paths || storm.count > 3000) {
    let start = [1, 1, 20];
    for (let i = 0; i < 4000; i++) start = move(start);             // first reach the butterfly shape
    storm.paths = [[start], [[start[0] + 0.001, start[1], start[2]]]]; storm.count = 0;
    for (let i = 0; i < 900; i++) advance();
  }
  for (let i = steps(storm, t, 70); i > 0; i--) { advance(); storm.count++; }
  const turn = (0.5 + 0.2 * Math.sin(t * 0.3)) * (1 - e) + e * (mx - 26) / 14;
  storm.paths.forEach((path, which) => path.forEach(([x, y, z], i) => {
    const sx = 26 + 1.05 * (x * Math.cos(turn) + y * Math.sin(turn)), sy = 50 - z;
    px(sx, sy, which ? "hot" : "blue", 0.1 + 0.8 * i / 900);
    if (i === path.length - 1) px(sx - 1, sy - 1, which ? "hot" : "sky", 1, 3, 3);
  }));
}

/* Compass needles around a magnet. Near the mouse: you hold the magnet. */
function compasses(t, e) {                                          // grid 50
  const a = 24.5 + 13 * Math.cos(t * 0.5) * (1 - e) + (limit(mx, 3, 46) - 24.5) * e;
  const b = 24.5 + 13 * Math.sin(t * 0.8) * (1 - e) + (limit(my, 3, 46) - 24.5) * e;
  const ux = Math.cos(t * 0.6), uy = Math.sin(t * 0.6);             // the magnet also turns
  for (let i = 0; i < 49; i++) {
    const x = 3.5 + i % 7 * 7, y = 3.5 + Math.floor(i / 7) * 7, rx = x - a, ry = y - b, r2 = rx * rx + ry * ry;
    if (r2 < 40) continue;
    const along = 3 * (ux * rx + uy * ry) / r2, fx = along * rx - ux, fy = along * ry - uy, f = Math.hypot(fx, fy) || 1;
    const alpha = limit(1.3 - Math.sqrt(r2) / 45, 0.35, 1);
    pxLine(x, y, x - 2.4 * fx / f, y - 2.4 * fy / f, "grey", alpha);
    pxLine(x, y, x + 2.4 * fx / f, y + 2.4 * fy / f, "hot", alpha);
  }
  pxLine(a - 1, b - 1, a - 1 - 4 * ux, b - 1 - 4 * uy, "blue", 1, 3);
  pxLine(a - 1, b - 1, a - 1 + 4 * ux, b - 1 + 4 * uy, "hot", 1, 3);
}

/* Fourier series: turning circles draw a square wave. Mouse to the right: more circles. */
function fourier(t, e) {                                            // grid 56
  const terms = e > 0.3 ? limit(1 + Math.floor(mx / 7), 1, 8) : 3, angle = t * 1.4;
  const height = a => { let y = 0; for (let i = 0; i < terms; i++) y += Math.sin((2 * i + 1) * a) / (2 * i + 1); return 28 + y * 11; };
  let x = 15, y = 28;
  for (let i = 0; i < terms; i++) {
    const n = 2 * i + 1, r = 11 / n;
    for (let j = 0; j < r * 5; j++) { const a = j / (r * 5) * 2 * Math.PI; px(x + r * Math.cos(a), y + r * Math.sin(a), "grey", 0.45); }
    const nx = x + r * Math.cos(n * angle), ny = y + r * Math.sin(n * angle);
    pxLine(x, y, nx, ny, "blue", 1);
    x = nx; y = ny;
  }
  for (let i = x + 1; i < 32; i += 2) px(i, y, "hot", 0.5);
  let before = height(angle);
  for (let i = 0; i < 24; i++) { const now = height(angle - i * 0.3); pxLine(32 + i, before, 32 + i, now, "hot", 1 - i / 30); before = now; }
  words(terms + (terms > 1 ? " circles" : " circle"), 32, 50, 13, "ink", 0.8);
}

/* Oscilloscope with Lissajous figures. The mouse turns both knobs. */
function oscilloscope(t, e) {                                       // grid 50
  px(1, 3, "grey", 0.8, 48, 1); px(1, 46, "grey", 0.8, 48, 1); px(1, 4, "grey", 0.8, 1, 42); px(48, 4, "grey", 0.8, 1, 42);
  for (let i = 5; i < 36; i += 3) { px(i, 24, "grey", 0.4); px(20, i + 4, "grey", 0.4); }
  const auto = [[1, 2], [2, 3], [3, 4], [3, 5]][Math.floor(t / 6) % 4];
  const [a, b] = e > 0.3 ? [limit(Math.ceil(mx / 10), 1, 5), limit(Math.ceil(my / 10), 1, 5)] : auto;
  for (let i = 0; i < 300; i++) { const s = i / 300 * 2 * Math.PI; px(20 + 15 * Math.sin(a * s + t * 0.7), 24 + 16 * Math.sin(b * s), "green", 0.75); }
  const beam = t * 2.5; px(19 + 15 * Math.sin(a * beam + t * 0.7), 23 + 16 * Math.sin(b * beam), "hot", 1, 3, 3);
  [[a, 14], [b, 27]].forEach(([value, y]) => { pxDisc(42, y, 3.6, "grey", 0.6); const c = value * 0.9 - 4; pxLine(42, y, 42 + 3 * Math.cos(c), y + 3 * Math.sin(c), "hot", 1); });
  words(a + ":" + b, 39, 40, unit * 8, "ink", 0.9);
}

/* A mug of coffee. The steam goes towards the mouse. */
function coffee(t, e) {                                             // grid 40
  px(8, 20, "blue", 0.9, 19, 15); px(10, 35, "blue", 0.9, 15, 1); px(9, 20, "gold", 0.9, 17, 2);
  px(27, 23, "blue", 0.9, 5, 2); px(30, 25, "blue", 0.9, 2, 5); px(27, 30, "blue", 0.9, 5, 2);
  px(5, 37, "grey", 0.8, 25, 1);
  [[0, 1], [1, 0], [2, 1], [3, 0], [4, 1]].forEach(([x, y]) => px(15 + x, 26 + y, "hot", 1, 1, 4 - Math.abs(2 - x)));  // heart
  for (let i = 0; i < 54; i++) {
    const p = (t * 0.22 + i * 0.618) % 1;
    px(12 + i % 3 * 5 + 2 * Math.sin(p * 8 + i % 3 * 2) + limit(mx - 17, -14, 18) * p * p * e, 18 - p * 18, "grey", (1 - p) * (0.5 + 0.4 * e));
  }
}

/* Snake. It looks for food; near the mouse, it follows you. */
const SNAKE = 22, snake = { body: [[8, 11], [7, 11], [6, 11], [5, 11], [4, 11]], food: [16, 6] };
function snakeGame(t, e) {                                          // grid 46, each step is 2 pixels
  for (let i = steps(snake, t, 8); i > 0; i--) {
    const [x, y] = snake.body[0], follow = e > 0.3;
    const goal = follow ? [limit(Math.floor((mx - 1) / 2), 0, SNAKE - 1), limit(Math.floor((my - 1) / 2), 0, SNAKE - 1)] : snake.food;
    const free = [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]].filter(([a, b]) =>
      a >= 0 && b >= 0 && a < SNAKE && b < SNAKE && !snake.body.some(([c, d]) => a === c && b === d));
    if (!free.length) { snake.body = snake.body.slice(0, 4); continue; }  // stuck: become short again
    free.sort((p, q) => Math.hypot(p[0] - goal[0], p[1] - goal[1]) - Math.hypot(q[0] - goal[0], q[1] - goal[1]));
    snake.body.unshift(free[0]);
    if (free[0][0] === snake.food[0] && free[0][1] === snake.food[1]) {
      do snake.food = [Math.floor(Math.random() * SNAKE), Math.floor(Math.random() * SNAKE)];
      while (snake.body.some(([a, b]) => a === snake.food[0] && b === snake.food[1]));
      if (snake.body.length > 30) snake.body.length = 5;
    } else snake.body.pop();
  }
  px(0, 0, "grey", 0.7, 46, 1); px(0, 45, "grey", 0.7, 46, 1); px(0, 1, "grey", 0.7, 1, 44); px(45, 1, "grey", 0.7, 1, 44);
  px(1 + snake.food[0] * 2, 1 + snake.food[1] * 2, "hot", 0.6 + 0.4 * Math.sin(t * 6), 2, 2);
  snake.body.forEach(([x, y], i) => px(1 + x * 2, 1 + y * 2, i ? "green" : "ink", 1 - i * 0.02, 2, 2));
}

/* name, drawing, grid size, speed near the mouse. The first half is on the left, the others on the right. */
const LIST = [
  ["hold the pendulum", pendulum, 50, 1],
  ["double slit", doubleSlit, 46, 1],
  ["ideas", book, 44, 1],
  ["references", bibliography, 28, 1],
  ["quantum fluctuations", fluctuations, 46, 1],
  ["Newton's cradle", cradle, 48, 1],
  ["butterfly effect", butterfly, 52, 1],
  ["hold the magnet", compasses, 50, 1],
  ["Fourier series", fourier, 56, 1],
  ["oscilloscope", oscilloscope, 50, 1],
  ["coffee", coffee, 40, 1],
  ["snake", snakeGame, 46, 1],
];
