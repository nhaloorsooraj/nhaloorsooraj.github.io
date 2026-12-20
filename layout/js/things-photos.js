// The pixel-art things on the Photos page: photography and memories.
// t = time, e = 0 to 1 as the mouse comes near, mx and my = the mouse on the thing's own grid.

const FIELD = "carriers";  // the LEDs behind: "carriers" (spread and fade) or "ripples" (like water)

/* An instant photo: two friends at sunset. Near the mouse it develops. */
function instantPhoto(t, e) {                                       // grid 48
  const ready = Math.max(0.5 - 0.5 * Math.cos(t * 0.5), e);
  px(7, 2, "grey", 0.35, 34, 43);
  for (let x = 0; x < 28; x++) for (let y = 0; y < 28; y++) {
    const order = Math.abs(Math.sin(x * 12.9 + y * 78.2) * 437) % 1;
    let colour = y < 8 ? "sky" : y < 18 ? "gold" : "blue";
    if (Math.hypot(x - 19, y - 15) < 4.5 && y < 18) colour = "hot";
    if (y >= 18 && Math.abs(x - 19) < 3 && (y + Math.floor(t * 3)) % 3 === 0) colour = "gold";
    for (const at of [7, 12]) if (Math.hypot(x - at, y - 13) < 1.7 || (Math.abs(x - at) < 2 && y > 14 && y < 24)) colour = "ink";
    px(10 + x, 5 + y, order < ready ? colour : "ink", order < ready ? 0.9 : 0.55);
  }
}

/* Photos on a string. The mouse is the wind. */
function photoString(t, e) {                                        // grid 54
  const rope = x => 8 + 7 * Math.sin(x / 53 * Math.PI);
  for (let x = 0; x < 54; x++) px(x, rope(x), "grey", 0.9);
  ["hot", "green", "gold"].forEach((colour, i) => {
    const x = 9 + i * 18, y = rope(x), sway = 0.12 * Math.sin(t * 1.6 + i) * (1 + e) + limit((x - mx) / 30, -0.6, 0.6) * e;
    const at = (a, b) => [x + a * Math.cos(sway) - b * Math.sin(sway), y + a * Math.sin(sway) + b * Math.cos(sway)];
    pxShape([at(-7, 1), at(7, 1), at(7, 19), at(-7, 19)], "grey", 0.4);
    pxShape([at(-5, 3), at(5, 3), at(5, 14), at(-5, 14)], "sky", 0.8);
    if (i === 0) { pxDisc(...at(-2, 7), 1.8, colour, 1); pxDisc(...at(2, 7), 1.8, colour, 1); pxShape([at(-4, 8), at(4, 8), at(0, 13)], colour, 1); }  // heart
    if (i === 1) pxShape([at(-5, 14), at(0, 5), at(5, 14)], colour, 1);   // hill
    if (i === 2) pxDisc(...at(0, 8.5), 3, colour, 1);                     // sun
    px(x - 0.5, y - 1, "hot", 1, 2, 4);
  });
}

/* Lens blades. Left and right close and open them. */
function aperture(t, e) {                                           // grid 50
  const open = (10 + 6 * Math.sin(t * 0.8)) * (1 - e) + limit(mx / 50, 0.08, 1) * 18 * e, turn = open * 0.06;
  for (let x = -22; x <= 22; x++) for (let y = -22; y <= 22; y++) {
    const r = Math.hypot(x, y);
    if (r > 22) continue;
    let far = -99, blade = 0;
    for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3 + turn, d = x * Math.cos(a) + y * Math.sin(a); if (d > far) { far = d; blade = k; } }
    if (r > 20) px(25 + x, 23 + y, "ink", 0.9);
    else if (far < open) px(25 + x, 23 + y, "gold", 0.25 + 0.6 * (1 - r / 22));
    else px(25 + x, 23 + y, blade % 2 ? "blue" : "grey", far < open + 1 ? 1 : 0.65);
  }
  words("f/" + limit(25 / open, 1.4, 16).toFixed(1), 20, 50, 14, "ink", 1);
}

/* A boat on quiet water under a palm tree. The boat follows the mouse. */
function backwaters(t, e) {                                         // grid 54
  pxDisc(40, 12, 5, "hot", 0.9);
  const tip = [17 + Math.sin(t * 0.8), 10];
  for (let i = 0; i <= 26; i++) { const s = i / 26; px(6 + (tip[0] - 6) * s * s, 38 - 28 * s, "gold", 0.95, 2, 1); }
  for (let k = 0; k < 7; k++) {                                     // palm leaves
    const a = -Math.PI * (k / 6) + 0.08 * Math.sin(t * 1.5 + k);
    for (let j = 0; j < 12; j++) px(tip[0] + j * Math.cos(a) * 1.05, tip[1] + j * Math.sin(a) * 0.5 + j * j * 0.07, "green", 0.95, 1, j > 2 && j < 10 ? 2 : 1);
  }
  px(0, 38, "green", 0.8, 15, 3);
  const x = (30 + 8 * Math.sin(t * 0.35)) * (1 - e) + limit(mx, 21, 43) * e, y = 37 + 0.8 * Math.sin(t * 2);
  for (let i = 0; i < 23; i++) { const up = Math.abs(i - 11) > 8 ? Math.abs(i - 11) - 8 : 0; px(x - 11 + i, y - up, "ink", 0.9, 1, 3); }
  for (let i = 0; i < 13; i++) px(x - 6 + i, y - 4 - 3 * Math.sin(i / 12 * Math.PI), "gold", 1, 1, 2);  // roof
  px(x - 5, y - 3, "ink", 0.8, 1, 3); px(x + 5, y - 3, "ink", 0.8, 1, 3);
  for (let a = 0; a < 54; a++) for (let b = 0; b < 5; b++) if (Math.sin(a * 0.5 + b * 1.7 + t * (b % 2 ? 1.5 : -1.5)) > -0.1) px(a, 41 + b * 2, b % 2 ? "sky" : "blue", 0.8);
}

/* Mountains. The mouse is the sun: high is day, low is night. */
function mountains(t, e) {                                          // grid 50
  const day = t * 0.35, sx = (25 - 19 * Math.cos(day)) * (1 - e) + limit(mx, 5, 45) * e, sy = (24 - 17 * Math.sin(day)) * (1 - e) + limit(my, 6, 44) * e;
  const light = limit((31 - sy) / 18, 0, 1);
  for (let x = 2; x < 48; x++) for (let y = 3; y < 44; y++) {
    const back = 18 + Math.abs(x - 33) * 0.95, front = 22 + Math.abs(x - 16) * 1.1;
    if (y > front) px(x, y, y < front + 5 + x % 3 ? "grey" : "blue", 0.65 + 0.35 * light);
    else if (y > back) px(x, y, y < back + 4 + x % 2 ? "grey" : "sky", 0.6 + 0.3 * light);
    else if (Math.hypot(x - sx, y - sy) < 3.8) px(x, y, "gold", 1);
    else if (light < 0.35 && (x * 7 + y * 13) % 61 === 0) px(x, y, "gold", 0.5 + 0.5 * Math.sin(t * 3 + x));
    else if (light > 0.05 && light < 0.6 && y > 12) px(x, y, "hot", 0.3 * (1 - light));
    else px(x, y, "sky", 0.22 + 0.25 * light);
  }
  px(1, 2, "ink", 0.8, 48, 1); px(1, 44, "ink", 0.8, 48, 1); px(1, 3, "ink", 0.8, 1, 41); px(48, 3, "ink", 0.8, 1, 41);
}

/* A long photo of the night sky. Mouse to the right: the shutter stays open longer. */
function starTrails(t, e) {                                         // grid 50
  const long = (0.5 - 0.5 * Math.cos(t * 0.4)) * (1 - e) + limit(mx / 50, 0, 1) * e;
  for (let i = 0; i < 24; i++) {
    const r = 3 + i * 1.05, start = i * 2.4 + t * 0.05, steps = Math.max(1, Math.round(long * 1.8 * r));
    for (let j = 0; j < steps; j++) {
      const a = start + j / r, x = 25 + r * Math.cos(a), y = 20 + r * Math.sin(a);
      if (y > 0 && y < 41 && x > 0 && x < 49) px(x, y, i % 5 === 0 ? "gold" : i % 3 ? "blue" : "sky", 0.4 + 0.6 * j / steps);
    }
    if (20 + r * Math.sin(start) < 41 && Math.abs(r * Math.cos(start)) < 24) px(25 + r * Math.cos(start), 20 + r * Math.sin(start), "ink", 0.8);
  }
  for (let x = 1; x < 49; x++) px(x, 42 + Math.round(1.2 * Math.sin(x * 0.25)), "green", 0.9, 1, 5);
  pxShape([[12, 43], [19, 32], [26, 43]], "hot", 0.95); px(18, 39, "gold", 0.7 + 0.3 * Math.sin(t * 5), 3, 4);  // tent
}

/* A photo album. The mouse turns the page. */
function album(t, e) {                                              // grid 52
  const auto = limit(t * 0.35 % 1.6, 0, 1), turn = auto * (1 - e) + limit(1 - mx / 52, 0, 1) * e;
  px(2, 11, "hot", 0.85, 48, 32);
  px(4, 9, "grey", 0.5, 21, 31); px(27, 9, "grey", 0.5, 21, 31); px(25, 9, "ink", 0.6, 2, 32);
  const photo = (x, y, a, b) => { px(x, y, "sky", 1, 13, 10); px(x, y + 7, a, 1, 13, 3); pxDisc(x + 4, y + 3, 1.6, b, 1); };
  photo(8, 12, "green", "gold"); photo(8, 26, "blue", "hot"); photo(31, 12, "gold", "hot"); photo(31, 26, "green", "ink");
  if (turn > 0.01 && turn < 0.99) {
    const reach = 22 * Math.cos(turn * Math.PI), lift = 7 * Math.sin(turn * Math.PI), at = (s, y) => [26 + reach * s, y - lift * s];
    pxShape([at(0, 9), at(1, 9), at(1, 39), at(0, 39)], "grey", 0.95);
    for (const [y, colour] of [[12, "blue"], [26, "gold"]]) pxShape([at(0.2, y), at(0.8, y), at(0.8, y + 10), at(0.2, y + 10)], colour, 0.9);
  }
}

/* A map with the places of a journey. The nearest pin jumps. */
function journey(t, e) {                                            // grid 52
  const pins = [[8, 36], [18, 20], [30, 31], [43, 15]];
  for (let k = 0; k < 4; k++) for (let x = 0; x < 12; x++) px(2 + k * 12 + x, 7 + (k % 2 ? x / 4 : 3 - x / 4), k % 2 ? "green" : "sky", 0.28, 1, 36);
  const path = s => {
    const i = Math.min(2, Math.floor(s * 3)), q = s * 3 - i, [a, b] = pins[i], [c, d] = pins[i + 1];
    return [a + (c - a) * q, b + (d - b) * q + 3 * Math.sin(q * Math.PI)];
  };
  for (let i = 0; i < 60; i++) if (i % 3) px(...path(i / 60), "ink", 0.7);
  const nearest = pins.map(([x, y]) => Math.hypot(x - mx, y - my)).reduce((best, d, i, all) => d < all[best] ? i : best, 0);
  pins.forEach(([x, y], i) => {
    const jump = i === nearest ? e * 5 * Math.abs(Math.sin(t * 5)) : 0;
    px(x - 1, y, "ink", 0.5, 3, 1);
    pxDisc(x, y - 6 - jump, 2.9, "hot", 1); px(x, y - 4 - jump, "hot", 1, 1, 4); px(x, y - 6 - jump, "gold", 1);
  });
  const [x, y] = path(t * 0.12 % 1); px(x - 1, y - 1, "blue", 1, 3, 3);
}

/* name, drawing, grid size, speed near the mouse. The first half is on the left, the others on the right. */
const LIST = [
  ["instant photo", instantPhoto, 48, 1],
  ["memories", photoString, 54, 1],
  ["lens", aperture, 50, 1],
  ["boat", backwaters, 54, 1],
  ["mountains", mountains, 50, 1],
  ["night sky", starTrails, 50, 1],
  ["album", album, 52, 1],
  ["journey", journey, 52, 1],
];
