// Sketch-quality avatar directions for comparison only. Not the product engine.
// Every direction draws into a 100x100 viewBox and exposes setState / setHue / poke.
(() => {
const NS = 'http://www.w3.org/2000/svg', TAU = Math.PI * 2;
const ease = (cur, target, dt, k = 10) => cur + (target - cur) * (1 - Math.exp(-dt * k));
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
function el(name, attrs, parent) {
  const e = document.createElementNS(NS, name);
  for (const k in attrs) e.setAttribute(k, attrs[k]);
  if (parent) parent.append(e);
  return e;
}
const SIZED = new Set(['r', 'rx', 'ry', 'width', 'height']);
const set = (e, attrs) => { for (const k in attrs) e.setAttribute(k, SIZED.has(k) ? Math.max(0, attrs[k]) : attrs[k]); };
function hash(text) { let h = 2166136261; for (const c of text) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; }

// One rule generates the whole body family: a superformula with m corners and
// pointiness p. m = 0 is a circle.
const SHAPES = {
  squircle: {m: 4, p: 4.5},
  circle: {m: 0},
  tri: {m: 3, p: 3.4, rot: -Math.PI / 2 - Math.PI / 3},
  hex: {m: 6, p: 4},
  penta: {m: 5, p: 3.6, rot: -Math.PI / 2 - Math.PI / 5},
  bean: {m: 4, p: 3, sy: 0.84},
  diamond: {m: 4, p: 3.4, rot: Math.PI / 4},
};
function bodyPath(shape, cx, cy, R, wobble = 0, t = 0) {
  const {m = 0, p = 2, rot = 0, sy = 1} = shape, N = 96;
  const norm = m ? Math.pow(2, 0.5 - 1 / p) : 1;
  let d = '';
  for (let i = 0; i < N; i++) {
    const th = i / N * TAU;
    let r = m ? Math.pow(Math.pow(Math.abs(Math.cos(m * th / 4)), p) + Math.pow(Math.abs(Math.sin(m * th / 4)), p), -1 / p) / norm : 1;
    if (wobble) r *= 1 + wobble * (Math.sin(2 * th + t * 1.3) + Math.sin(3 * th - t * 0.9)) / 2;
    d += (i ? 'L' : 'M') + (cx + Math.cos(th + rot) * r * R).toFixed(2) + ',' + (cy + Math.sin(th + rot) * r * R * sy).toFixed(2);
  }
  return d + 'Z';
}
const paint = hue => ({
  body: `oklch(0.74 0.15 ${hue})`, dark: `oklch(0.25 0.06 ${hue})`,
  mid: `oklch(0.46 0.15 ${hue})`, light: `oklch(0.975 0.03 ${hue})`,
});

const pointer = {x: null, y: null};
addEventListener('pointermove', e => { pointer.x = e.clientX; pointer.y = e.clientY; });
const live = new Set();

class Avatar {
  constructor({size = 36, hue = 265, shape = 'squircle', state = 'idle', identity = 'bot'}) {
    this.size = size; this.hue = hue; this.shape = SHAPES[shape] || SHAPES.squircle; this.state = state;
    this.t = (hash(identity) % 1000) / 100; this.sinceState = 0;
    this.pop = 0; this.popV = 0; this.hop = 0; this.hopV = 0;
    this.look = {x: 0, y: 0}; this.nextBlink = 1 + (hash(identity + 'b') % 300) / 100; this.blink = 0;
    this.host = document.createElement('span'); this.host.className = 'av'; this.host.dataset.state = state;
    this.svg = el('svg', {viewBox: '0 0 100 100', width: size, height: size, 'aria-hidden': 'true'}, this.host);
    this.root = el('g', {}, this.svg);
    this.uid = 'a' + Math.random().toString(36).slice(2);
    this.build(); this.recolor();
    this.host.addEventListener('click', () => this.poke());
    this.rectAge = 99; live.add(this);
  }
  setState(state) {
    if (state === this.state) return;
    this.state = state; this.sinceState = 0; this.host.dataset.state = state; this.popV += 5;
    if (state === 'finished') this.hopV = -150;
  }
  setHue(hue) { this.hue = hue; this.recolor(); }
  poke() { this.popV += 8; this.hopV = -170; }
  tick(dt) {
    this.t += dt; this.sinceState += dt;
    this.popV += (-240 * this.pop - 13 * this.popV) * dt; this.pop += this.popV * dt;
    this.hopV += (-260 * this.hop - 14 * this.hopV) * dt; this.hop += this.hopV * dt;
    // Pointer attention, saturating with distance.
    this.rectAge += dt;
    if (this.rectAge > 0.4) { const r = this.host.getBoundingClientRect(); this.center = {x: r.left + r.width / 2, y: r.top + r.height / 2}; this.rectAge = 0; }
    let lx = 0, ly = 0;
    const focus = window.AvatarLab.attention || pointer;
    if (focus.x !== null) { const dx = focus.x - this.center.x, dy = focus.y - this.center.y, d = Math.hypot(dx, dy); lx = dx / (d + 90); ly = dy / (d + 90); }
    this.look.x = ease(this.look.x, lx, dt, 7); this.look.y = ease(this.look.y, ly, dt, 7);
    // Random blink.
    this.nextBlink -= dt;
    if (this.nextBlink < 0) { this.blink = 0.16; this.nextBlink = 2 + Math.random() * 3.5; }
    this.blink = Math.max(0, this.blink - dt);
    const sag = this.state === 'blocked' ? 0.05 : 0;
    this.sag = ease(this.sag ?? 0, sag, dt, 5);
    const breathe = 0.013 * Math.sin(this.t * 1.9);
    const sx = 1 + this.pop * 0.3 + this.sag * 0.6 + (this.squash || 0), sy = 1 - this.pop * 0.3 - this.sag + breathe - (this.squash || 0);
    this.root.setAttribute('transform', `translate(50 ${96 + Math.min(0, this.hop)}) rotate(${this.look.x * 4}) scale(${sx} ${sy}) translate(-50 -96)`);
    this.draw(dt);
  }
  get blinking() { return this.blink > 0; }
}

// A · 面罩：one visor band, one glint. The band is the status indicator.
class Visor extends Avatar {
  build() {
    this.body = el('path', {d: bodyPath(this.shape, 50, 50, 46)}, this.root);
    this.face = el('g', {}, this.root);
    this.band = el('path', {fill: 'none', 'stroke-linecap': 'round'}, this.face);
    this.glint = el('path', {fill: 'none', 'stroke-linecap': 'round', pathLength: 100}, this.face);
    this.bars = [0, 1, 2, 3, 4].map(() => el('rect', {width: 4.4, rx: 2.2}, this.face));
    this.v = {bend: 0, thick: 20, glint: 1, bars: 0, pos: 0.5, width: 10};
  }
  recolor() {
    const c = paint(this.hue);
    set(this.body, {fill: c.body}); set(this.band, {stroke: c.dark}); set(this.glint, {stroke: c.light});
    for (const bar of this.bars) set(bar, {fill: c.light});
  }
  draw(dt) {
    const v = this.v, t = this.t, s = this.state;
    const target = {
      idle: {bend: 0, thick: 20, glint: 1, bars: 0, pos: 0.5 + this.look.x * 0.42, width: 9},
      thinking: {bend: 0, thick: 20, glint: 1, bars: 0, pos: 0.5 + 0.36 * Math.sin(t * 4.4), width: 9 + 20 * Math.abs(Math.cos(t * 4.4))},
      streaming: {bend: 0, thick: 21, glint: 0, bars: 1, pos: 0.5, width: 9},
      finished: {bend: 9, thick: 12, glint: 0, bars: 0, pos: 0.5, width: 9},
      blocked: {bend: 0, thick: 7, glint: 0.45, bars: 0, pos: 0.5, width: 5},
    }[s];
    const fast = s === 'thinking' ? 30 : 12;
    v.bend = ease(v.bend, target.bend, dt, 12); v.thick = ease(v.thick, target.thick, dt, 14);
    v.glint = ease(v.glint, target.glint, dt, 12); v.bars = ease(v.bars, target.bars, dt, 12);
    v.pos = ease(v.pos, target.pos, dt, fast); v.width = ease(v.width, target.width, dt, fast);
    const thick = v.thick * (this.blinking && s !== 'finished' ? 0.18 : 1);
    const y = 48 - v.bend * 0.5, d = `M27,${y} Q50,${y + v.bend * 2} 73,${y}`;
    this.face.setAttribute('transform', `translate(${this.look.x * 3.5} ${this.look.y * 3.5})`);
    set(this.band, {d, 'stroke-width': thick});
    const start = clamp(v.pos * 100 - v.width / 2, 0, 100 - v.width);
    set(this.glint, {d, 'stroke-width': thick * 0.4, 'stroke-dasharray': `${v.width} 300`, 'stroke-dashoffset': -start, opacity: this.blinking ? 0 : v.glint});
    this.bars.forEach((bar, i) => {
      const h = thick * 0.7 * (0.22 + 0.78 * Math.abs(Math.sin(t * 8.5 + i * 1.7) * Math.cos(t * 3.1 + i)));
      set(bar, {x: 32.8 + i * 7.5, y: 48 - h / 2, height: h, opacity: v.bars});
    });
  }
}

// B · 独眼：one large eye. Pupil and eyelid carry everything.
class Monocle extends Avatar {
  build() {
    this.body = el('path', {d: bodyPath(this.shape, 50, 50, 46)}, this.root);
    this.face = el('g', {}, this.root);
    const clip = el('clipPath', {id: this.uid}, this.face);
    this.lid = el('rect', {x: 20, width: 60, height: 60}, clip);
    const eye = el('g', {'clip-path': `url(#${this.uid})`}, this.face);
    this.white = el('circle', {cx: 50, cy: 48, r: 22, fill: '#fff'}, eye);
    this.pupil = el('circle', {r: 10}, eye);
    this.spark = el('circle', {r: 2.8, fill: '#fff'}, eye);
    this.smile = el('path', {d: 'M30,52 Q50,32 70,52', fill: 'none', stroke: '#fff', 'stroke-width': 7, 'stroke-linecap': 'round'}, this.face);
    this.v = {open: 1, x: 0, y: 0, scale: 1, smile: 0};
  }
  recolor() { const c = paint(this.hue); set(this.body, {fill: c.body}); set(this.pupil, {fill: c.dark}); }
  draw(dt) {
    const v = this.v, t = this.t, s = this.state;
    const read = (t * 1.1) % 1;
    const target = {
      idle: {open: 1, x: this.look.x * 12, y: this.look.y * 12, scale: 1, smile: 0},
      thinking: {open: 0.86, x: 5 + 4 * Math.cos(t * 2.6), y: -7 + 3 * Math.sin(t * 2.6), scale: 0.92, smile: 0},
      streaming: {open: 0.74, x: -8 + 16 * Math.min(1, read * 1.25), y: 6, scale: 1, smile: 0},
      finished: {open: 0, x: 0, y: 0, scale: 1, smile: 1},
      blocked: {open: 0.46, x: 0, y: 8, scale: 0.78, smile: 0},
    }[s];
    v.open = ease(v.open, target.open, dt, 14); v.smile = ease(v.smile, target.smile, dt, 14);
    v.x = ease(v.x, target.x, dt, 16); v.y = ease(v.y, target.y, dt, 16); v.scale = ease(v.scale, target.scale, dt, 10);
    const open = this.blinking ? 0.04 : v.open;
    this.face.setAttribute('transform', `translate(${this.look.x * 3} ${this.look.y * 3})`);
    set(this.lid, {y: 26 + (1 - open) * 44});
    set(this.pupil, {cx: 50 + v.x, cy: 48 + v.y, r: Math.max(0, 10 * v.scale)});
    set(this.spark, {cx: 46.5 + v.x, cy: 44.5 + v.y});
    set(this.smile, {opacity: v.smile});
  }
}

// C · 伴星：a faceless soft body and one companion dot. Life is in the relation.
class Companion extends Avatar {
  build() {
    this.body = el('path', {}, this.root);
    this.core = el('circle', {cx: 50, cy: 57, r: 7}, this.root);
    this.trail = [0, 1].map(() => el('circle', {r: 6}, this.svg));
    this.dot = el('circle', {r: 8.5}, this.svg);
    this.orbit = -Math.PI / 4; this.v = {x: 80, y: 28, r: 8.5, core: 0, trail: 0};
  }
  recolor() {
    const c = paint(this.hue);
    set(this.body, {fill: c.body}); set(this.core, {fill: c.light}); set(this.dot, {fill: c.mid});
    for (const dot of this.trail) set(dot, {fill: c.mid});
  }
  at(angle) { return {x: 50 + 42 * Math.cos(angle), y: 55 + 39 * Math.sin(angle)}; }
  draw(dt) {
    const v = this.v, t = this.t, s = this.state;
    if (s === 'thinking') this.orbit += dt * 3.6;
    else {
      const want = Math.hypot(this.look.x, this.look.y) > 0.12 ? Math.atan2(this.look.y, this.look.x) : -Math.PI / 4;
      const diff = Math.atan2(Math.sin(want - this.orbit), Math.cos(want - this.orbit));
      this.orbit += diff * (1 - Math.exp(-dt * 4));
    }
    const bounce = Math.abs(Math.sin(t * 6.2));
    const orbit = this.at(this.orbit + (s === 'idle' ? 0.06 * Math.sin(t * 2.1) : 0));
    const target = {
      idle: {...orbit, r: 8.5, core: 0, trail: 0},
      thinking: {...orbit, r: 8.5, core: 0, trail: 1},
      streaming: {x: 50 + 9 * Math.sin(t * 1.55), y: 19 - 17 * bounce, r: 8.5, core: 0, trail: 0},
      finished: {x: 50, y: 57, r: 2, core: 1, trail: 0},
      blocked: {x: 86, y: 87, r: 8.5, core: 0, trail: 0},
    }[s];
    const k = s === 'streaming' && this.sinceState > 0.25 ? 60 : s === 'thinking' ? 30 : 11;
    v.x = ease(v.x, target.x, dt, k); v.y = ease(v.y, target.y, dt, k); v.r = ease(v.r, target.r, dt, 12);
    v.core = ease(v.core, target.core, dt, 9); v.trail = ease(v.trail, target.trail, dt, 8);
    this.squash = s === 'streaming' ? 0.07 * Math.pow(1 - bounce, 3) : 0;
    const calm = s === 'blocked' ? 0.012 : 0.045;
    this.wobble = ease(this.wobble ?? calm, calm, dt, 4);
    set(this.body, {d: bodyPath(this.shape, 50 + this.look.x * 2, 57 + this.look.y * 2, 31, this.wobble, t)});
    set(this.core, {r: Math.max(0, 7 * v.core + 1.2 * v.core * Math.sin(t * 3)), opacity: v.core});
    set(this.dot, {cx: v.x, cy: v.y, r: Math.max(0, v.r), opacity: 1 - v.core});
    this.trail.forEach((dot, i) => { const p = this.at(this.orbit - 0.32 * (i + 1)); set(dot, {cx: p.x, cy: p.y, r: 6 - i * 1.8, opacity: v.trail * (0.38 - i * 0.2)}); });
  }
}

const kinds = {visor: Visor, monocle: Monocle, companion: Companion};
let last = performance.now();
function loop(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  for (const avatar of live) if (avatar.host.isConnected) avatar.tick(dt);
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);

window.AvatarLab = {
  kinds, SHAPES, paint, Avatar, el, set, ease, clamp, bodyPath, live,
  create(kind, options) { const avatar = new kinds[kind](options); return avatar; },
};
})();
