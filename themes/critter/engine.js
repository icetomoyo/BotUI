// The pixel critter theme's model: a little pixel-art creature, with the matrix theme's face.
//
// The body is a block of square pixels with ears (cat, bear, bunny, or an
// antenna: that is the shape) and two feet. The face is the matrix theme's 5x5
// screen, every expression and every signal, drawn as pixels on the body. It
// walks in place while it works, sits down when it is tired or stuck, a cat
// twitches an ear, a bunny's ears flop when it is sad, an antenna blinks while
// it thinks.
//
// Everything else (motion, marks, particles, halo, handling) is the matrix
// model's. Pure, like it: no DOM, no clock, no Math.random.
// Sketched in avatar-lab as direction J (像素生物), made a theme on 2026-11-28.

import {Matrix} from '../matrix/engine.js';
import {ease} from '../../core/core.js';

const {max, floor} = Math;
const fixed = v => v.toFixed(2);
// A 9 x 11 grid: ears in rows 0-2, the body in rows 3-9, feet in row 10; the face's 5x5 sits at columns 2-6, rows 4-8.
const CELL = 7.6, COLS = 9, X0 = 50 - COLS / 2 * CELL, Y0 = 50 - 5.5 * CELL, FACE = [2, 4], SEAM = 0.35, BLUSH = 'oklch(0.74 0.17 15)';

const BODY = [];
for (let r = 3; r <= 9; r++) for (let c = 0; c < COLS; c++) if (!((r === 3 || r === 9) && (c === 0 || c === COLS - 1))) BODY.push([c, r]);

/** The ears: (t, mood) -> pixels [col, row]. */
const EARS = {
  cat: (t, mood) => { const twitch = !mood.down && t % 4.3 < 0.18; return [[twitch ? 0 : 1, 1], [7, 1], [1, 2], [2, 2], [6, 2], [7, 2]]; },
  bear: () => [[1, 1], [2, 1], [6, 1], [7, 1], [0, 2], [1, 2], [2, 2], [6, 2], [7, 2], [8, 2]],
  bunny: (t, mood) => mood.down ? [[0, 2], [1, 2], [2, 2], [6, 2], [7, 2], [8, 2]] : [[2, 0], [6, 0], [2, 1], [6, 1], [2, 2], [6, 2]],
  antenna: () => [[4, 1], [4, 2]],
};
export const critterShapes = Object.freeze(Object.keys(EARS));
/** The critters, in the same form as the solids' SHAPES. */
export const SHAPES = [
  {name: 'cat', zh: '猫耳', group: 'critter'},
  {name: 'bear', zh: '熊耳', group: 'critter'},
  {name: 'bunny', zh: '兔耳', group: 'critter'},
  {name: 'antenna', zh: '天线', group: 'critter'},
];
export const GROUPS = {critter: '像素生物'};

// States it sits down in (feet tucked, a row lower), and states it walks in place.
const SIT = new Set(['sleeping', 'blocked', 'drowsy', 'bored', 'powering-down', 'sad', 'error']);
const WALK = new Set(['working', 'running', 'coding', 'controlling', 'sending', 'receiving', 'uploading', 'searching']);
const DOWN = new Set(['sleeping', 'blocked', 'drowsy', 'sad', 'error', 'powering-down', 'scared']);
const THINK = new Set(['thinking', 'computing', 'loading', 'orbit', 'radar', 'listening']);

// Pixels as one path: each row's runs as rectangles, a little overlap so no seam shows between them.
function pixels(cells, dy, grow = 0) {
  const rows = new Map();
  for (const [c, r] of cells) { if (!rows.has(r)) rows.set(r, new Set()); rows.get(r).add(c); }
  let d = '';
  for (const [r, set] of rows) {
    const cols = [...set].sort((a, b) => a - b);
    for (let i = 0; i < cols.length;) {
      let j = i; while (j + 1 < cols.length && cols[j + 1] === cols[j] + 1) j++;
      const x = X0 + cols[i] * CELL - grow, y = Y0 + r * CELL + dy - grow, w = (cols[j] - cols[i] + 1) * CELL + 2 * grow, h = CELL + SEAM + 2 * grow;
      d += `M${fixed(x)},${fixed(y)}h${fixed(w)}v${fixed(h)}h${fixed(-w)}Z`;
      i = j + 1;
    }
  }
  return d;
}

class Critter extends Matrix {
  static shapes = critterShapes;
  tileLayout(ink) {
    this.sit = 0;
    const node = (tag, attrs) => ({layer: 'tile', tag, attrs, parent: null});
    return [node('path', {fill: ink.edge, display: 'none'}), node('path', {fill: ink.body}), node('rect', {width: CELL, height: CELL, fill: ink.bright, display: 'none'})];
  }
  /** Which mood the body is in: {down (ears flop), sit, walk, think}. */
  mood() {
    const state = this.forced ? 'idle' : this.state;
    return {down: DOWN.has(state), sit: SIT.has(state), walk: WALK.has(state), think: THINK.has(state)};
  }
  drawTile(nodes, n, {dt, ink, dim}) {
    const mood = this.mood();
    this.sit = dt === null ? +mood.sit : ease(this.sit, +mood.sit, dt, 8);
    const dy = this.sit * CELL * 0.8;
    // Feet: two pixels each; walking lifts one and then the other; sitting tucks them under.
    let feet = [[1, 10], [2, 10], [6, 10], [7, 10]];
    if (this.sit > 0.5) feet = [];
    else if (mood.walk) feet = floor(this.t * 6) % 2 ? [[1, 10], [2, 10], [6, 9.6], [7, 9.6]] : [[1, 9.6], [2, 9.6], [6, 10], [7, 10]];
    const ears = EARS[this.shape](this.t, mood), body = [...BODY, ...ears, ...feet];
    const [edge, fill, bulb] = [nodes[n++], nodes[n++], nodes[n++]];
    if (ink.edge === 'none') edge.display = 'none';
    else Object.assign(edge, {display: 'inline', d: pixels(body, dy, 0.9), fill: ink.edge});
    Object.assign(fill, {d: pixels(body, dy), fill: ink.body});
    // The antenna's bulb blinks while it thinks.
    if (this.shape !== 'antenna') bulb.display = 'none';
    else {
      const on = mood.think ? floor(this.t * 3) % 2 : 1;
      Object.assign(bulb, {display: 'inline', x: fixed(X0 + 4 * CELL), y: fixed(Y0 + dy), fill: on ? ink.bright : ink.accent, opacity: fixed(0.5 + 0.5 * dim)});
    }
    return n;
  }
  faceLayout(ink, node) {
    return Array.from({length: 25}, () => node('tile', 'rect', {width: fixed(CELL + SEAM), height: fixed(CELL + SEAM), fill: ink.dark, opacity: 0}));
  }
  drawFace(nodes, n, {dt, dim, ink, yaw, pitch, facing}) {
    const {on, blush} = this.lit(yaw, pitch, facing), dy = this.sit * CELL * 0.8;
    for (let i = 0; i < 25; i++) {
      this.level[i] = dt === null ? on[i] : ease(this.level[i], on[i], dt, 26);
      const c = i % 5 + FACE[0], r = floor(i / 5) + FACE[1];
      Object.assign(nodes[n++], {x: fixed(X0 + c * CELL), y: fixed(Y0 + r * CELL + dy), opacity: fixed(max(0, this.level[i]) * dim), fill: blush[i] ? BLUSH : ink.dark});
    }
    return n;
  }
}

/** A critter model. Options as createMatrix's, with `shape` one of critterShapes: identity, hue, chroma, light, dots, edge, shape, eyes, state, progress, size, emphasized. */
export const createCritter = options => new Critter(options);
