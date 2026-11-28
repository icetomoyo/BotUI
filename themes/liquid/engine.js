// The liquid theme's model: the matrix theme's tile as a glass, filled with the Bot's colour.
//
// No eyes: the surface of the liquid is the face. It smiles (the edges climb the
// glass), droops when sad, boils when angry, lies flat and low when asleep. The
// liquid stays level as the glass tilts, and sloshes behind when it jumps or
// spins. Bubbles rise while it works; progress is how full it is.
//
// Everything else (outline, motion, marks, particles, halo, handling) is the
// matrix model's. Pure, like it: no DOM, no clock, no Math.random. The one
// exception is a counter in the clip id, so two glasses on a page never share one.
// Sketched in avatar-lab as direction U (液面), made a theme on 2026-11-28.

import {Matrix} from '../matrix/engine.js';
import {TAU, ease, clamp} from '../../core/core.js';

const {sin, cos, tan, abs, max, min, floor} = Math;
const fixed = v => v.toFixed(2);
const TOP = 12, BOTTOM = 88, LEFT = 10, RIGHT = 90, COLS = 24, BUBBLES = 7, SLOSH = 60, SLOSH_DAMP = 3.2;
const HEART = 15;
let made = 0;

/** The eye styles become the bubbles: dot (圆点) a few big ones, bar (竖条) medium, tall (长条) many small. */
const FIZZ = {dot: {r: 3.2, n: 4}, bar: {r: 2.3, n: 6}, tall: {r: 1.6, n: 7}};
export const liquidEyes = Object.freeze(Object.keys(FIZZ));

// ---- the face: the surface ----
// curve: + smiles (the edges climb), - droops. wave: ripple height. chop: how fast and broken the ripples are.
// tilt: a lean of the surface. boil: extra bubbles. lean: a hue the colour leans toward.
const S = (curve = 0, wave = 0.6, extra) => ({curve, wave, chop: 1, tilt: 0, boil: 0, ...extra});
/** The 21 expressions, each a way the surface sits: (t) -> {curve, wave, chop, tilt, boil, lean}. */
export const FACES = {
  neutral: () => S(),
  wide: () => S(0, 2.2, {chop: 1.4}),
  happy: () => S(20, 0.8),
  closed: () => S(0, 0.2),
  sleep: () => S(-3, 0.15, {chop: 0.4}),
  squint: () => S(13, 1.6, {chop: 1.8}),
  sad: () => S(-17, 0.3, {chop: 0.5, lean: 250}),
  focus: () => S(0, 0.1),
  angry: () => S(-6, 2.6, {chop: 2.6, boil: 1, lean: 25}),
  calm: () => S(8, 0.3, {chop: 0.5}),
  sleepy: () => S(0, 0.2, {chop: 0.4}),
  shy: () => S(7, 0.5, {lean: HEART}),
  inspecting: () => S(0, 0.4, {tilt: 0.16}),
  confused: t => S(0, 1, {tilt: 0.14 * sin(t * 2.4)}),
  wink: () => S(13, 0.6, {tilt: -0.1}),
  skeptic: () => S(-3, 0.3, {tilt: 0.2}),
  cross: () => S(-2, 1.8, {chop: 3}),
  surprised: () => S(0, 3.4, {chop: 1.6}),
  dizzy: t => S(0, 1.8, {tilt: 0.24 * sin(t * 3.3)}),
  love: () => S(15, 0.8, {boil: 0.6, lean: HEART}),
  sparkle: () => S(15, 1.2, {boil: 1}),
};

// ---- the states: how full, and how lively ----
// level: 0 empty .. 1 full (null keeps the default). bubbles: 0..1. speed: of the ripples.
const M = (level, bubbles = 0, speed = 1, extra) => ({level, bubbles, speed, ...extra});
const WORK = M(0.58, 0.8, 1.5);
export const MOODS = {
  idle: M(0.56, 0.15, 0.8), listening: M(0.6, 0.2, 1),
  thinking: M(0.58, 0.6, 1.2, {swirl: 1}), searching: WORK, reading: WORK, working: WORK, coding: WORK, running: M(0.58, 0.9, 2.2), computing: M(0.58, 1, 1.8), controlling: WORK,
  streaming: M(0.6, 0.5, 2.4), writing: M(0.6, 0.5, 1.6), dictating: M(0.6, 0.4, 2),
  loading: M(0.56, 0.3, 1.2, {pump: 1}), orbit: M(0.58, 0.6, 1.4, {swirl: 1}), radar: M(0.58, 0.4, 1.2, {swirl: 1}),
  progress: M(null, 0.5, 1.2, {fill: 1}), spawning: M(null, 0.6, 1.4, {grow: 1}),
  sending: M(0.56, 0.3, 1.6, {flow: 1}), receiving: M(0.56, 0.3, 1.6, {flow: -1}), uploading: M(0.56, 1, 1.6, {rise: 1}),
  finished: M(0.66, 0.7, 1.2), approving: M(0.64, 0.4, 1), proud: M(0.66, 0.3, 1),
  excited: M(0.7, 1, 2), celebrating: M(0.72, 1, 2.2), laughing: M(0.66, 0.8, 2.4), happy: M(0.64, 0.5, 1.3), playful: M(0.62, 0.5, 1.6),
  angry: M(0.6, 1, 2.4), error: M(0.42, 0, 0.6, {lean: 25}), alerting: M(0.6, 0.6, 2.2, {lean: 45}),
  sad: M(0.38, 0, 0.5), scared: M(0.46, 0.2, 2.6), blocked: M(0.4, 0, 0.3),
  sleeping: M(0.34, 0, 0.35), drowsy: M(0.42, 0, 0.5), bored: M(0.4, 0, 0.5),
  'powering-down': M(0.2, 0, 0.2, {drain: 1}), loving: M(0.62, 0.6, 1, {lean: HEART}),
};
const IDLE = MOODS.idle;
const pseudo = i => { const s = sin(i * 12.9898 + 78.233) * 43758.5453; return s - floor(s); };

class Liquid extends Matrix {
  tileLayout(ink, node) {
    const [outline] = super.tileLayout(ink, node), id = `botui-liquid-${++made}-clip`;
    this.fluid = {level: IDLE.level, slope: 0, vslope: 0, curve: 0, wave: 0.6, chop: 1, tilt: 0, boil: 0, bubbles: 0.15, speed: 0.8, mix: 0, lean: null, phase: this.rng() * 10, rise: this.rng() * 10, splash: 0};
    this.lastRoll = 0;
    const defs = node('tile', 'defs'), clip = node('tile', 'clipPath', {id}, defs), inside = node('tile', 'g', {'clip-path': `url(#${id})`});
    return [
      defs, clip, node('tile', 'path', {d: outline.attrs.d}, clip),
      // The glass, the back of the liquid, the liquid, the bright line of its surface, the bubbles, a glint on the glass.
      {...outline, attrs: {...outline.attrs, 'stroke-width': 2.2}}, inside,
      node('tile', 'path', {}, inside), node('tile', 'path', {}, inside),
      node('tile', 'path', {fill: 'none', 'stroke-linecap': 'round', 'stroke-width': 2.2}, inside),
      ...Array.from({length: BUBBLES}, () => node('tile', 'circle', {fill: 'none', 'stroke-width': 1.3}, inside)),
      node('tile', 'path', {fill: 'none', stroke: '#fff', 'stroke-linecap': 'round', 'stroke-width': 3, d: 'M24,34Q27,24 36,20'}),
    ];
  }
  /** Where the fluid is heading this frame: the state's mood with the expression's surface on top. */
  want() {
    const mood = (!this.forced && MOODS[this.state]) || IDLE, face = (FACES[this.shown] || FACES.neutral)(this.t);
    let level = mood.level ?? IDLE.level;
    if (mood.fill) level = 0.08 + 0.84 * clamp(this.progress ?? (this.t * 0.22) % 1, 0, 1);
    if (mood.grow) level = 0.56 * clamp(this.since / 1.2, 0, 1);
    if (mood.drain) level = max(0.06, 0.56 - this.since * 0.4);
    if (mood.pump) level += 0.1 * sin(this.t * 3);
    return {...face, level, bubbles: clamp(mood.bubbles + face.boil * 0.6, 0, 1), speed: mood.speed * face.chop, lean: face.lean ?? mood.lean ?? null, mood};
  }
  drawTile(nodes, n, {dt, ink, dim}) {
    const want = this.want(), f = this.fluid, tone = this.tone, p = this.p, roll = p.roll + this.g.roll;
    if (dt === null) {
      Object.assign(f, {level: want.level, curve: want.curve, wave: want.wave, chop: want.chop, tilt: want.tilt, bubbles: want.bubbles, speed: want.speed, slope: 0, vslope: 0, splash: 0});
      f.lean = want.lean; f.mix = want.lean == null ? 0 : 1; this.lastRoll = roll;
    } else {
      f.level = ease(f.level, want.level, dt, 2.5);
      for (const key of ['curve', 'wave', 'chop', 'tilt', 'bubbles', 'speed']) f[key] = ease(f[key], want[key], dt, 4);
      if (want.lean != null) f.lean = want.lean;
      f.mix = ease(f.mix, want.lean == null ? 0 : 1, dt, 3);
      // The surface lags the glass: a spring on its slope, kicked by turning and by hops; it settles level.
      const turned = roll - this.lastRoll; this.lastRoll = roll;
      f.vslope += turned * 4 + (-SLOSH * f.slope - SLOSH_DAMP * f.vslope) * dt; f.slope = clamp(f.slope + f.vslope * dt, -0.5, 0.5);
      f.splash = ease(f.splash, 0, dt, 1.6) + abs(this.vel.lift) * dt * 0.02 + abs(this.omega) * dt * 0.004;
      f.phase += dt * f.speed * 3; f.rise += dt * (0.25 + 0.5 * f.speed);
    }
    n += 3;
    // The glass: pale and tinted; the liquid: the Bot's colour, deeper behind.
    const hue = (tone.hue + (((f.lean ?? tone.hue) - tone.hue + 540) % 360 - 180) * f.mix + 360) % 360;
    const chroma = (tone.chroma ?? 0.15) * (0.7 + 0.3 * p.sat), light = tone.light ?? 0.74;
    Object.assign(nodes[n++], {fill: `oklch(${min(0.97, light + 0.2).toFixed(3)} ${(chroma * 0.18).toFixed(3)} ${tone.hue})`, stroke: tone.edge ?? `oklch(${(light - 0.1).toFixed(3)} ${(chroma * 0.8).toFixed(3)} ${tone.hue})`});
    n++;
    // The surface, in the glass's own frame: level, minus the glass's roll so it stays level, plus slosh, the face, ripples.
    const base = BOTTOM - f.level * (BOTTOM - TOP), slope = tan(clamp(-roll / 2 + f.slope + f.tilt, -0.9, 0.9)), blink = (1 - p.open) * 1.6;
    const wave = f.wave + blink + min(6, f.splash * 40);
    const surface = (x, shift = 0) => {
      const u = (x - 50) / 40;
      return base + slope * (x - 50) - f.curve * (u * u - 0.33) + wave * (0.65 * sin(u * 5.2 + f.phase + shift) + 0.35 * sin(u * 11 - f.phase * 1.7 + shift * 2));
    };
    const edge = (shift, lift) => {
      let d = '';
      for (let i = 0; i <= COLS; i++) { const x = LEFT + (RIGHT - LEFT) * i / COLS; d += (i ? 'L' : 'M') + fixed(x) + ',' + fixed(clamp(surface(x, shift) - lift, 2, 98)); }
      return d;
    };
    const fillUnder = d => d + `L${RIGHT + 8},${BOTTOM + 14}L${LEFT - 8},${BOTTOM + 14}Z`;
    Object.assign(nodes[n++], {d: fillUnder(edge(2.1, 2)), fill: `oklch(${max(0.3, light - 0.14).toFixed(3)} ${(chroma * 1.1).toFixed(3)} ${hue.toFixed(1)})`, opacity: fixed(0.9 * dim + 0.1)});
    const top = edge(0, 0);
    Object.assign(nodes[n++], {d: fillUnder(top), fill: `oklch(${light.toFixed(3)} ${chroma.toFixed(3)} ${hue.toFixed(1)})`});
    Object.assign(nodes[n++], {d: top, stroke: `oklch(${min(0.96, light + 0.14).toFixed(3)} ${(chroma * 0.7).toFixed(3)} ${hue.toFixed(1)})`, opacity: fixed(0.8 * dim)});
    // Bubbles rise from the bottom and burst at the surface.
    const fizz = FIZZ[this.eyes] || FIZZ.bar, shown = f.bubbles * fizz.n;
    for (let i = 0; i < BUBBLES; i++) {
      const node = nodes[n++], seen = clamp(shown - i, 0, 1);
      if (i >= fizz.n || seen <= 0.01) { Object.assign(node, {r: 0, opacity: 0}); continue; }
      const u = (f.rise * (0.8 + 0.5 * pseudo(i)) + pseudo(i + 9)) % 1;
      let x = 22 + 56 * pseudo(i + 3) + 2.5 * sin(f.rise * 6 + i);
      if (want.mood.swirl) x = 50 + 22 * cos(f.rise * 3 + i * TAU / fizz.n);
      if (want.mood.flow) x = 50 + want.mood.flow * (-28 + 56 * ((u + pseudo(i)) % 1));
      const y = BOTTOM - 4 - u * (BOTTOM - 4 - surface(x)), r = fizz.r * (0.7 + 0.5 * pseudo(i + 5)) * (0.6 + 0.4 * u);
      Object.assign(node, {cx: fixed(x), cy: fixed(y), r: fixed(r), stroke: `oklch(${min(0.97, light + 0.18).toFixed(3)} ${(chroma * 0.5).toFixed(3)} ${hue.toFixed(1)})`, opacity: fixed(seen * min(1, (1 - u) * 6) * dim)});
    }
    Object.assign(nodes[n++], {opacity: fixed(0.55 * dim)});
    return n;
  }
  faceLayout() { return []; }
  drawFace(nodes, n) { return n; }
}

/** A liquid model. Options as createMatrix's: identity, hue, chroma, light, dots, edge, shape, eyes, state, progress, size, emphasized. */
export const createLiquid = options => new Liquid(options);
