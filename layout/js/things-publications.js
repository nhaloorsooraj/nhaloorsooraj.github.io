// The pixel-art things on the Publications page: the research behind the papers.
// t = time, e = 0 to 1 as the mouse comes near, mx and my = the mouse on the thing's own grid.

const FIELD = "carriers";  // the LEDs behind: "carriers" (spread and fade) or "ripples" (like water)

/* Graphene transistor. The mouse sets the gate voltage, left or right. */
function grapheneFet(t, e) {                                        // grid 50
  const v = 0.9 * Math.sin(t * 0.6) * (1 - e) + limit((mx - 25) / 20, -1, 1) * e, current = 0.12 + 0.88 * Math.abs(v);
  for (let x = -20; x <= 20; x++) px(25 + x, 17 - 13 * (0.12 + 0.88 * Math.abs(x / 20)), x < 0 ? "hot" : "blue", 0.7); // current against gate voltage
  px(24 + v * 20, 16 - 13 * current, "ink", 1, 3, 3);
  for (let row = 0; row < 3; row++) for (let i = 0; i < 9; i++) {   // honeycomb
    const x = 11 + i * 3, y = 24 + row * 4, up = (i + row) % 2;
    pxLine(x, y + up, x + 3, y + 1 - up, "grey", 0.7);
    if (up && row < 2) px(x, y + 2, "grey", 0.7, 1, 2);
  }
  px(3, 23, "gold", 0.9, 8, 12); px(39, 23, "gold", 0.9, 8, 12);    // source and drain
  px(3, 35, "sky", 0.4, 44, 5); px(3, 40, "grey", 0.8, 44, 4);      // oxide and gate
  for (let i = 0; i < Math.round(14 * current); i++) {
    const p = (t * 0.5 + i * 0.618) % 1;
    px(11 + 26 * (v > 0 ? p : 1 - p), 23 + i * 5 % 10, v > 0 ? "blue" : "hot", 1, 2, 2);
  }
  words("S", 6, 31, 13, "ink", 1); words("D", 41, 31, 13, "ink", 1);
}

/* Dirac cone of graphene. The mouse moves the Fermi level up and down. */
function diracCone(t, e) {                                          // grid 48
  const fermi = 9 * Math.sin(t * 0.7) * (1 - e) + limit(24 - my, -20, 20) * e;
  for (let h = -21; h <= 21; h += 3) {
    const r = Math.abs(h) * 0.85, n = Math.max(1, Math.round(r * 4));
    for (let i = 0; i < n; i++) {
      const a = i / n * 2 * Math.PI + t * 0.3;
      px(24 + r * Math.cos(a), 24 - h + r * 0.28 * Math.sin(a), h <= fermi ? "blue" : "grey", h <= fermi ? 0.9 : 0.4);
    }
  }
  for (let x = 2; x < 46; x += 2) px(x, 24 - fermi, "hot", 0.8);
  words("E", 43, 22 - fermi, 14, "hot", 1);
}

/* Radiation detector. Each photon makes pairs and a signal. The mouse aims. */
function detector(t, e) {                                           // grid 48
  const shot = t * 0.5, p = shot % 1, x0 = e > 0.3 ? limit(mx, 10, 38) : 12 + Math.floor(shot) * 7 % 24;
  px(6, 18, "gold", 0.9, 36, 2); px(6, 20, "sky", 0.25, 36, 16); px(6, 36, "gold", 0.9, 36, 2);
  if (p < 0.35) for (let i = 0; i < 12; i++) {                      // photon
    const y = p / 0.35 * 28 - i;
    if (y > 0) px(x0 + 1.7 * Math.sin(y), y, "green", 1 - i / 12);
  } else {
    const q = (p - 0.35) / 0.65;
    pxDisc(x0, 28, 4 * (1 - q * 3), "gold", 1);
    for (let i = 0; i < 7; i++) {
      const x = x0 + (i - 3) * (1 + q * 1.5);
      px(x, 28 - Math.min(8, q * 16), "blue", 1 - q * 0.5, 2, 2); px(x, 28 + Math.min(7, q * 11), "hot", 1 - q * 0.5, 2, 2);
    }
  }
  for (let x = 0; x < 48; x++) {                                    // the signal
    const at = x / 48, high = at < p && at > 0.4 ? 6 * Math.exp(-(at - 0.4) * 7) : 0;
    px(x, 46 - high, "green", at < p ? 1 : 0.25);
  }
}

/* Simulation mesh. It becomes finer where the mouse is. */
function mesh(t, e) {                                               // grid 49
  const fx = (24 + 15 * Math.cos(t * 0.5)) * (1 - e) + mx * e, fy = (24 + 12 * Math.sin(t * 0.7)) * (1 - e) + my * e;
  const split = (x, y, size) => {
    const far = Math.hypot(x + size / 2 - fx, y + size / 2 - fy);
    if (size > 3 && far < size * 0.95) {
      const half = size / 2;
      split(x, y, half); split(x + half, y, half); split(x, y + half, half); split(x + half, y + half, half);
      return;
    }
    const colour = size <= 3 ? "hot" : size <= 6 ? "blue" : size <= 12 ? "sky" : "grey";
    pxLine(x, y, x + size, y, colour, 0.75); pxLine(x, y, x, y + size, colour, 0.75);
    if (size > 3) pxLine(x, y + size, x + size, y, colour, 0.4);
  };
  for (const x of [0, 24]) for (const y of [0, 24]) split(x, y, 24);
  pxLine(0, 48, 48, 48, "grey", 0.75); pxLine(48, 0, 48, 48, "grey", 0.75);
}

/* Light map of a GaN layer with dark spots (dislocations). The mouse is the electron beam. */
const spots = Array.from({ length: 11 }, (_, i) => [(i * 17 + 5) % 40, (i * 11 + 3) % 34]);
const lightMap = Array.from({ length: 40 * 34 }, (_, i) =>
  spots.reduce((light, [x, y]) => light * (1 - 0.95 * Math.exp(-((i % 40 - x) ** 2 + (Math.floor(i / 40) - y) ** 2) / 7)), 1));
function electronBeam(t, e) {                                       // grid 44
  const line = t * 9 % 46;
  lightMap.forEach((light, i) => {
    const x = i % 40, y = Math.floor(i / 40), scanned = y < line ? 0.75 : 0.15;
    const beam = Math.exp(-((x + 2 - mx) ** 2 + (y + 5 - my) ** 2) / 30);
    px(x + 2, y + 5, "blue", light * (scanned * (1 - e) + (0.15 + beam) * e));
  });
  if (e < 0.5) { if (line < 34) px(2, 5 + line, "hot", 0.9, 40, 1); }
  else { const x = limit(mx, 2, 41), y = limit(my, 5, 38); for (let i = 0; i < y; i += 2) px(x, i, "hot", 0.9); }
}

/* Papers that cite each other. The mouse pulls them. */
function citations(t, e) {                                          // grid 50
  const papers = Array.from({ length: 13 }, (_, i) => {
    const r = i === 0 ? 0 : i < 5 ? 11 : 21, a = i * (i < 5 ? 1.57 : 0.785) + t * (i < 5 ? 0.15 : -0.1);
    const x = 25 + r * Math.cos(a), y = 25 + r * Math.sin(a), pull = e * 0.7 * Math.exp(-Math.hypot(mx - x, my - y) / 16);
    return [x + (mx - x) * pull, y + (my - y) * pull];
  });
  for (let i = 1; i < 13; i++) {
    const to = i < 5 ? 0 : 1 + i % 4, [x, y] = papers[i], [a, b] = papers[to], p = (t * 0.4 + i * 0.3) % 1;
    pxLine(x, y, a, b, "grey", 0.4);
    px(x + (a - x) * p, y + (b - y) * p, "hot", 1);
  }
  papers.forEach(([x, y], i) => { const s = i ? 4 : 6; px(x - s / 2, y - s / 2, i ? i < 5 ? "blue" : "sky" : "hot", 1, s, s + 1); });
}

/* Light of an InGaN LED. Mouse to the right: more indium, longer wavelength. */
function emission(t, e) {                                           // grid 50
  const w = (0.5 + 0.45 * Math.sin(t * 0.5)) * (1 - e) + limit((mx - 6) / 38, 0, 1) * e;
  const colour = w < 0.36 ? "blue" : w < 0.62 ? "green" : w < 0.78 ? "gold" : "hot";
  for (let x = 4; x < 48; x++) {
    const high = 33 * (1 - 0.55 * w) * Math.exp(-(((x - 6 - w * 38) / (4 + 3 * w)) ** 2));
    for (let i = 0; i < high; i++) px(x, 40 - i, colour, 0.35 + 0.6 * i / high);
  }
  px(3, 4, "grey", 0.9, 1, 38); px(3, 41, "grey", 0.9, 45, 1);
  words(Math.round(400 + w * 240) + " nm", 17, 49, 14, "ink", 1);
}

/* A solver that converges. Mouse to the right: bigger steps, until it fails. */
function solver(t, e) {                                             // grid 50
  const step = 0.6 * (1 - e) + limit(mx / 50, 0.05, 1) * 2.5 * e, slope = Math.max(-2, Math.log10(Math.abs(1 - step) + 1e-6)), shown = t * 7 % 30;
  px(3, 2, "grey", 0.9, 1, 40); px(3, 42, "grey", 0.9, 45, 1);
  for (let x = 5; x < 48; x += 2) px(x, 37, "green", 0.6);          // the goal
  let before = null;
  for (let n = 0; n < Math.min(22, shown); n++) {
    const y = limit(15 - slope * n * 4 + Math.sin(n * 2.3), 3, 40);
    if (before !== null) pxLine(3 + n * 2, before, 5 + n * 2, y, slope > 0 ? "hot" : "blue", 0.9, 1);
    before = y;
    if (y > 38.5) break;
  }
  words(slope > 0 ? "diverges" : "converges", 12, 49, 14, slope > 0 ? "hot" : "ink", 1);
}

/* name, drawing, grid size, speed near the mouse. The first half is on the left, the others on the right. */
const LIST = [
  ["graphene transistor", grapheneFet, 50, 1],
  ["radiation detector", detector, 48, 1],
  ["InGaN emission", emission, 50, 1],
  ["simulation mesh", mesh, 49, 1],
  ["Dirac cone", diracCone, 48, 1],
  ["electron beam on GaN", electronBeam, 44, 1],
  ["citations", citations, 50, 1],
  ["solver", solver, 50, 1],
];
