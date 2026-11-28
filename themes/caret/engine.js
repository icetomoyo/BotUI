// The caret theme's model: the Bot is a text cursor, on the matrix theme's tile.
//
// One thick stroke with round ends. Idle, it blinks the way a cursor does and
// hops from column to column after the pointer. Every expression bends the same
// stroke into a glyph (^ for happy, _ when shut, ¬ for skeptic, a check when
// done), and it springs from one glyph to the next. Working, it spins like a
// terminal spinner and types: it pushes right and leaves blocks of text behind.
//
// Everything else (tile, motion, marks, particles, halo, handling) is the matrix
// model's; this file only draws the face. Pure, like it: no DOM, no clock, no
// Math.random, so the same Bot and the same inputs always give the same frames.
// Sketched in avatar-lab as direction T (光标), made a theme on 2026-11-28.

import {Matrix} from '../matrix/engine.js';
import {TAU, ease, clamp} from '../../core/core.js';

const {sin, cos, abs, max, min, floor, round, ceil} = Math;
const fixed = v => v.toFixed(2);
const STIFF = 420, DAMP = 26, KEYS = 4, COLUMN = 12;
const HEART = 'oklch(0.6 0.22 15)';

/** The cursor for each of the solids' eye styles: dot (圆点) a block, bar (竖条) a beam, tall (长条) a slim beam. */
const CURSOR = {dot: {w: 15, h: 13}, bar: {w: 8.5, h: 17}, tall: {w: 6, h: 20}};
export const caretEyes = Object.freeze(Object.keys(CURSOR));

// A glyph is four points the stroke runs through, a width, and `gap` to lift the pen between the 2nd and 3rd.
const G = (points, w, extra) => ({p: points, w, ...extra});
const line = (x1, y1, x2, y2, w, extra) => G([[x1, y1], [x1 + (x2 - x1) / 3, y1 + (y2 - y1) / 3], [x1 + (x2 - x1) * 2 / 3, y1 + (y2 - y1) * 2 / 3], [x2, y2]], w, extra);
const vee = (x1, y1, x2, y2, x3, y3, w, extra) => G([[x1, y1], [x2, y2], [x2, y2], [x3, y3]], w, extra);
const two = (a, b, w, extra) => G([...a, ...b], w, {gap: true, ...extra});
const spin = (a, r, w) => line(-r * cos(a), -r * sin(a), r * cos(a), r * sin(a), w);

/** The 21 expressions: (cursor size, t) -> glyph, around the centre of the screen. */
export const FACES = {
  neutral: C => line(0, -C.h, 0, C.h, C.w),
  wide: C => line(0, -C.h * 1.2, 0, C.h * 1.2, max(16, C.w * 1.8)),
  happy: () => vee(-13, 6, 0, -7, 13, 6, 7),
  closed: () => line(-12, 12, 12, 12, 7),
  sleep: () => line(-10, 16, 10, 16, 6, {o: 0.6}),
  squint: () => vee(-9, -11, 8, 0, -9, 11, 7),
  sad: () => G([[-12, 9], [-6, 1], [6, 1], [12, 9]], 7),
  focus: C => line(-4, -C.h, 4, C.h, C.w * 1.15),
  angry: C => line(5, -C.h, -5, C.h, C.w * 1.3),
  calm: () => G([[-12, -1], [-5, 6], [5, 6], [12, -1]], 7),
  sleepy: C => line(0, 2, 0, 14, C.w),
  shy: C => line(0, 7, 0, 14, C.w * 0.8),
  inspecting: C => line(10, -C.h * 1.1, 10, C.h * 1.1, C.w),
  confused: () => G([[-12, 2], [-4, -5], [4, 5], [12, -2]], 7),
  wink: () => line(-9, 0, 9, 0, 7),
  skeptic: () => G([[-12, -5], [6, -5], [12, -5], [12, 7]], 7),
  cross: () => two([[-10, -10], [10, 10]], [[10, -10], [-10, 10]], 7),
  surprised: () => line(0, 0, 0, 0, 24),
  dizzy: (C, t) => spin(t * 9, 12, 7),
  love: () => vee(-8, -5, 0, 5, 8, -5, 11, {fill: HEART}),
  sparkle: (C, t) => { const a = floor(t * 3.5) % 2 ? TAU / 8 : 0; return two([[-12 * cos(a), -12 * sin(a)], [12 * cos(a), 12 * sin(a)]], [[12 * sin(a), -12 * cos(a)], [-12 * sin(a), 12 * cos(a)]], 6); },
};
// Glyphs already shut, so a blink leaves them alone.
const SHUT = new Set(['closed', 'sleep', 'wink', 'happy', 'calm', 'sad', 'skeptic', 'cross', 'confused', 'sparkle', 'love', 'squint', 'dizzy']);

// ---- the screen ----
// What the cursor does instead of a face: (C, t, progress, since) -> {glyph, keys}, or null for the face.
// `keys` are the blocks it has typed: [{x, w, o}], on a line below the middle.
const typed = (n, o = 0.5) => Array.from({length: KEYS}, (_, i) => ({x: -27 + i * 15, w: 11, o: i < n ? o : 0}));
const NONE = typed(0);
export const SCREENS = {
  // A terminal spinner: the beam turns in eighths.
  thinking: (C, t) => ({glyph: spin(TAU / 4 + floor(t * 7) * TAU / 8, 15, C.w), keys: NONE}),
  // Pushes right, leaving typed blocks behind; then a new line.
  streaming: (C, t) => { const step = floor(t * 6) % 6, n = min(KEYS, step); return {glyph: line(-27 + n * 15, -9, -27 + n * 15, 9, C.w * 0.85), keys: typed(n)}; },
  finished: () => ({glyph: vee(-14, 1, -4, 11, 15, -10, 8), keys: NONE}),
  orbit: (C, t) => ({glyph: spin(t * 6, 13, C.w), keys: NONE}),
  radar: (C, t) => { const a = t * 2.6; return {glyph: line(0, 0, 17 * cos(a), 17 * sin(a), 6), keys: NONE}; },
  progress: (C, t, progress) => { const n = round(clamp(progress ?? (t * 0.22) % 1, 0, 1) * KEYS); return {glyph: line(-27 + n * 15, -9, -27 + n * 15, 9, C.w * 0.85), keys: typed(KEYS, 0.18).map((k, i) => ({...k, o: i < n ? 1 : 0.18}))}; },
  loading: (C, t) => ({glyph: line(0, -C.h, 0, C.h, C.w, {o: floor(t * 6) % 2 ? 1 : 0.15}), keys: NONE}),
  spawning: (C, t, progress, since) => since >= 1 ? null : {glyph: line(0, -C.h * min(1, since * 1.5), 0, C.h * min(1, since * 1.5), C.w), keys: NONE},
  dictating: (C, t) => { const h = 4 + 14 * abs(sin(t * 6) * cos(t * 2.1)); return {glyph: line(0, -h, 0, h, C.w), keys: NONE}; },
  sending: (C, t) => { const u = (t * 1.6) % 1, x = -8 + 16 * u; return {glyph: vee(x - 6, -10, x + 5, 0, x - 6, 10, 7, {o: min(1, 4 * min(u, 1 - u) + 0.2)}), keys: NONE}; },
  receiving: (C, t) => { const u = (t * 1.4) % 1, y = -8 + 16 * u; return {glyph: vee(-10, y - 6, 0, y + 5, 10, y - 6, 7, {o: min(1, 4 * min(u, 1 - u) + 0.2)}), keys: NONE}; },
  uploading: (C, t) => { const u = (t * 1.4) % 1, y = 8 - 16 * u; return {glyph: vee(-10, y + 6, 0, y - 5, 10, y + 6, 7, {o: min(1, 4 * min(u, 1 - u) + 0.2)}), keys: NONE}; },
  writing: (C, t) => { const n = floor(t * 2.5) % (KEYS + 2), k = min(KEYS, n); return {glyph: line(-27 + k * 15, -9, -27 + k * 15, 9, C.w * 0.85, {o: floor(t * 5) % 2 ? 1 : 0.4}), keys: typed(k, 0.8)}; },
  alerting: (C, t) => { const k = 1 + 0.12 * max(0, sin(t * 7)); return {glyph: two([[0, -15 * k], [0, 3 * k]], [[0, 13 * k], [0, 13 * k]], 8 * k), keys: NONE}; },
  bouncing: (C, t) => { const y = 12 - 26 * abs(sin(t * 4)); return {glyph: line(0, y - 4, 0, y + 4, 13), keys: NONE}; },
  // A screen switching off: a line across, then a dim dot.
  'powering-down': (C, t, progress, since) => ({glyph: since < 0.6 ? line(-18, 0, 18, 0, 4) : line(0, 0, 0, 0, 6, {o: 0.45 + 0.25 * sin(t * 1.6)}), keys: NONE}),
};

class Caret extends Matrix {
  faceLayout(ink, node) {
    this.pen = {p: Array.from({length: 4}, () => [50, 50]), v: Array.from({length: 4}, () => [0, 0]), w: 8, vw: 0, o: 1};
    this.keys = Array.from({length: KEYS}, () => ({x: 50, w: 0, o: 0}));
    return [
      ...this.keys.map(() => node('tile', 'rect', {height: 7, rx: 3.5, fill: ink.dark, opacity: 0})),
      node('tile', 'path', {fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round', stroke: ink.dark}),
    ];
  }
  /** As the matrix's, and the cursor jolts. */
  poke(action, options) {
    super.poke(action, options);
    for (const v of this.pen.v) { v[0] += (this.rng() - 0.5) * 300; v[1] += (this.rng() - 0.5) * 300; }
    return this;
  }
  /** Where the stroke and the typed blocks are heading. */
  goal(yaw, pitch, facing, still) {
    const C = CURSOR[this.eyes] || CURSOR.bar, k = this.size < 40 ? 1.12 : 1;
    if (!facing) return {glyph: line(0, 0, 0, 0, 0, {o: 0}), keys: NONE, ox: 0, oy: 0, k};
    const screen = !this.forced && SCREENS[this.state]?.(C, this.t, this.progress, this.since);
    if (screen) return {...screen, ox: 0, oy: 0, k};
    // The cursor hops a column at a time after the gaze, and drifts a little up and down.
    const ox = round(clamp(-sin(yaw) * 1.5 + this.gx * 5, -1, 1)) * COLUMN, oy = clamp((pitch * 1.6 + this.gy * 5) * 5, -5, 5);
    let name = this.shown;
    const glyph = (FACES[name] || FACES.neutral)(C, this.t);
    // A blink squeezes the stroke flat. Idle and neutral it also blinks like a cursor, except in a still frame.
    const shut = SHUT.has(name) ? 1 : 0.15 + 0.85 * this.p.open;
    let o = glyph.o ?? 1;
    if (name === 'neutral' && this.state === 'idle' && !this.hover && !still) o *= (this.t % 1.06) < 0.62 ? 1 : 0.14;
    return {glyph: {...glyph, p: glyph.p.map(([x, y]) => [x, y * shut]), o}, keys: NONE, ox, oy, k};
  }
  drawFace(nodes, n, {dt, ink, dim, yaw, pitch, facing}) {
    const {glyph, keys, ox, oy, k} = this.goal(yaw, pitch, facing, dt === null), pen = this.pen;
    const steps = dt === null ? 0 : max(1, ceil(dt / 0.0167 - 1e-6)), h = steps ? dt / steps : 0;
    const to = glyph.p.map(([x, y]) => [50 + ox + x * k, 50 + oy + y * k]);
    if (!steps) { pen.p = to.map(q => [...q]); pen.v = to.map(() => [0, 0]); pen.w = glyph.w * k; pen.vw = 0; pen.o = glyph.o ?? 1; }
    else for (let s = 0; s < steps; s++) {
      pen.p.forEach((q, i) => { for (const a of [0, 1]) { pen.v[i][a] += (-STIFF * (q[a] - to[i][a]) - DAMP * pen.v[i][a]) * h; q[a] += pen.v[i][a] * h; } });
      pen.vw += (-STIFF * (pen.w - glyph.w * k) - DAMP * pen.vw) * h; pen.w += pen.vw * h;
      // A cursor's blink is a hard on and off, not a fade.
      pen.o = ease(pen.o, glyph.o ?? 1, h, 40);
    }
    keys.forEach((key, i) => {
      const mine = this.keys[i];
      if (!steps) Object.assign(mine, {x: key.x, w: key.w, o: key.o});
      else { mine.x = ease(mine.x, key.x, dt, 30); mine.w = ease(mine.w, key.w, dt, 30); mine.o = ease(mine.o, key.o, dt, 18); }
    });
    const fade = 0.35 + 0.65 * dim;
    for (const key of this.keys) Object.assign(nodes[n++], {x: fixed(50 + (key.x - key.w / 2) * k), y: fixed(50 + 13 * k), width: fixed(max(0, key.w * k)), opacity: fixed(clamp(key.o, 0, 1) * fade)});
    const [a, b, c, d] = pen.p.map(([x, y]) => fixed(x) + ',' + fixed(y));
    Object.assign(nodes[n++], {d: glyph.gap ? `M${a}L${b}M${c}L${d}` : `M${a}L${b}L${c}L${d}`, 'stroke-width': fixed(max(0.5, pen.w)), stroke: glyph.fill || ink.dark, opacity: fixed(clamp(pen.o, 0, 1) * fade)});
    return n;
  }
}

/** A caret model. Options as createMatrix's: identity, hue, chroma, light, dots, edge, shape, eyes, state, progress, size, emphasized. */
export const createCaret = options => new Caret(options);
