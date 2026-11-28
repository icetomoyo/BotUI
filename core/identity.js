// What a Bot looks like in every theme: its colour, its eye style and the
// attribution it carries. A theme adds its own shapes on top, so the same Bot ID
// keeps its colour and eyes whichever theme draws it.

import {hash} from './core.js';

/**
 * Body colours. `chroma`, `base` and `span` default to a saturated mid tone; `eye`
 * overrides the eye colour; `dark` holds what changes on a dark background
 * (without it the colour is simply a little lighter there).
 */
export const COLORS = {
  red: {hue: 25}, orange: {hue: 55}, amber: {hue: 85}, lime: {hue: 120}, green: {hue: 150}, teal: {hue: 175},
  cyan: {hue: 200}, sky: {hue: 235}, blue: {hue: 265}, violet: {hue: 290}, magenta: {hue: 330}, pink: {hue: 0, chroma: 0.13, base: 0.68},
  brown: {hue: 60, chroma: 0.06, base: 0.5, dark: {base: 0.58}}, gray: {hue: 260, chroma: 0.012, base: 0.58, dark: {base: 0.67}},
  black: {hue: 260, chroma: 0.012, base: 0.3, span: 0.15, dark: {base: 0.45, span: 0.17, chroma: 0.02}},
  white: {hue: 260, chroma: 0.006, base: 0.83, span: 0.13, eye: 'oklch(0.3 0.03 260)', dark: {}},
};
/** The colours a Bot ID can be born with: the twelve saturated ones. */
export const BIRTH_COLORS = Object.keys(COLORS).slice(0, 12);
export const HUES = BIRTH_COLORS.map(name => COLORS[name].hue);

/** The eye style a Bot is born with, as the solids draw it. `gap` is half the distance between eyes. */
export const EYE_STYLES = {
  bar: {h: 0.2, w: 0.3, gap: 0.4},
  dot: {h: 0.03, w: 0.42, gap: 0.42},
  tall: {h: 0.27, w: 0.2, gap: 0.34},
};

/** Names from `given` that pass `test`, or all of `all` when none do. */
export const pick = (given, test, all) => { const kept = (given || []).filter(test); return kept.length ? kept : all; };

/**
 * The colour and eye style a Bot ID maps to, the same in every theme. `pool` can
 * limit the choice: {colors, eyes}, each a list of names.
 */
export function bornLook(identity, pool) {
  const h = hash(identity), colors = pick(pool?.colors, name => COLORS[name], BIRTH_COLORS), eyes = pick(pool?.eyes, name => EYE_STYLES[name], Object.keys(EYE_STYLES));
  return {color: colors[(h >>> 8) % colors.length], eyes: eyes[(h >>> 16) % eyes.length]};
}
/** A theme's shape for a Bot ID, from `shapes` (names), honouring pool.shapes. */
export const shapeFor = (identity, shapes, pool) => { const list = pick(pool?.shapes, name => shapes.includes(name), shapes); return list[hash(identity + '/shape') % list.length]; };

// Attribution carried by every avatar: invisibly in the SVG, and as a visible mark from WATERMARK_FROM pixels up.
export const WATERMARK = 'KodaX-AI', WATERMARK_FROM = 48;
export const CREDIT = 'BotUI. Copyright (c) 2026 Wei Zhang (icetomoyo) / KodaX-AI. KodaX-AI BotUI License 1.0. https://github.com/icetomoyo/BotUI';
