// The CV page: a person at work, made of moving squares. Each side changes from one scene to the next.
// Near the mouse the squares light up like micro-LEDs, in waves; a click near a drawing shows the next scene.

const FIELD = "ripples";  // the LEDs behind: "ripples" (like water) or "carriers" (spread and fade)
const BIG = true;         // fewer and bigger drawings
const HOLD = 9;           // seconds for each scene

/* The machines: lines on a 100 x 100 field, written as SVG paths and drawn with squares. "live" lines have running light. */
const circle100 = (x, y, r) => `M${x + r} ${y} a${r} ${r} 0 1 1 ${-2 * r} 0 a${r} ${r} 0 1 1 ${2 * r} 0`;

/* The person: squares on a 64 x 64 grid. H hair, S skin, E eye */
const HEAD = [
  "..HHHHHHH..",
  ".HHHHHHHHH.",
  "HHHHHHHHHHH",
  "HHHHHHSSSH.",
  "HHHHSSSSSS.",
  "HHHSSSSESS.",
  "HHSSSSSESS.",
  ".HSSSSSSSSS",
  ".HSHSSSSSS.",
  "..HHSSHHHH.",
  "..HHHHHHSS.",
  "...HHHHHHH.",
  "....HHHHH..",
];
const SQUARE = 100 / 64;
// blocks: [x, y, width, height, colour]; arm: shoulder, elbow, hand, colour
// lying: face up; more: other arms and bent legs, like arm, with true at the end if they have a hand
function person(hx, hy, blocks, arm, lying, more = []) {
  const cells = new Map(), put = (x, y, w, h, colour) => {
    for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) cells.set(Math.round(x) + i + "," + (Math.round(y) + j), colour);
  };
  blocks.forEach(block => put(...block));
  if (lying) put(hx + 11, hy + 3, 4, 5, "skin"); else put(hx + 3, hy + 11, 5, 4, "skin");  // neck
  HEAD.forEach((row, j) => [...row].forEach((c, i) => { if (c !== ".") put(hx + (lying ? j : i), hy + (lying ? 10 - i : j), 1, 1, { H: "hair", S: "skin", E: "eye" }[c]); }));
  for (const [a, b, c, colour, hand] of [...more, [...arm, true]]) {
    for (const [from, to] of [[a, b], [b, c]]) for (let k = 0; k <= 12; k++) put(from[0] + (to[0] - from[0]) * k / 12, from[1] + (to[1] - from[1]) * k / 12, 4, 4, colour);
    if (hand) put(c[0] + (lying ? 0 : 3), c[1] - (lying ? 3 : 0), 4, 4, "skin");
  }
  return [...cells].map(([at, colour]) => { const [x, y] = at.split(",").map(Number); return { x: (x + 0.5) * SQUARE, y: (y + 0.5) * SQUARE, colour }; });
}
const GROUND = ["green", "M1 91.5 H99 M1 93 H99"];
const GRASS = [3, 9, 14, 41, 52, 63, 75, 88, 94, 97].map((x, i) => `M${x} 90 V${i % 3 ? 87 : 84}`).join(" ");
// The book above the face, seen from the side: the cover, the pages that look down, and the fingers on the cover
const BOOK = [[5, 29, 14, 8, "hot"], [6, 37, 12, 2, "paper"], [6, 39, 12, 1, "grey"], [7, 31, 8, 1, "paper"], [7, 33, 5, 1, "paper"],
  [14, 34, 4, 1, "skin"], [14, 36, 4, 1, "skin"]];
const CODING = { name: "coding", who: person(13, 10, [[12, 25, 11, 16, "blue"], [14, 39, 19, 5, "cloth"], [28, 43, 5, 12, "cloth"], [28, 55, 8, 2, "ink"]], [[15, 27], [21, 33], [30, 33], "blue"]), lines: [
  GROUND,
  ["blue", "M12 42 L14 68 H38 M26 68 V90 M16 90 H36"], ["blue", "M50 58 H97 M91 58 V90"],
  ["blue", "M62 22 H94 V48 H62 Z M78 48 V57 M71 57 H85"],
  ["hot", "M66 28 H76", "live"], ["green", "M69 33 H88", "live"], ["hot", "M69 38 H80", "live"], ["green", "M66 43 H84", "live"],
] };
// Micro-LEDs that light up: column, row, size on the 64 x 64 grid. Nine in the round view, three on the sample.
const LEDS = [];
for (const x of [49, 53, 57]) for (const y of [7, 11, 15]) LEDS.push([x, y, 2]);
for (const x of [41, 43, 45]) LEDS.push([x, 33, 1]);
const MICROSCOPE = { name: "microscope", who: person(17, 10, [[15, 44, 4, 11, "cloth"], [21, 44, 4, 11, "cloth"], [15, 55, 12, 2, "ink"], [14, 25, 12, 20, "sky"]], [[17, 27], [24, 33], [32, 31], "sky"]), lines: [
  GROUND,
  ["blue", "M50 65 H97 M91 65 V90"],
  ["blue", "M48 25 L52 21 L70 41 L66 45 Z M67 37 C83 34 88 50 79 64 M62 64 H86 M61 53 H77"],
  ["hot", "M68 46 V53", "live"],
  ["gold", circle100(84, 18, 11), "live"],
], leds: LEDS };
const READING = { name: "reading", who: person(5, 47,
  [[19, 47, 17, 11, "blue"], [35, 53, 21, 5, "cloth"], [56, 50, 2, 8, "ink"], [49, 56, 7, 2, "ink"], ...BOOK],
  [[22, 46], [23, 42], [17, 38], "blue"], true, [[[35, 52], [43, 41], [48, 53], "cloth"]]), lines: [
  GROUND,
  ["green", GRASS, "live"], ["gold", "M62 88 V86", "live"], ["hot", "M96 83 V82", "live"],
] };
const MBE = { name: "MBE", who: person(8, 10, [[8, 44, 4, 11, "cloth"], [14, 44, 4, 11, "cloth"], [8, 55, 12, 2, "ink"], [7, 25, 12, 20, "hot"]], [[10, 27], [15, 33], [21, 28], "hot"]), lines: [
  GROUND,
  ["blue", circle100(66, 42, 21)], ["blue", circle100(66, 42, 14)], ["blue", "M61 21 V9 H71 V21 M58 63 V90 M74 63 V90 M51 90 H81 M87 42 H95 M95 35 V49"],
  ["green", "M52 59 L44 70 L50 75 L58 62", "live"], ["hot", "M80 59 L88 70 L82 75 L74 62", "live"],
  ["gold", "M57 33 H75 M57 35.5 H75", "live"],
  ["green", "M58 54 L64 39", "live"], ["hot", "M75 54 L69 39", "live"],
] };

/* All squares of a scene: first the machines, then the person on top */
function squaresOf(scene, flip) {
  const cells = new Map();
  for (const [colour, d, live] of scene.lines) {
    const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    path.setAttribute("d", d);
    for (let along = 0, long = path.getTotalLength(); along <= long; along += 0.4) {
      const at = path.getPointAtLength(along), x = (Math.floor(at.x / SQUARE) + 0.5) * SQUARE, y = (Math.floor(at.y / SQUARE) + 0.5) * SQUARE;
      cells.set(x + "," + y, { x, y, colour, live, along });
    }
  }
  for (const cell of scene.who) cells.set(cell.x + "," + cell.y, cell);
  return [...cells.values()].map(cell => ({ ...cell, x: flip ? 100 - cell.x : cell.x }));
}

function particleScenes(scenes, flip) {
  const show = { now: 0, since: null, dots: null };
  let all;
  return (t, e) => {
    if (!show.dots) {
      show.since = t;
      all = scenes.map(scene => squaresOf(scene, flip));
      const most = Math.max(...all.map(list => list.length));       // every scene uses the same number of squares
      all = all.map(list => Array.from({ length: most }, (_, i) => list[i % list.length]));
      show.dots = all[0].map(s => calm ? { x: s.x, y: s.y, vx: 0, vy: 0 } : { x: 100 * Math.random(), y: 100 * Math.random(), vx: 0, vy: 0 });
    }
    const age = t - show.since;
    if (age > HOLD || (age > 1 && e > 0.3 && mouseIsPressed)) { show.now = (show.now + 1) % scenes.length; show.since = t; }
    const goal = all[show.now], young = Math.max(0, 1 - (t - show.since) / 1.4);
    for (let k = steps(show, t, 60); k > 0; k--) show.dots.forEach((dot, i) => {
      const pull = 0.004 + 0.03 * (1 - young);                      // first they drift, then they find their place
      dot.vx += (goal[i].x - dot.x) * pull; dot.vy += (goal[i].y - dot.y) * pull;
      if (young > 0) { dot.vx += 0.16 * young * Math.sin(dot.y * 0.12 + t * 2 + i % 3); dot.vy += 0.16 * young * Math.cos(dot.x * 0.12 - t * 2 + i % 3); }
      dot.vx *= 0.84; dot.vy *= 0.84; dot.x += dot.vx; dot.y += dot.vy;
    });
    show.dots.forEach((dot, i) => {
      const s = goal[i], light = s.live ? Math.pow(0.5 + 0.5 * Math.sin(s.along * 0.3 - t * 5), 2) : 1;
      const far = Math.hypot(dot.x - mx, dot.y - my), near = Math.max(0, 1 - far / 26);  // 1 at the mouse, 0 far away
      const wave = 0.5 + 0.5 * Math.sin(far * 0.6 - t * 7), size = SQUARE * unit * 0.88 * (1 - 0.6 * near * (1 - wave));
      const square = (colour, alpha, big) => {
        c2d.globalAlpha = strength * alpha;
        c2d.fillStyle = palette[colour];
        c2d.fillRect(ox + dot.x * unit - big / 2, oy + dot.y * unit - big / 2, big, big);
      };
      square(s.colour === "eye" ? t % 3.4 < 0.15 ? "skin" : "hair" : s.colour, 0.35 + 0.65 * light, size);
      if (near > 0) square(s.colour === "blue" || s.colour === "sky" ? "gold" : "sky", Math.min(1, near * wave * 1.3), size);
    });
    (scenes[show.now].leds || []).forEach(([x, y, size], i) => {       // the micro-LEDs; near the mouse all are on
      const on = Math.max(Math.pow(0.5 + 0.5 * Math.sin(t * 2.2 - i * 1.9), 2), e) * (1 - young);
      for (let a = 0; a < size; a++) for (let b = 0; b < size; b++) {
        const cx = (x + a) * SQUARE, w = SQUARE * unit * 0.88;
        c2d.fillStyle = palette.blue; c2d.globalAlpha = strength * (0.35 + 0.65 * on);
        c2d.fillRect(ox + (flip ? 100 - cx - SQUARE : cx) * unit, oy + (y + b) * SQUARE * unit, w, w);
      }
      const glow = size * SQUARE * 1.7;                             // soft light around it
      c2d.fillStyle = palette.blue; c2d.globalAlpha = strength * 0.2 * on;
      c2d.fillRect(ox + ((x + size / 2) * SQUARE - glow / 2) * unit, oy + ((y + size / 2) * SQUARE - glow / 2) * unit, glow * unit, glow * unit);
    });
    return scenes[show.now].name;
  };
}

/* name, drawing, grid size, speed near the mouse. The first is on the left, the other on the right. */
const LIST = [
  ["left", particleScenes([CODING, MICROSCOPE], false), 100, 1],
  ["right", particleScenes([MBE, READING], true), 100, 1],
];
