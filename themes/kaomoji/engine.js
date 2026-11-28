// The typed face theme's model: a face made of text, on the matrix theme's tile.
//
// Every expression is three or four typed characters (o_o, ^_^, >_<), so a chat
// Bot's face is written in the same medium as its replies. A new face is typed
// behind a blink: the line folds shut, the text changes, it opens again. Signal
// states are text too: a rolling ellipsis, a percentage, arrows that advance.
//
// Everything else (tile, motion, marks, particles, halo, handling) is the matrix
// model's; this file only draws the face. Pure, like it: no DOM, no clock, no
// Math.random, so the same Bot and the same inputs always give the same frames.
// Sketched in avatar-lab as direction K (字符脸), made a theme on 2026-11-28.

import {Matrix} from '../matrix/engine.js';
import {clamp} from '../../core/core.js';

const {sin, abs, max, min, floor, round} = Math;
const fixed = v => v.toFixed(2);
const FONT = "ui-monospace, 'Cascadia Mono', 'SF Mono', Menlo, Consolas, 'DejaVu Sans Mono', monospace";
const HEART = 'oklch(0.6 0.22 15)', BLUSH = 'oklch(0.74 0.17 15)';
// Spaces would collapse; a no-break space holds its place.
const keep = text => text.replace(/ /g, ' ');
const frame = (t, rate, list) => list[floor(t * rate) % list.length];

/** The eye character for each of the solids' eye styles: dot (圆点), bar (竖条), tall (长条). */
const EYE = {dot: '•', bar: 'o', tall: '0'};
export const kaomojiEyes = Object.freeze(Object.keys(EYE));

/** The 21 expressions: (eye character, t) -> text, or {text, fill}. */
export const FACES = {
  neutral: e => `${e}_${e}`,
  wide: () => 'O_O',
  happy: () => '^_^',
  closed: () => '-_-',
  sleep: () => 'u_u',
  squint: () => '>_<',
  sad: () => ';_;',
  focus: () => 'ò_ó',
  angry: () => 'ÒдÓ',
  calm: () => '˘‿˘',
  sleepy: () => '=_=',
  shy: e => `${e}//${e}`,
  inspecting: e => `${e}_O`,
  confused: () => '?_?',
  wink: () => '^_~',
  skeptic: () => '¬_¬',
  cross: () => 'x_x',
  surprised: () => '°o°',
  dizzy: (e, t) => frame(t, 5, ['@_@', '@_@', '6_9']),
  love: () => ({text: '♥_♥', fill: HEART}),
  sparkle: (e, t) => frame(t, 3.5, ['*_*', '+_+']),
};
// Expressions whose eyes are already shut, so a blink leaves them alone.
const SHUT = new Set(['closed', 'sleep', 'sleepy', 'happy', 'calm', 'cross']);

/** What the screen types instead of a face: (eye, t, progress, since) -> text or {text, y, scale, opacity}, or null for the face. */
export const SCREENS = {
  thinking: (e, t) => frame(t, 4.5, ['•  ', '•• ', '•••', ' ••', '  •']),
  streaming: (e, t) => frame(t, 8, [`${e}_${e}`, `${e}o${e}`, `${e}O${e}`, `${e}o${e}`]),
  finished: () => '^o^',
  orbit: (e, t) => `(${frame(t, 8, ['|', '/', '-', '\\'])})`,
  radar: (e, t) => frame(t, 3, [' • ', '(•)', '((•))']),
  progress: (e, t, progress) => round(clamp(progress ?? (t * 0.22) % 1, 0, 1) * 100) + '%',
  loading: (e, t) => frame(t, 5, ['o··', '·o·', '··o', '·o·']),
  spawning: (e, t, progress, since) => since >= 1.2 ? null : ['_', `${e}_`, `${e}_${e}`][min(2, floor(since * 2.6))],
  dictating: (e, t) => frame(t, 6, [`${e}-${e}`, `${e}~${e}`, `${e}=${e}`, `${e}~${e}`]),
  sending: (e, t) => frame(t, 4, ['>  ', '>> ', '>>>', ' >>', '  >']),
  receiving: (e, t) => frame(t, 4, ['  <', ' <<', '<<<', '<< ', '<  ']),
  uploading: (e, t) => { const u = (t * 1.5) % 1; return {text: '^^^', y: 4 - 9 * u, opacity: 1 - 0.7 * u}; },
  writing: (e, t) => 'abc'.slice(0, min(3, floor((t * 3) % 5))) + (floor(t * 3.4) % 2 ? '_' : ' '),
  alerting: (e, t) => ({text: '(!)', scale: 1 + 0.12 * max(0, sin(t * 7))}),
  bouncing: (e, t) => ({text: e, y: 6 - 18 * abs(sin(t * 4))}),
  'powering-down': (e, t, progress, since) => since < 0.5 ? '-_-' : since < 1 ? '._.' : {text: '.', opacity: 0.45 + 0.25 * sin(t * 1.6)},
};

class Kaomoji extends Matrix {
  faceLayout(ink, node) {
    return [
      ...[-1, 1].map(() => node('tile', 'ellipse', {rx: 5.5, ry: 3, fill: BLUSH, opacity: 0})),
      node('tile', 'text', {x: 0, y: 0, 'text-anchor': 'middle', 'dominant-baseline': 'central', 'font-family': FONT, 'font-weight': 700, fill: ink.dark, text: ''}),
    ];
  }
  /** What to type this frame: {text, fill, y, scale, opacity, face}. */
  typing(facing) {
    if (!facing) return {text: ''};
    const e = EYE[this.eyes] || EYE.bar;
    const screen = !this.forced && SCREENS[this.state]?.(e, this.t, this.progress, this.since);
    if (screen) return typeof screen === 'string' ? {text: screen} : screen;
    let name = this.shown;
    // Halfway through a blink the eyes are shut.
    if (this.p.open < 0.45 && !SHUT.has(name)) name = 'closed';
    const look = (FACES[name] || FACES.neutral)(e, this.t);
    return {face: true, ...(typeof look === 'string' ? {text: look} : look)};
  }
  drawFace(nodes, n, {ink, dim, yaw, pitch, facing}) {
    const p = this.p, typed = this.typing(facing);
    // The face follows the gaze across the screen; a blink folds the line flat and opens it again.
    const ox = typed.face ? clamp((-sin(yaw) * 1.5 + this.gx * 5) * 7, -8, 8) : 0, oy = typed.face ? clamp((pitch * 1.6 + this.gy * 5) * 5, -5, 5) : 0;
    const text = keep(typed.text || ''), length = [...text].length;
    const size = min(33, 105 / max(3, length)) * (this.size < 40 ? 1.12 : 1) * (typed.scale || 1);
    const fold = typed.face ? 0.3 + 0.7 * abs(p.open * 2 - 1) : 1;
    const blush = typed.face ? 0.8 * p.blush : 0;
    for (const side of [-1, 1]) Object.assign(nodes[n++], {cx: fixed(50 + side * 24 + ox), cy: fixed(62 + oy), opacity: fixed(blush)});
    Object.assign(nodes[n++], {text, 'font-size': fixed(size), fill: typed.fill || ink.dark, opacity: fixed((typed.opacity ?? 1) * (0.35 + 0.65 * dim)),
      transform: `translate(${fixed(50 + ox)} ${fixed(50 + oy + (typed.y || 0))}) scale(1 ${fixed(fold)})`});
    return n;
  }
}

/** A typed face model. Options as createMatrix's: identity, hue, chroma, light, dots, edge, shape, eyes, state, progress, size, emphasized. */
export const createKaomoji = options => new Kaomoji(options);
