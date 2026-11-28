// The aura theme's model: a glowing orb with the solids' eyes, on the matrix theme's tile.
//
// Inside the tile, three soft blobs of light in neighbouring hues drift around
// each other. The state sets their mood: they swirl fast while it works, slow
// down as it gets sleepy, run warm when it is angry, cool when it is sad, and
// spread apart when it celebrates. In front, two eyes drawn exactly like the
// solids' (every expression, every eye style), a mouth while it talks, and a
// ring that fills for progress.
//
// Everything else (outline, motion, marks, particles, halo, handling) is the
// matrix model's. Pure, like it: no DOM, no clock, no Math.random. The one
// exception is a counter in the gradient ids, so two orbs on a page never share one.
// Sketched in avatar-lab as direction AC+ (光晕带眼睛), made a theme on 2026-11-28.

import {Matrix} from '../matrix/engine.js';
import {eyeShape} from '../solids/face.js';
import {EYE_STYLES} from '../../core/identity.js';
import {TAU, ease, clamp} from '../../core/core.js';

const {sin, cos, abs, max, min} = Math;
const fixed = v => v.toFixed(2);
const E = 44, RING = 44, BLOBS = 3, HEART = 'oklch(0.6 0.22 15)', BLUSH = 'oklch(0.74 0.17 15)';
let made = 0;

/** The orb's eyes are the solids': dot (圆点), bar (竖条), tall (长条). */
export const orbEyes = Object.freeze(Object.keys(EYE_STYLES));

// How the light moves in each state: speed of the swirl, how far apart the hues are, a hue to lean toward, brightness.
const CALM = {speed: 0.6, spread: 40, glow: 1};
const BUSY = {speed: 2.2, spread: 50, glow: 1.1};
export const MOODS = {
  idle: CALM, listening: {speed: 0.9, spread: 40, glow: 1.15},
  thinking: BUSY, searching: BUSY, reading: BUSY, working: BUSY, coding: BUSY, running: BUSY, computing: BUSY, controlling: BUSY, loading: BUSY, orbit: BUSY, radar: BUSY, progress: BUSY,
  streaming: {speed: 1.6, spread: 45, glow: 1.15}, writing: {speed: 1.4, spread: 45, glow: 1.05}, dictating: {speed: 1.4, spread: 45, glow: 1.1},
  sending: {speed: 1.8, spread: 45, glow: 1.1}, receiving: {speed: 1.8, spread: 45, glow: 1.1}, uploading: {speed: 1.8, spread: 45, glow: 1.1},
  excited: {speed: 2.6, spread: 90, glow: 1.25}, celebrating: {speed: 2.6, spread: 110, glow: 1.25}, laughing: {speed: 2.2, spread: 80, glow: 1.2}, happy: {speed: 1.2, spread: 70, glow: 1.15},
  finished: {speed: 1, spread: 60, glow: 1.2}, approving: {speed: 1, spread: 60, glow: 1.15}, proud: {speed: 0.9, spread: 60, glow: 1.15},
  angry: {speed: 2.4, spread: 25, glow: 1.1, lean: 25}, error: {speed: 1.2, spread: 20, glow: 0.9, lean: 25}, alerting: {speed: 2, spread: 25, glow: 1.2, lean: 45},
  loving: {speed: 0.9, spread: 30, glow: 1.15, lean: 0}, shy: {speed: 0.7, spread: 30, glow: 1, lean: 10},
  sad: {speed: 0.35, spread: 20, glow: 0.8, lean: 250}, scared: {speed: 2.4, spread: 20, glow: 0.85, lean: 260},
  sleeping: {speed: 0.15, spread: 15, glow: 0.65}, drowsy: {speed: 0.3, spread: 20, glow: 0.8}, bored: {speed: 0.25, spread: 15, glow: 0.8},
  blocked: {speed: 0.2, spread: 10, glow: 0.6}, 'powering-down': {speed: 0.1, spread: 5, glow: 0.45},
};
// States it talks in: the mouth opens and closes.
const TALK = {streaming: 9, dictating: 7, humming: 4, laughing: 11, greeting: 6};

class Orb extends Matrix {
  tileLayout(ink, node) {
    const id = `botui-orb-${++made}`, [outline] = super.tileLayout(ink, node);
    this.ids = {clip: id + '-clip', blob: i => `${id}-b${i}`};
    this.swirl = this.rng() * 10; this.mood = {...CALM, lean: null, mix: 0};
    const defs = node('tile', 'defs'), clip = node('tile', 'clipPath', {id: this.ids.clip}, defs);
    const shape = node('tile', 'path', {d: outline.attrs.d}, clip);
    const grads = Array.from({length: BLOBS}, (_, i) => {
      const grad = node('tile', 'radialGradient', {id: this.ids.blob(i)}, defs);
      return [grad, node('tile', 'stop', {offset: '0'}, grad), node('tile', 'stop', {offset: '0.55'}, grad), node('tile', 'stop', {offset: '1', 'stop-opacity': 0}, grad)];
    }).flat();
    const inside = node('tile', 'g', {'clip-path': `url(#${this.ids.clip})`});
    return [
      defs, clip, shape, ...grads, outline, inside,
      ...Array.from({length: BLOBS}, (_, i) => node('tile', 'circle', {fill: `url(#${this.ids.blob(i)})`}, inside)),
      node('tile', 'ellipse', {fill: '#fff', cx: 38, cy: 30, rx: 11, ry: 6, transform: 'rotate(-30 38 30)'}, inside),
      node('tile', 'path', {fill: 'none', 'stroke-linecap': 'round', 'stroke-width': 3.2, d: ''}),
    ];
  }
  drawTile(nodes, n, {dt, ink, dim}) {
    const want = MOODS[this.state] || CALM, mood = this.mood, tone = this.tone;
    // Ease from one mood to the next; the lean hue blends in and out.
    if (dt === null) Object.assign(mood, want, {lean: want.lean ?? null, mix: want.lean == null ? 0 : 1});
    else {
      for (const key of ['speed', 'spread', 'glow']) mood[key] = ease(mood[key], want[key], dt, 3);
      if (want.lean != null) mood.lean = want.lean;
      mood.mix = ease(mood.mix, want.lean == null ? 0 : 1, dt, 3);
      this.swirl += dt * mood.speed;
    }
    n += 3;
    // The three lights: the Bot's hue and two neighbours, one lighter and one deeper.
    const chroma = max(0.02, tone.chroma ?? 0.15) * (0.7 + 0.3 * this.p.sat), base = tone.light ?? 0.74;
    const lean = mood.lean ?? tone.hue, toward = ((lean - tone.hue + 540) % 360) - 180;
    const hues = [0, -mood.spread, mood.spread].map(d => (tone.hue + toward * mood.mix * 0.85 + d + 360) % 360);
    const lights = [min(0.95, base + 0.13), clamp(base - 0.02, 0.3, 0.9), clamp(base - 0.12, 0.25, 0.85)].map(l => clamp(l * (0.82 + 0.18 * mood.glow), 0.2, 0.96));
    for (let i = 0; i < BLOBS; i++) {
      const colour = `oklch(${lights[i].toFixed(3)} ${(chroma * (i ? 1.25 : 0.9) + 0.02).toFixed(3)} ${hues[i].toFixed(1)})`;
      nodes[n++]; Object.assign(nodes[n++], {'stop-color': colour, 'stop-opacity': fixed(min(1, 0.95 * mood.glow))});
      Object.assign(nodes[n++], {'stop-color': colour, 'stop-opacity': fixed(min(1, 0.55 * mood.glow))}); Object.assign(nodes[n++], {'stop-color': colour});
    }
    Object.assign(nodes[n++], {fill: ink.body, stroke: ink.edge});
    n++;
    for (let i = 0; i < BLOBS; i++) {
      const a = this.swirl * (1 + 0.3 * i) + i * TAU / BLOBS, r = 13 + 4 * sin(this.swirl * 0.7 + i * 2);
      Object.assign(nodes[n++], {cx: fixed(50 + r * cos(a)), cy: fixed(50 + r * 0.85 * sin(a)), r: fixed(26 + 3 * sin(this.swirl * 1.3 + i))});
    }
    Object.assign(nodes[n++], {opacity: fixed(0.2 * dim)});
    // The progress ring, from the top, clockwise.
    const ring = nodes[n++], u = this.state === 'progress' ? clamp(this.progress ?? (this.t * 0.22) % 1, 0, 1) : 0;
    if (u <= 0.001) Object.assign(ring, {d: '', opacity: 0});
    else {
      const a = -TAU / 4 + min(u, 0.9999) * TAU, big = u > 0.5 ? 1 : 0;
      Object.assign(ring, {d: `M50,${50 - RING}A${RING},${RING} 0 ${big},1 ${fixed(50 + RING * cos(a))},${fixed(50 + RING * sin(a))}`, stroke: ink.accent, opacity: 1});
    }
    return n;
  }
  faceLayout(ink, node) {
    return [
      ...[-1, 1].map(() => node('tile', 'ellipse', {rx: 5.5, ry: 3, fill: BLUSH, opacity: 0})),
      ...[-1, 1].map(() => node('tile', 'path', {'stroke-linecap': 'round', 'stroke-linejoin': 'round', fill: 'none', stroke: ink.dark})),
      node('tile', 'ellipse', {fill: ink.dark, rx: 0, ry: 0}),
    ];
  }
  drawFace(nodes, n, {ink, dim, yaw, pitch, facing}) {
    const p = this.p, style = EYE_STYLES[this.eyes] || EYE_STYLES.tall, k = this.size < 40 ? 1.15 : 1;
    const ox = clamp((-sin(yaw) * 1.5 + this.gx * 5) * 7, -9, 9), oy = clamp((pitch * 1.6 + this.gy * 5) * 5, -6, 6), fade = 0.35 + 0.65 * dim;
    for (const side of [-1, 1]) Object.assign(nodes[n++], {cx: fixed(50 + side * 25 + ox), cy: fixed(59 + oy), opacity: fixed(facing ? 0.8 * p.blush : 0)});
    for (const side of [-1, 1]) {
      const node = nodes[n++];
      if (!facing) { Object.assign(node, {d: '', opacity: 0}); continue; }
      const eye = eyeShape(this.shown, side, style, p.open), cx = 50 + side * style.gap * E * k + ox, cy = 47 + oy;
      const d = eye.lines.map(line => line.map(([x, y], i) => (i ? 'L' : 'M') + fixed(cx + x * E * k) + ',' + fixed(cy + y * E * k)).join('') + (eye.fill ? 'Z' : '')).join('');
      const colour = this.shown === 'love' ? HEART : ink.dark;
      Object.assign(node, {d, 'stroke-width': fixed(eye.w * E * k), stroke: colour, fill: eye.fill ? colour : 'none', opacity: fixed(fade)});
    }
    // A mouth only while it talks.
    const talk = !this.forced && facing ? TALK[this.state] : 0, open = talk ? abs(sin(this.t * talk)) * (0.6 + 0.4 * abs(sin(this.t * talk * 0.37))) : 0;
    Object.assign(nodes[n++], {cx: fixed(50 + ox), cy: fixed(62 + oy), rx: fixed(talk ? 4.2 * k : 0), ry: fixed(talk ? 0.8 + 4 * open * k : 0), opacity: fixed(fade)});
    return n;
  }
}

/** An orb model. Options as createMatrix's: identity, hue, chroma, light, dots, edge, shape, eyes, state, progress, size, emphasized. */
export const createOrb = options => new Orb(options);
