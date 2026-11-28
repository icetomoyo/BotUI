// The live dots theme's model: five dots on springs, on the matrix theme's tile.
//
// The dots left the grid. Each one is a capsule that can move, stretch and turn,
// and each pulls toward a target on a bouncy spring, so every change of face is a
// physical move: eyes stretch into bars, split into a tick, merge into one dot.
// A dot that is not needed shrinks into a visible neighbour and splits out of it
// again later. Expressions change at once instead of behind a blink: the morph is
// the point.
//
// Everything else (tile, motion, marks, particles, halo, handling) is the matrix
// model's; this file only draws the face. Pure, like it: no DOM, no clock, no
// Math.random, so the same Bot and the same inputs always give the same frames.
// Sketched in avatar-lab as direction H (活点), made a theme on 2026-11-28.

import {Matrix} from '../matrix/engine.js';
import {TAU, ease, clamp} from '../../core/core.js';

const {sin, cos, abs, max, min, floor, ceil, round, PI} = Math;
const fixed = v => v.toFixed(2);

// Frame units, as the matrix: the tile is centred on 50,50 with a radius of about 38.
const BLOBS = 5, EX = 14, EY = 48, FEATURE = 1.55, SCREEN = 1.25, STIFF = 300, DAMP = 21;
const HEART = 'oklch(0.64 0.22 15)', BLUSH = 'oklch(0.74 0.17 15)';
/** Eye sizes for the solids' eye styles: dot (圆点), bar (竖条), tall (长条). */
const EYE = {dot: {w: 8, h: 8}, bar: {w: 7.5, h: 11.5}, tall: {w: 6.5, h: 15}};
export const dotsEyes = Object.freeze(Object.keys(EYE));
// A capsule: centre, length along its own x, thickness, turn in degrees, plus {o, fill}.
const B = (x, y, w, h, a = 0, extra) => ({x, y, w, h, a, o: 1, ...extra});

// ---- the face ----
/**
 * The 21 expressions: (eye size, t, side) -> [main dot, second dot], drawn for the
 * right eye around its centre; the left eye is the mirror image. Eyes use dots 0-3.
 */
export const FACES = {
  neutral: E => [B(0, 0, E.w, E.h)],
  wide: E => [B(0, -0.5, E.w * 1.2, E.h * 1.3)],
  happy: () => [B(-2.6, 0.6, 8, 3.6, -45), B(2.6, 0.6, 8, 3.6, 45)],
  closed: () => [B(0, 1, 10, 3)],
  sleep: () => [B(0, 3, 9, 2.6)],
  squint: () => [B(0.5, -2, 8, 3.4, -30), B(0.5, 2, 8, 3.4, 30)],
  sad: () => [B(0, 2, 9, 4.2, 22)],
  focus: E => [B(0, 1, E.w * 1.15, max(3.5, E.h * 0.5))],
  angry: E => [B(0, 1.5, E.w, E.h * 0.7), B(-0.5, -E.h / 2 - 3.5, 10, 3.2, -25)],
  calm: () => [B(-2.6, 0, 7, 3.2, 28), B(2.6, 0, 7, 3.2, -28)],
  sleepy: E => [B(0, 2, E.w * 1.1, max(3, E.h * 0.35))],
  shy: E => [B(0, 2.5, E.w * 0.75, E.h * 0.6)],
  inspecting: (E, t, side) => side < 0 ? [B(0, 1, E.w * 1.15, 3.6)] : [B(0, -0.5, E.w * 1.25, E.h * 1.3)],
  confused: (E, t, side) => side < 0 ? [B(0, 0, E.w, E.h)] : [B(0, -1.5, E.w * 0.7, E.w * 0.7), B(0, -E.h / 2 - 4, 8, 3, -15)],
  wink: (E, t, side) => side > 0 ? FACES.happy() : FACES.neutral(E),
  skeptic: (E, t, side) => side > 0 ? [B(0, 1, E.w * 1.15, 3.4), B(0, -6.5, 9, 3, -12)] : FACES.neutral(E),
  cross: () => [B(0, 0, 10, 3.4, 45), B(0, 0, 10, 3.4, -45)],
  surprised: () => [B(0, -0.5, 10, 10)],
  // Two dots chase each other round the eye, the other way round on the other side.
  dizzy: (E, t, side) => { const a = t * 11 * side; return [B(3.2 * cos(a), 3.2 * sin(a), 4.6, 4.6), B(-3.2 * cos(a), -3.2 * sin(a), 3.4, 3.4)]; },
  // A V with fat rounded tops reads as a heart; it beats.
  love: (E, t) => { const k = 1 + 0.12 * abs(sin(t * 4)); return [B(-2.3 * k, 0, 9 * k, 5.8 * k, 45, {fill: HEART}), B(2.3 * k, 0, 9 * k, 5.8 * k, -45, {fill: HEART})]; },
  // A plus that springs round into a cross and back: the turn is the twinkle.
  sparkle: (E, t) => { const turn = floor(t * 3.5) % 2 ? 45 : 0; return [B(0, 0, 11, 3, turn), B(0, 0, 11, 3, turn + 90)]; },
};
/** Expressions that also open a mouth, with dot 4, from the face's centre. */
const MOUTHS = {surprised: B(0, 14, 5.5, 6.5)};

// ---- the screen ----
// What the dots show instead of a face: (t, progress, since) -> targets by dot index, or null for the face.
// Rows run 0, 2, 4, 3, 1 from left to right, so the eyes (0 and 1) end up at the ends.
const ROW = [0, 2, 4, 3, 1];
const row = fn => { const out = []; ROW.forEach((i, k) => { out[i] = fn(k); }); return out; };
const three = fn => { const out = []; [0, 4, 1].forEach((i, k) => { out[i] = fn(k); }); return out; };
const cycle = u => ({o: min(1, 0.3 + 4 * min(u, 1 - u))});
export const SCREENS = {
  thinking: t => three(k => B(38 + k * 12, 52 - 8 * max(0, sin(t * 5.5 - k * 0.85)), 8, 8)),
  streaming: t => row(k => B(33 + k * 8.5, 50, 5.6, 6 + 16 * abs(sin(t * 7 + k * 1.6) * cos(t * 2.2 + k)))),
  // The eyes stretch into a tick.
  finished: () => [B(42, 54, 11.5, 5.6, 45), B(54.5, 49.5, 24.5, 5.6, -45)],
  orbit: t => { const a = t * 4; return [B(50 + 17 * cos(a), 50 + 17 * sin(a), 6.5, 6.5), B(50 - 17 * cos(a), 50 - 17 * sin(a), 6.5, 6.5), null, null, B(50, 50, 8, 8)]; },
  radar: t => {
    const a = (t * 2.4) % TAU, behind = ((a - 5.64) % TAU + TAU) % TAU;
    return [B(50 + 9.5 * cos(a), 50 + 9.5 * sin(a), 19, 3.6, a * 180 / PI), B(62, 41, 5.5, 5.5, 0, {o: max(0.08, 1 - behind / 2.5)}), null, null, B(50, 50, 6, 6)];
  },
  progress: (t, progress) => { const w = 8 + 40 * clamp(progress ?? (t * 0.22) % 1, 0, 1); return [B(26 + w / 2, 50, w, 8), null, B(50, 50, 48, 8, 0, {o: 0.22})]; },
  loading: t => three(k => { const s = 4 + 5 * max(0, sin(t * 6 - k * 0.9)); return B(38 + k * 12, 50, s, s); }),
  // Born as one dot that splits into the face.
  spawning: (t, progress, since) => { if (since >= 0.9) return null; const s = 4 + 8 * min(1, since * 2); return [B(50, 50, s, s)]; },
  dictating: t => row(k => B(33 + k * 8.5, 50, 5.6, 5 + 18 * abs(sin(t * 6 + k * 1.3) * cos(t * 2.1 + k)))),
  sending: t => { const u = (t * 1.4) % 1, x = 53 + 6 * u, y = 47 - 6 * u, f = cycle(u); return [B(x - 4, y, 10, 5, 0, f), B(x, y + 4, 10, 5, 90, f), null, null, B(x - 7, y + 7, 21, 5, -45, f)]; },
  receiving: t => { const u = (t * 1.2) % 1, y = 54 + 8 * u, f = cycle(u); return [B(46.8, y - 3.2, 10, 5, 45, f), B(53.2, y - 3.2, 10, 5, -45, f), null, null, B(50, y - 10, 5, 20, 0, f)]; },
  uploading: t => { const u = (t * 1.2) % 1, y = 46 - 8 * u, f = cycle(u); return [B(46.8, y + 3.2, 10, 5, -45, f), B(53.2, y + 3.2, 10, 5, 45, f), null, null, B(50, y + 10, 5, 20, 0, f)]; },
  writing: t => { const w = 4 + 30 * ((t * 0.5) % 1); return [null, B(33 + w, 56, 3.4, 11, 0, {o: floor(t * 3) % 2 ? 1 : 0.35}), B(30 + w / 2, 56, w, 4.6), B(50, 43, 40, 4.6, 0, {o: 0.55})]; },
  alerting: t => { const k = 1 + 0.15 * max(0, sin(t * 7)); return [B(50, 45, 7 * k, 19 * k), B(50, 63, 7 * k, 7 * k)]; },
  bouncing: t => { const h = abs(sin(t * 4)), low = max(0, 1 - h * 4); return [null, null, B(50, 66, 26, 3.5, 0, {o: 0.5}), null, B(50, 59 - 20 * h, 9 + 3 * low, 9 - 3 * low)]; },
  // The eyes slide together into a line, which shrinks to a dim dot.
  'powering-down': (t, progress, since) => since < 0.7 ? [B(50, 50, 36, 3)] : [B(50, 50, 5, 5, 0, {o: 0.45 + 0.25 * sin(t * 1.6)})],
};
// Where a dot that is not needed hides: in its eye, or in the other one.
const ANCHOR = [1, 0, 0, 1, 1];

class Dots extends Matrix {
  constructor(options) {
    super(options);
    this.morphs = true;
  }
  faceLayout(ink, node) {
    this.blobs = Array.from({length: BLOBS}, () => ({x: 50, y: 50, w: 0, h: 0, a: 0, o: 0, vx: 0, vy: 0, vw: 0, vh: 0, va: 0, fill: null}));
    return [
      ...[-1, 1].map(() => node('tile', 'ellipse', {rx: 4.6, ry: 2.6, fill: BLUSH, opacity: 0})),
      ...Array.from({length: BLOBS}, () => node('tile', 'rect', {fill: ink.dark})),
    ];
  }
  /** As the matrix's, and the dots scatter. */
  poke(action, options) {
    super.poke(action, options);
    for (const b of this.blobs) { b.vx += (this.rng() - 0.5) * 360; b.vy += (this.rng() - 0.5) * 360; }
    return this;
  }
  /** Where each dot is heading this frame. */
  targets(yaw, pitch, facing) {
    const p = this.p, T = new Array(BLOBS).fill(null);
    let face = false, ox = 0, oy = 0;
    if (facing) {
      const screen = !this.forced && SCREENS[this.state]?.(this.t, this.progress, this.since);
      // The screen tables are drawn small and scaled up about the centre.
      if (screen) screen.forEach((q, i) => { if (q && i < BLOBS) T[i] = {...q, x: 50 + (q.x - 50) * SCREEN, y: 50 + (q.y - 50) * SCREEN, w: q.w * SCREEN, h: q.h * SCREEN}; });
      else {
        face = true;
        // Positive yaw turns the face to the viewer's left, negative pitch tilts it up.
        ox = clamp((-sin(yaw) * 1.5 + this.gx * 5) * 7, -8, 8); oy = clamp((pitch * 1.6 + this.gy * 5) * 6, -6, 6);
        // The face tables are drawn small and scaled up, more so on small avatars; a blink squeezes the eyes about their centres.
        const E = EYE[this.eyes] || EYE.bar, k = FEATURE * (this.size < 40 ? 1.1 : 1), shut = 0.12 + 0.88 * p.open;
        const look = FACES[this.shown] || FACES.neutral;
        for (const side of [-1, 1]) look(E, this.t, side).forEach((q, j) => {
          if (!q || j > 1) return;
          const flat = abs(q.a) < 10;
          T[j * 2 + (side < 0 ? 0 : 1)] = {...q, x: 50 + side * (EX + q.x * k) + ox, y: EY + oy + q.y * k * shut, w: q.w * k, h: flat ? max(2.2, q.h * k * shut) : q.h * k, a: side > 0 ? q.a : -q.a};
        });
        const mouth = MOUTHS[this.shown];
        if (mouth) T[4] = {...mouth, x: 50 + ox + mouth.x, y: 50 + oy + mouth.y * k, w: mouth.w * k, h: mouth.h * k};
      }
    }
    const shown = T.slice();
    T.forEach((target, i) => {
      if (target) return;
      const home = shown[ANCHOR[i]] || shown[0] || shown[1] || shown[4];
      T[i] = home ? {x: home.x, y: home.y, w: 3, h: 3, a: home.a, o: 0} : {x: 50, y: 50, w: 3, h: 3, a: 0, o: 0};
    });
    return {T, face, ox, oy};
  }
  drawFace(nodes, n, {dt, ink, dim, yaw, pitch, facing}) {
    const {T, face, ox, oy} = this.targets(yaw, pitch, facing);
    const steps = dt === null ? 0 : max(1, ceil(dt / 0.0167 - 1e-6)), h = steps ? dt / steps : 0;
    this.blobs.forEach((b, i) => {
      const t = T[i];
      // A capsule looks the same half a turn round, so it always takes the shorter way.
      b.a -= 180 * round(b.a / 180);
      let ta = t.a - b.a; ta = b.a + ta - 180 * round(ta / 180);
      if (!steps) Object.assign(b, {x: t.x, y: t.y, w: t.w, h: t.h, a: ta, o: t.o, vx: 0, vy: 0, vw: 0, vh: 0, va: 0});
      else for (let s = 0; s < steps; s++) {
        b.vx += (-STIFF * (b.x - t.x) - DAMP * b.vx) * h; b.x += b.vx * h;
        b.vy += (-STIFF * (b.y - t.y) - DAMP * b.vy) * h; b.y += b.vy * h;
        b.vw += (-STIFF * (b.w - t.w) - DAMP * b.vw) * h; b.w += b.vw * h;
        b.vh += (-STIFF * (b.h - t.h) - DAMP * b.vh) * h; b.h += b.vh * h;
        b.va += (-STIFF * (b.a - ta) - DAMP * b.va) * h; b.a += b.va * h;
        b.o = ease(b.o, t.o, h, 14);
      }
      b.fill = t.fill || null;
    });
    const fade = 0.35 + 0.65 * dim, blush = face ? 0.8 * this.p.blush : 0;
    for (const side of [-1, 1]) Object.assign(nodes[n++], {cx: fixed(50 + side * 21 + ox), cy: fixed(60 + oy), opacity: fixed(blush)});
    for (const b of this.blobs) {
      const w = max(0.5, b.w), hh = max(0.5, b.h);
      Object.assign(nodes[n++], {x: fixed(b.x - w / 2), y: fixed(b.y - hh / 2), width: fixed(w), height: fixed(hh), rx: fixed(min(w, hh) / 2),
        transform: `rotate(${fixed(b.a)} ${fixed(b.x)} ${fixed(b.y)})`, opacity: fixed(clamp(b.o, 0, 1) * fade), fill: b.fill || ink.dark});
    }
    return n;
  }
}

/** A live dots model. Options as createMatrix's: identity, hue, chroma, light, dots, edge, shape, eyes, state, progress, size, emphasized. */
export const createDots = options => new Dots(options);
