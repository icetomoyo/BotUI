// The doodle theme's model: the Bot drawn by hand, in ink, with marker colour.
//
// The outline is drawn twice in ink, and the colour is filled in a little off
// the lines, like a marker. The lines boil: every eighth of a second they are
// redrawn with a slightly different wobble, the way hand-drawn animation does.
// The eyes are the solids' eyes, every expression and eye style, drawn in the
// same wobbly ink, with a mouth for each expression and a scribble of blush.
//
// Everything else (outline shapes, motion, marks, particles, halo, handling) is
// the matrix model's. Pure, like it: no DOM, no clock, no Math.random; the
// wobble comes from a hash of the frame number.
// Sketched in avatar-lab as direction O (手绘), made a theme on 2026-11-28.

import {Matrix} from '../matrix/engine.js';
import {eyeShape} from '../solids/face.js';
import {EYE_STYLES} from '../../core/identity.js';
import {TAU, clamp} from '../../core/core.js';

const {sin, cos, abs, max, floor, pow} = Math;
const fixed = v => v.toFixed(2);
const E = 42, R = 36, BOIL = 8, RING = 44, BLUSH = 'oklch(0.68 0.17 15)', HEART = 'oklch(0.6 0.22 15)';
const noise = n => { const s = sin(n * 12.9898 + 78.233) * 43758.5453; return s - floor(s) - 0.5; };

/** The doodle's eyes are the solids': dot (圆点), bar (竖条), tall (长条). */
export const doodleEyes = Object.freeze(Object.keys(EYE_STYLES));

// The outlines as points, so they can wobble: the matrix theme's three shapes.
const ring = (n, at) => Array.from({length: n}, (_, i) => at(i / n * TAU));
const OUTLINES = {
  circle: ring(30, a => [50 + R * cos(a), 50 + R * sin(a)]),
  squircle: ring(36, a => { const p = 4.5, r = pow(pow(abs(cos(a)), p) + pow(abs(sin(a)), p), -1 / p) / pow(2, 0.5 - 1 / p) * (R + 2); return [50 + r * cos(a), 50 + r * sin(a)]; }),
  hex: ring(36, a => { const k = floor((a + TAU / 12) / (TAU / 6)), mid = k * TAU / 6, r = (R + 3) * cos(TAU / 12) / cos(a - mid); return [50 + r * cos(a), 50 + r * sin(a)]; }),
};

// A smooth line through points (closed: loops back to the start).
function smooth(points, closed) {
  const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], pt = p => fixed(p[0]) + ',' + fixed(p[1]);
  if (!closed) {
    if (points.length < 3) return points.map((p, i) => (i ? 'L' : 'M') + pt(p)).join('');
    let d = 'M' + pt(points[0]);
    for (let i = 1; i < points.length - 1; i++) d += 'Q' + pt(points[i]) + ' ' + pt(mid(points[i], points[i + 1]));
    return d + 'L' + pt(points[points.length - 1]);
  }
  const n = points.length;
  let d = 'M' + pt(mid(points[n - 1], points[0]));
  for (let i = 0; i < n; i++) d += 'Q' + pt(points[i]) + ' ' + pt(mid(points[i], points[(i + 1) % n]));
  return d + 'Z';
}
const wobble = (points, amount, seed) => points.map(([x, y], i) => [x + noise(seed + i * 1.7) * amount, y + noise(seed + i * 2.3 + 50) * amount]);

/** A mouth for each expression, as lines in the face's units (x right, y down), or null for none. */
const curve = (w, bend, y = 0.36) => [[-w, y - bend], [0, y + bend], [w, y - bend]];
const oval = (rx, ry, y = 0.38) => ring(10, a => [rx * cos(a), y + ry * sin(a)]).concat([[rx, y]]);
export const MOUTHS = {
  neutral: () => [curve(0.08, 0.025)],
  wide: () => [oval(0.05, 0.06)],
  happy: () => [curve(0.15, 0.07)],
  closed: () => [curve(0.07, 0)],
  sleep: () => [oval(0.035, 0.04)],
  squint: () => [curve(0.17, 0.09)],
  sad: () => [curve(0.12, -0.05, 0.4)],
  focus: () => [[[-0.06, 0.37], [0.06, 0.37]]],
  angry: () => [[[-0.12, 0.4], [-0.06, 0.36], [0, 0.4], [0.06, 0.36], [0.12, 0.4]]],
  calm: () => [curve(0.1, 0.04)],
  sleepy: () => [[[-0.07, 0.38], [0.07, 0.37]]],
  shy: () => [curve(0.05, 0.02)],
  inspecting: () => [[[-0.02, 0.37], [0.1, 0.35]]],
  confused: () => [[[-0.1, 0.4], [-0.03, 0.36], [0.03, 0.4], [0.1, 0.36]]],
  wink: () => [[[-0.1, 0.36], [0.02, 0.41], [0.12, 0.33]]],
  skeptic: () => [[[-0.1, 0.39], [0.1, 0.36]]],
  cross: () => [[[-0.1, 0.38], [-0.04, 0.35], [0.02, 0.4], [0.1, 0.37]]],
  surprised: () => [oval(0.06, 0.075)],
  dizzy: () => [[[-0.12, 0.38], [-0.06, 0.34], [0, 0.39], [0.06, 0.34], [0.12, 0.38]]],
  love: () => [curve(0.13, 0.06)],
  sparkle: () => [curve(0.15, 0.08), [[-0.15, 0.29], [0.15, 0.29]]],
};
// States it talks in: the mouth opens and closes.
const TALK = {streaming: 9, dictating: 7, humming: 4, laughing: 11, greeting: 6};

class Doodle extends Matrix {
  tileLayout(ink, node) {
    return [
      node('tile', 'path', {fill: ink.body, opacity: 0.92}),
      ...[0, 1, 2].map(() => node('tile', 'path', {fill: 'none', stroke: ink.dark, 'stroke-linecap': 'round', 'stroke-width': 1.4, opacity: 0.45})),
      node('tile', 'path', {fill: 'none', stroke: ink.dark, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'stroke-width': 2.8}),
      node('tile', 'path', {fill: 'none', stroke: ink.dark, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'stroke-width': 1.3, opacity: 0.55}),
      node('tile', 'path', {fill: 'none', 'stroke-linecap': 'round', 'stroke-width': 3}),
    ];
  }
  /** The wobble seed for this frame: the lines are redrawn BOIL times a second. */
  get seed() { return floor(this.t * BOIL) * 97; }
  drawTile(nodes, n, {ink, dim}) {
    const s = this.seed, base = OUTLINES[this.shape] || OUTLINES.circle;
    // Marker colour a little off the lines; three hatch strokes of shade low on the right.
    Object.assign(nodes[n++], {d: smooth(wobble(base.map(([x, y]) => [50 + (x - 50) * 0.95 + 2.2, 50 + (y - 50) * 0.95 + 1.6]), 2.2, s + 7), true), fill: ink.body});
    for (let i = 0; i < 3; i++) {
      const a = 0.35 + i * 0.22, r1 = R - 13, r2 = R - 4, j = noise(s + 300 + i) * 1.6;
      Object.assign(nodes[n++], {d: `M${fixed(50 + r1 * cos(a) + j)},${fixed(50 + r1 * sin(a))}L${fixed(50 + r2 * cos(a - 0.28))},${fixed(50 + r2 * sin(a - 0.28) + j)}`, stroke: ink.dark, opacity: fixed(0.4 * dim)});
    }
    // The outline twice: a firm line, then a lighter one that overshoots where the pen started.
    Object.assign(nodes[n++], {d: smooth(wobble(base, 1.6, s), true), stroke: ink.dark, opacity: fixed(0.5 + 0.5 * dim)});
    const second = wobble(base, 2.6, s + 31), over = [...second, ...second.slice(0, 4)].map(([x, y]) => [50 + (x - 50) * 1.02, 50 + (y - 50) * 1.02]);
    Object.assign(nodes[n++], {d: smooth(over, false), stroke: ink.dark, opacity: fixed(0.55 * dim)});
    // The progress ring: a pencil arc around it.
    const node = nodes[n++], u = this.state === 'progress' ? clamp(this.progress ?? (this.t * 0.22) % 1, 0, 1) : 0;
    if (u <= 0.001) Object.assign(node, {d: '', opacity: 0});
    else {
      const steps = max(2, floor(u * 32)), pts = Array.from({length: steps + 1}, (_, i) => { const a = -TAU / 4 + u * TAU * i / steps; return [50 + RING * cos(a), 50 + RING * sin(a)]; });
      Object.assign(node, {d: smooth(wobble(pts, 1.2, s + 77), false), stroke: ink.accent, opacity: 1});
    }
    return n;
  }
  faceLayout(ink, node) {
    const line = {fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round', stroke: ink.dark};
    return [
      ...[-1, 1].map(() => node('tile', 'path', {fill: 'none', stroke: BLUSH, 'stroke-linecap': 'round', 'stroke-width': 1.5, opacity: 0})),
      ...[-1, 1].map(() => node('tile', 'path', line)),
      node('tile', 'path', {...line, 'stroke-width': 2.4}),
    ];
  }
  drawFace(nodes, n, {ink, dim, yaw, pitch, facing}) {
    const p = this.p, s = this.seed, style = EYE_STYLES[this.eyes] || EYE_STYLES.tall, k = this.size < 40 ? 1.15 : 1, fade = 0.35 + 0.65 * dim;
    const ox = clamp((-sin(yaw) * 1.5 + this.gx * 5) * 7, -9, 9), oy = clamp((pitch * 1.6 + this.gy * 5) * 5, -6, 6);
    const draw = (lines, cx, cy, amount, seed) => lines.map((line, i) => smooth(wobble(line.map(([x, y]) => [cx + x * E * k, cy + y * E * k]), amount, seed + i * 13), false)).join('');
    // Blush: three short slashes under each eye.
    for (const side of [-1, 1]) {
      const cx = 50 + side * 22 + ox, cy = 58 + oy, on = facing ? 0.9 * p.blush : 0;
      const d = on > 0.02 ? [0, 1, 2].map(i => `M${fixed(cx - 4 + i * 3.4 + noise(s + side * 9 + i))},${fixed(cy + 2)}l2.4,-4`).join('') : '';
      Object.assign(nodes[n++], {d, opacity: fixed(on)});
    }
    for (const side of [-1, 1]) {
      const node = nodes[n++];
      if (!facing) { Object.assign(node, {d: '', opacity: 0}); continue; }
      const eye = eyeShape(this.shown, side, style, p.open), cx = 50 + side * style.gap * E * k + ox, cy = 45 + oy;
      // A filled eye (love, sparkle) is coloured in.
      const colour = this.shown === 'love' ? HEART : ink.dark;
      Object.assign(node, {d: draw(eye.lines, cx, cy, 0.9, s + side * 40) + (eye.fill ? 'Z' : ''), 'stroke-width': fixed(max(2.2, eye.w * E * k * 0.75)), stroke: colour, fill: eye.fill ? colour : 'none', opacity: fixed(fade)});
    }
    // The mouth: the expression's, or opening and closing while it talks.
    const talk = !this.forced && facing ? TALK[this.state] : 0, mouth = nodes[n++];
    let lines = facing ? (MOUTHS[this.shown] || MOUTHS.neutral)() : [];
    if (talk) { const open = abs(sin(this.t * talk)) * (0.6 + 0.4 * abs(sin(this.t * talk * 0.37))); lines = [oval(0.07, 0.01 + 0.07 * open)]; }
    Object.assign(mouth, {d: lines.length ? draw(lines, 50 + ox, 50 + oy, 0.7, s + 200) : '', opacity: fixed(fade)});
    return n;
  }
}

/** A doodle model. Options as createMatrix's: identity, hue, chroma, light, dots, edge, shape, eyes, state, progress, size, emphasized. */
export const createDoodle = options => new Doodle(options);
