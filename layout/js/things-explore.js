// The pixel-art things on the Explore and YouTube pages.
// t = time, e = 0 to 1 as the mouse comes near, mx and my = the mouse on the thing's own grid.

const FIELD = "ripples";  // the LEDs behind: "ripples" (like water) or "carriers" (spread and fade)

/* A camera. The lens looks at the mouse and the flash goes off. */
function photoCamera(t, e) {                                        // grid 50
  const flash = Math.max(0, 1 - t % (e > 0.5 ? 1.2 : 5) * 4), look = Math.atan2(my - 28, mx - 25), far = Math.min(3, Math.hypot(mx - 25, my - 28) / 8) * e;
  px(17, 9, "ink", 0.8, 16, 5); px(3, 14, "ink", 0.8, 44, 28); px(3, 20, "blue", 0.9, 44, 15); px(7, 11, "hot", 1, 6, 3); px(38, 16, "sky", 0.5 + flash, 6, 3);
  pxDisc(25, 28, 11.5, "grey", 1); pxDisc(25, 28, 9, "ink", 1); pxDisc(25, 28, 7, "blue", 1);
  pxDisc(25 + far * Math.cos(look), 28 + far * Math.sin(look), 3.5 - 2 * flash, "ink", 1);
  px(21 + far * Math.cos(look), 23 + far * Math.sin(look), "sky", 1, 3, 2);
  for (let i = 0; i < 9; i++) { const a = -Math.PI * i / 8; pxLine(41 + 5 * Math.cos(a), 13 + 5 * Math.sin(a), 41 + 10 * Math.cos(a), 13 + 10 * Math.sin(a), "gold", flash); }
}

/* The YouTube logo. Near the mouse it plays; move left and right to find a moment. */
function youtubeLogo(t, e) {                                        // grid 50
  const p = t * 0.08 % 1 * (1 - e) + limit((mx - 4) / 42, 0, 1) * e, beat = 1 + (0.03 + 0.05 * e) * Math.sin(t * 4);
  const w = Math.round(21 * beat), h = Math.round(15 * beat);
  for (let y = -h; y <= h; y++) {                                   // rounded red box
    const cut = Math.max(0, Math.abs(y) - h + 5), half = w - Math.round(5 - Math.sqrt(25 - cut * cut));
    for (let x = -half; x <= half; x++) {
      const play = x >= -5 && x <= 8 && Math.abs(y) <= 7 - Math.floor((x + 5) / 2);
      px(25 + x, 20 + y, play ? "white" : "red", 1);
    }
  }
  px(4, 42, "grey", 0.6, 42, 2); px(4, 42, "red", 1, Math.round(1 + p * 41), 2); pxDisc(4 + p * 41, 42.5, 2.2, "red", 1);
}

/* Flame and gravity. Mouse up: no gravity, and the flame becomes a round blue ball. */
function flame(t, e) {                                              // grid 48
  const g = 1 - e + limit((my - 4) / 34, 0, 1) * e, high = 6 + 15 * g;
  px(19, 32, "grey", 0.6, 11, 14); px(14, 45, "gold", 0.9, 21, 2); px(24, 28, "ink", 1, 1, 4);
  for (let y = -6; y <= high; y++) {
    const s = y < 0 ? y / 6 : y / high, round = Math.sqrt(Math.max(0, 1 - s * s)), drop = y < 0 ? round : Math.pow(1 - s, 0.75);
    const half = 6 * (round * (1 - g) + drop * g), sway = g * s * s * 2.5 * Math.sin(t * 7 + y * 0.3) * (y > 0 ? 1 : 0);
    for (let x = -Math.round(half); x <= Math.round(half); x++) {
      const inside = Math.abs(x) < half * 0.5 && y < high * 0.55;
      px(24 + x + sway, 26 - y, g < 0.35 ? (inside ? "sky" : "blue") : y < -2 ? "blue" : inside ? "gold" : "hot", 0.85);
    }
  }
  words("g = " + (9.8 * g).toFixed(1), 32, 10, 14, "ink", 0.9);
}

/* Capacitor. Left and right change the distance; closer plates hold more charge. */
function capacitor(t, e) {                                          // grid 50
  const half = (9 + 3 * Math.sin(t * 0.7)) * (1 - e) + limit(Math.abs(mx - 25), 3, 18) * e, n = limit(Math.round(45 / half), 2, 12);
  const a = Math.round(25 - half), b = Math.round(25 + half);
  for (let i = 0; i < 6; i++) for (let x = a + 3; x < b - 1; x++) if ((x - Math.floor(t * 8)) % 4 !== 0) px(x, 7 + i * 5, "sky", 0.6); // field
  px(a - 1, 4, "hot", 0.95, 3, 30); px(b - 1, 4, "blue", 0.95, 3, 30);
  for (let i = 0; i < n; i++) {
    const y = 5 + Math.round((i + 0.5) * 28 / n);
    px(a - 5, y, "hot", 1, 3, 1); px(a - 4, y - 1, "hot", 1, 1, 3); px(b + 3, y, "blue", 1, 3, 1);
  }
  pxLine(a, 34, a, 43, "grey", 0.8); pxLine(b, 34, b, 43, "grey", 0.8);
  pxLine(a, 43, 22, 43, "grey", 0.8); pxLine(28, 43, b, 43, "grey", 0.8);
  px(22, 38, "hot", 1, 1, 10); px(27, 40, "blue", 1, 2, 6);         // battery
}

/* Simple cubic unit cell. The mouse turns it. */
function cubicCell(t, e) {                                          // grid 50
  const turn = t * 0.5 + e * (mx - 25) / 12, tilt = 0.4 * (1 - e) + limit((my - 25) / 25, -1, 1) * e;
  const corners = Array.from({ length: 8 }, (_, i) => {
    const x = (i & 1 ? 1 : -1) * 11, y = (i & 2 ? 1 : -1) * 11, z = (i & 4 ? 1 : -1) * 11;
    const a = x * Math.cos(turn) - z * Math.sin(turn), d = x * Math.sin(turn) + z * Math.cos(turn);
    return [25 + a, 25 + y * Math.cos(tilt) + d * Math.sin(tilt), d * Math.cos(tilt) - y * Math.sin(tilt)];
  });
  for (let i = 0; i < 8; i++) for (const bit of [1, 2, 4]) if (!(i & bit)) pxLine(corners[i][0], corners[i][1], corners[i | bit][0], corners[i | bit][1], "grey", 0.6);
  corners.sort((p, q) => p[2] - q[2]).forEach(([x, y, d]) => {
    const r = 3.6 + d / 16;
    pxDisc(x, y, r, d > 0 ? "blue" : "sky", 0.95); px(x - r / 2, y - r / 2, "ink", 0.25, 2, 2);
  });
}

/* A planet with a ring. Up and down tilt the ring. */
function planet(t, e) {                                             // grid 54
  const tilt = 0.35 * (1 - e) + limit((my - 27) / 27, -1, 1) * 0.8 * e;
  const ring = front => {
    for (const r of [17, 19, 21, 23]) for (let i = 0; i < 80; i++) {
      const a = (front ? i : i + 80) / 80 * Math.PI, bright = 0.65 + 0.35 * Math.sin(a * 3 - t * 2);
      px(27 + r * Math.cos(a), 27 + r * Math.sin(a) * tilt, r === 21 ? "grey" : "gold", bright);
    }
  };
  for (let i = 0; i < 14; i++) px((i * 23 + 4) % 54, (i * 31 + 2) % 54, "ink", 0.3 + 0.4 * Math.sin(t * 2 + i));  // stars
  ring(false);
  pxDisc(27, 27, 11, "blue", 1);
  for (const y of [-6, -1, 5]) { const w = Math.round(Math.sqrt(118 - y * y)); px(27 - w, 27 + y, "sky", 0.6, 2 * w + 1, 2); }
  ring(true);
  pxDisc(27 + 25 * Math.cos(t * 0.7), 27 + 22 * Math.sin(t * 0.7), 1.6, "hot", 1);  // moon
}

/* A prism. Up and down change how wide the colours spread. */
function prismLight(t, e) {                                         // grid 54
  const wide = (3.2 + 0.6 * Math.sin(t)) * (1 - e) + limit(my / 8, 0.8, 6) * e;
  pxLine(0, 35, 19, 28, "ink", 0.9);
  ["hot", "gold", "green", "sky", "blue"].forEach((colour, i) => {
    const y = 34 + (i - 2) * wide;
    pxLine(19, 28, 34, 27 + i, colour, 0.5); pxLine(34, 27 + i, 53, y, colour, 0.95, 2);
    const p = (t * 0.8 - i * 0.06 + 1) % 1; px(34 + 18 * p, 27 + i + (y - 27 - i) * p, "ink", 0.7, 2, 2);  // blue is the slowest
  });
  pxShape([[27, 8], [42, 38], [12, 38]], "sky", 0.25);
  pxLine(27, 8, 42, 38, "blue", 0.9); pxLine(42, 38, 12, 38, "blue", 0.9); pxLine(12, 38, 27, 8, "blue", 0.9);
}

/* A football player. The ball flies to the mouse. */
function footballer(t, e) {                                         // grid 54
  const p = t * 0.32 % 1, run = Math.min(1, p / 0.35), x = 9 + 7 * run, hop = p < 0.35 ? Math.abs(Math.sin(p * 45)) : 0;
  const kick = p < 0.35 ? 0 : p < 0.42 ? -0.9 * (p - 0.35) / 0.07 : p < 0.48 ? -0.9 + 2.3 * (p - 0.42) / 0.06 : 1.4 * Math.max(0, 1 - (p - 0.48) / 0.3);
  const stride = p < 0.35 ? 0.8 * Math.sin(p * 45) : 0, y = 30 - hop;
  px(0, 46, "green", 0.85, 54, 2);
  for (let i = 0; i < 28; i += 3) { px(44, 18 + i, "grey", 0.35, 10, 1); if (i < 10) px(44 + i, 18, "grey", 0.35, 1, 28); }  // net
  px(43, 17, "ink", 0.9, 1, 29); px(43, 17, "ink", 0.9, 11, 1);
  const leg = (angle, bend, colour) => {
    const kx = x + 7 * Math.sin(angle), ky = y + 7 * Math.cos(angle), fx = kx + 7 * Math.sin(angle - bend), fy = ky + 7 * Math.cos(angle - bend);
    pxLine(x, y, kx, ky, "ink", 0.9, 2); pxLine(kx, ky, fx, fy, colour, 1, 2); px(fx, fy + 1, "ink", 1, 4, 1);
  };
  leg(-stride - kick * 0.25, 0.25, "gold"); leg(stride + kick, kick < 0 ? 1.1 : 0.15, "gold");
  px(x - 2, y - 11, "blue", 1, 6, 9); px(x - 2, y - 3, "ink", 0.9, 6, 3); px(x, y - 9, "white", 1, 1, 5);   // shirt and shorts
  pxLine(x - 2, y - 10, x - 6, y - 5 + kick * 2 + stride * 3, "blue", 1, 2); pxLine(x + 3, y - 10, x + 7, y - 6 - kick * 2 - stride * 3, "blue", 1, 2);
  pxDisc(x + 0.5, y - 15, 2.8, "gold", 1); px(x - 2, y - 18, "ink", 1, 6, 2);
  const q = limit((p - 0.46) / 0.34, 0, 1), gx = 49 * (1 - e) + limit(mx, 24, 51) * e, gy = 26 * (1 - e) + limit(my, 3, 43) * e;
  const bx = 22 + (gx - 22) * q, by = 43 + (gy - 43) * q - 14 * q * (1 - q) * 2;
  for (let i = 1; i < 5 && q > 0 && q < 1; i++) { const b = Math.max(0, q - i * 0.05); px(22 + (gx - 22) * b, 43 + (gy - 43) * b - 28 * b * (1 - b), "grey", 0.5 - i * 0.1, 2, 2); }
  pxDisc(bx, by, 2.4, "ink", 0.5); px(bx + Math.cos(t * 6 * (q > 0 && q < 1)), by + Math.sin(t * 6 * (q > 0 && q < 1)), "ink", 1, 2, 2);
  if (q === 1 && gx > 43 && gy > 17) words("GOAL!", 17, 9, unit * 9, "hot", 1);
}

/* name, drawing, grid size, speed near the mouse. The first half is on the left, the others on the right. */
const LIST = [
  ["camera", photoCamera, 50, 1],
  ["candle", flame, 48, 1],
  ["crystal", cubicCell, 50, 1],
  ["prism", prismLight, 54, 1],
  ["youtube", youtubeLogo, 50, 1],
  ["capacitor", capacitor, 50, 1],
  ["planet", planet, 54, 1],
  ["football", footballer, 54, 1],
];
