// Round five: directions that do not descend from the shortlisted ones. None of
// them is a face made of dots, text or pixels.
(() => {
const {Avatar, kinds, el, set, ease, clamp, bodyPath, paint} = window.AvatarLab;
const TAU = Math.PI * 2;
function hash(text) { let h = 2166136261; for (const c of text) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; }
function listen(a) {
  a.hover = false; a.press = false;
  a.host.addEventListener('pointerenter', () => { a.hover = true; });
  a.host.addEventListener('pointerleave', () => { a.hover = false; a.press = false; });
  a.host.addEventListener('pointerdown', () => { a.press = true; });
  a.host.addEventListener('pointerup', () => { a.press = false; });
}
const envelope = (t, k = 0) => Math.abs(Math.sin(t * 4.2 + k * 1.9) * Math.cos(t * 1.7 + k * 0.7));

// P · 月相：no face at all. A lit area slides across the body like a moon phase;
// how much is lit, and where, is the whole expression.
class Moon extends Avatar {
  build() {
    listen(this);
    const d = bodyPath(this.shape, 50, 50, 45);
    this.base = el('path', {d}, this.root);
    const clip = el('clipPath', {id: this.uid + 'm'}, this.svg); el('path', {d}, clip);
    this.lit = el('path', {d}, el('g', {'clip-path': `url(#${this.uid}m)`}, this.root));
    this.v = {x: 14, y: -8, s: 1, a: -0.6};
  }
  recolor() { const c = paint(this.hue); set(this.base, {fill: c.mid}); set(this.lit, {fill: c.body}); }
  draw(dt) {
    const t = this.t, s = this.state, v = this.v; let mag = 0, scale = 1, k = 9;
    if (this.press) { scale = 0.55; }
    else if (s === 'idle') { if (Math.hypot(this.look.x, this.look.y) > 0.04) v.a = Math.atan2(this.look.y, this.look.x); mag = this.hover ? 7 : 19; scale = this.blinking ? 0.9 : 1; }
    else if (s === 'thinking') { v.a = t * 2.6; mag = 36; k = 30; }
    else if (s === 'streaming') { scale = 0.42 + 0.5 * envelope(t); k = 22; }
    else if (s === 'blocked') { scale = 0.2; k = 5; }
    v.x = ease(v.x, mag * Math.cos(v.a), dt, k); v.y = ease(v.y, mag * Math.sin(v.a), dt, k); v.s = ease(v.s, scale, dt, k);
    this.lit.setAttribute('transform', `translate(${50 + v.x} ${50 + v.y}) scale(${v.s}) translate(-50 -50)`);
  }
}

// Q · 毛球：a ball of soft spikes. The spikes are the body language: they lean,
// ripple, bristle and droop.
class Fur extends Avatar {
  build() {
    listen(this);
    const seed = hash(JSON.stringify(this.shape) + 'fur'); this.count = [14, 18, 22, 16, 20][seed % 5];
    this.hairs = Array.from({length: this.count}, () => ({len: 16, v: 0, node: el('line', {'stroke-linecap': 'round', 'stroke-width': 150 / this.count}, this.root)}));
    this.core = el('path', {d: bodyPath(this.shape, 50, 52, 23)}, this.root);
    this.dot = el('circle', {r: 5.2}, this.root);
    this.lean = {x: 0, y: 0};
  }
  recolor() { const c = paint(this.hue); for (const h of this.hairs) set(h.node, {stroke: c.body}); set(this.core, {fill: c.body}); set(this.dot, {fill: c.dark}); }
  poke() { super.poke(); for (const h of this.hairs) h.v += 90 + Math.random() * 120; }
  draw(dt) {
    const t = this.t, s = this.state; let lx = 0, ly = 0, dx = 0, dy = 0;
    if (s === 'idle') { lx = this.look.x * 11; ly = this.look.y * 11; dx = this.look.x * 13; dy = this.look.y * 13; }
    else if (s === 'thinking') { dx = 9 * Math.cos(t * 3); dy = 9 * Math.sin(t * 3); }
    else if (s === 'blocked') { ly = 9; dy = 5; }
    this.lean.x = ease(this.lean.x, lx, dt, 8); this.lean.y = ease(this.lean.y, ly, dt, 8);
    this.hairs.forEach((h, i) => {
      const th = i / this.count * TAU, cos = Math.cos(th), sin = Math.sin(th);
      let want = this.press ? 7 : s === 'idle' ? 16 + 1.4 * Math.sin(t * 2 + i) + (this.hover ? 5 : 0)
        : s === 'thinking' ? 14 + 8 * Math.sin(th * 2 - t * 5)
        : s === 'streaming' ? 9 + 17 * envelope(t * 1.4, i * 1.3)
        : s === 'finished' ? (this.sinceState < 0.5 ? 26 : 20) : 10;
      h.v += (-300 * (h.len - want) - 16 * h.v) * dt; h.len += h.v * dt;
      const swirl = s === 'thinking' ? 5 : 0;
      set(h.node, {x1: 50 + cos * 16, y1: 52 + sin * 16,
        x2: 50 + cos * (20 + h.len) - sin * swirl + this.lean.x, y2: 52 + sin * (20 + h.len) + cos * swirl + this.lean.y});
    });
    this.dx = ease(this.dx ?? 0, dx, dt, 10); this.dy = ease(this.dy ?? 0, dy, dt, 10);
    set(this.dot, {cx: 50 + this.dx, cy: 52 + this.dy, r: this.blinking || this.press ? 1.6 : s === 'finished' ? 6.5 : 5.2, opacity: s === 'blocked' ? 0.5 : 1});
  }
}

// R · 积木：three plain blocks. Nothing is drawn on them; the pose of the stack is
// the expression.
const POSES = {
  idle: [[34, 74, 0], [70, 78, 0], [36, 40, 0]],
  streaming: [[22, 70, 0], [50, 70, 0], [78, 70, 0]],
  finished: [[50, 80, 0], [50, 52, 0], [50, 25, 0]],
  blocked: [[26, 80, 18], [58, 84, 0], [82, 82, 96]],
};
class Blocks extends Avatar {
  build() {
    listen(this);
    const seed = hash(JSON.stringify(this.shape) + 'blk'); this.order = seed % 3;
    const group = () => el('g', {}, this.root);
    this.pieces = [
      el('rect', {x: -14, y: -14, width: 28, height: 28, rx: 6}, group()),
      el('circle', {r: 14}, group()),
      el('path', {d: 'M0,-13 L13,10 L-13,10Z', 'stroke-width': 6, 'stroke-linejoin': 'round'}, group()),
    ].map(node => ({node, g: node.parentNode, x: 50, y: 50, a: 0, vx: 0, vy: 0, va: 0}));
  }
  recolor() {
    const c = paint(this.hue), tones = [c.body, c.dark, c.mid];
    this.pieces.forEach((p, i) => { const tone = tones[(i + this.order) % 3]; set(p.node, {fill: tone, stroke: tone}); });
  }
  poke() { super.poke(); for (const p of this.pieces) { p.vy -= 160 + Math.random() * 120; p.va += (Math.random() - 0.5) * 900; } }
  draw(dt) {
    const t = this.t, s = this.state;
    this.pieces.forEach((p, i) => {
      let x, y, a;
      if (s === 'thinking') { const th = t * 3.2 + i * TAU / 3; x = 50 + 25 * Math.cos(th); y = 52 + 25 * Math.sin(th); a = t * 140 + i * 40; }
      else {
        [x, y, a] = POSES[s][i];
        if (s === 'idle') { const lift = i === 2 ? 1 : 0.35; x += this.look.x * 16 * lift; y += this.look.y * 8 * lift; a += this.look.x * 22 * lift; if (this.hover) { x += (x - 50) * 0.18; y -= i === 2 ? 5 : 0; } }
        if (s === 'streaming') y -= 26 * Math.max(0, Math.sin(t * 7 - i * 1.1)) ** 2;
        if (this.press) y = 50 + (y - 50) * 0.5 + 22;
      }
      if (!this.started) { p.x = x; p.y = y; p.a = a; }
      const stiff = s === 'thinking' ? 900 : 340, damp = s === 'thinking' ? 50 : 20;
      p.vx += (-stiff * (p.x - x) - damp * p.vx) * dt; p.vy += (-stiff * (p.y - y) - damp * p.vy) * dt; p.va += (-stiff * (p.a - a) - damp * p.va) * dt;
      p.x += p.vx * dt; p.y += p.vy * dt; p.a += p.va * dt;
      p.g.setAttribute('transform', `translate(${p.x.toFixed(2)} ${p.y.toFixed(2)}) rotate(${p.a.toFixed(1)})`);
    });
    this.started = true;
  }
}

// S · 字标：the Bot's own initial is the character. Identity is free: every Bot
// already has a name.
const LETTERS = ['R', '研', 'A', '墨', 'S', '7', 'K'];
class Monogram extends Avatar {
  build() {
    listen(this);
    this.body = el('path', {d: bodyPath(this.shape, 50, 50, 46)}, this.root);
    this.g = el('g', {}, this.root);
    this.glyph = el('text', {x: 0, y: 0, 'text-anchor': 'middle', 'dominant-baseline': 'central', 'font-size': 56, 'font-weight': 800,
      'font-family': 'ui-rounded, "Segoe UI", "Microsoft YaHei", system-ui, sans-serif'}, this.g);
    this.glyph.textContent = LETTERS[hash(JSON.stringify(this.shape) + 'mono') % LETTERS.length];
    this.line = el('rect', {y: 81, height: 5, rx: 2.5}, this.root);
    this.v = {skew: 0, rot: 0, sx: 1, sy: 1, y: 0, line: 0, o: 1};
  }
  recolor() { const c = paint(this.hue); set(this.body, {fill: c.body}); set(this.glyph, {fill: c.dark}); set(this.line, {fill: c.dark}); }
  draw(dt) {
    const t = this.t, s = this.state, v = this.v;
    let skew = 0, rot = 0, sx = 1, sy = 1, y = 0, line = 0, o = 1, dx = 0;
    if (s === 'idle') { skew = -this.look.x * 20; dx = this.look.x * 7; y = this.look.y * 6; if (this.hover) sx = sy = 1.14; if (this.blinking) sy = 0.86; }
    else if (s === 'thinking') { sx = Math.cos(t * 3.4); rot = 0; y = -2; }
    else if (s === 'streaming') { y = -5 * Math.abs(Math.sin(t * 9)); skew = 6 * Math.sin(t * 9); line = (t * 0.9) % 1; sx = sy = 0.9; y -= 4; }
    else if (s === 'finished') { line = 1; sx = sy = 0.92; y = -5; }
    else { rot = 16; y = 5; o = 0.55; }
    if (this.press) { sx = 1.2; sy = 0.72; y = 8; }
    const snap = s === 'thinking' ? 60 : 14;
    v.skew = ease(v.skew, skew, dt, 12); v.rot = ease(v.rot, rot, dt, 9); v.sx = ease(v.sx, sx, dt, snap); v.sy = ease(v.sy, sy, dt, 14);
    v.y = ease(v.y, y, dt, 16); v.o = ease(v.o, o, dt, 8); v.line = s === 'streaming' ? line : ease(v.line, line, dt, 12);
    this.g.setAttribute('transform', `translate(${50 + dx} ${51 + v.y}) rotate(${v.rot}) skewX(${v.skew}) scale(${v.sx} ${v.sy})`);
    set(this.glyph, {opacity: v.o});
    set(this.line, {x: 50 - 22, width: 44 * v.line, opacity: v.line > 0.02 ? 1 : 0});
  }
}

// T · 光标：the Bot is a text cursor. It blinks, spins like a terminal spinner,
// types, and signs off with a check.
class Caret extends Avatar {
  build() {
    listen(this);
    this.body = el('path', {d: bodyPath(this.shape, 50, 50, 46)}, this.root);
    this.typed = [0, 1, 2].map(() => el('rect', {y: 46, height: 8, rx: 4}, this.root));
    this.g = el('g', {}, this.root);
    this.bar = el('rect', {}, this.g);
    this.check = el('path', {d: 'M30,52 L44,65 L71,36', fill: 'none', 'stroke-width': 9, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', pathLength: 1, 'stroke-dasharray': 1}, this.root);
    this.v = {x: 50, y: 50, w: 9, h: 40, rot: 0, o: 1, check: 0};
  }
  recolor() { const c = paint(this.hue); set(this.body, {fill: c.body}); for (const n of [...this.typed, this.bar]) set(n, {fill: c.dark}); set(this.check, {stroke: c.dark}); }
  draw(dt) {
    const t = this.t, s = this.state, v = this.v;
    let x = 50, y = 50, w = 9, h = 40, rot = 0, o = 1, check = 0, typed = 0;
    if (s === 'idle') { x += clamp(Math.round(this.look.x * 2.4), -1, 1) * 13; y += this.look.y * 6; o = (t % 1.06) < 0.62 || this.hover ? 1 : 0.12; if (this.hover) w = 26; }
    else if (s === 'thinking') { rot = Math.floor(t * 7) * 45; h = 34; }
    else if (s === 'streaming') { const step = Math.floor(t * 6) % 5; typed = Math.min(3, step); x = 24 + Math.min(3, step) * 17; h = 30; if (step === 4) x = 24; }
    else if (s === 'finished') { check = 1; o = 0; }
    else { w = 34; h = 8; y = 66; o = 0.55; }
    if (this.press) { w = 36; h = 9; y = 66; o = 1; }
    const k = s === 'streaming' || s === 'thinking' ? 60 : 16;
    v.x = ease(v.x, x, dt, k); v.y = ease(v.y, y, dt, 16); v.w = ease(v.w, w, dt, 16); v.h = ease(v.h, h, dt, 16); v.o = ease(v.o, o, dt, 30); v.check = ease(v.check, check, dt, 9);
    v.rot = s === 'thinking' ? rot : ease(v.rot % 180, 0, dt, 16);
    this.g.setAttribute('transform', `translate(${v.x} ${v.y}) rotate(${v.rot})`);
    set(this.bar, {x: -v.w / 2, y: -v.h / 2, width: v.w, height: v.h, rx: Math.min(v.w, v.h) / 2, opacity: v.o});
    this.typed.forEach((n, i) => set(n, {x: 18 + i * 17, width: 11, opacity: i < typed ? 0.55 : 0}));
    set(this.check, {'stroke-dashoffset': 1 - v.check, opacity: v.check > 0.03 ? 1 : 0});
  }
}

Object.assign(kinds, {moon: Moon, fur: Fur, blocks: Blocks, mono: Monogram, caret: Caret});
(window.AvatarDirections = window.AvatarDirections || []).push(
  {kind: 'moon', title: 'P · 月相', en: 'Phase', shape: 'circle',
    pitch: '完全没有脸。一块亮面像月相一样在本体上移动，亮多少、亮在哪边就是全部表情。',
    notes: {idle: '亮面朝向指针；悬停更满，按住收缩', thinking: '亮面绕着本体转，盈亏循环', streaming: '亮面在中心随语速涨落', finished: '满月，轻跳一下', blocked: '只剩中心一点微光，整体褪色'}},
  {kind: 'fur', title: 'Q · 毛球', en: 'Fuzz', shape: 'circle',
    pitch: '一团软刺。刺就是肢体语言：会倾斜、起伏、炸毛、耷拉。',
    notes: {idle: '刺朝指针方向倾斜，圆点跟着看；悬停竖起，按住缩回', thinking: '波纹沿着刺绕圈，圆点打转', streaming: '刺像声波一样伸缩', finished: '炸毛一下再舒展，轻跳一下', blocked: '刺缩短耷拉，整体褪色'}},
  {kind: 'blocks', title: 'R · 积木', en: 'Blocks', shape: 'squircle',
    pitch: '三块纯色积木，上面什么都不画。摆成什么姿势就是什么状态。',
    notes: {idle: '随意叠着，顶上那块朝指针探头；点击会被弹起', thinking: '三块抛接绕圈', streaming: '排成一行依次弹跳', finished: '叠成整齐的一摞，轻跳一下', blocked: '散落倒在地上，整体褪色'}},
  {kind: 'mono', title: 'S · 字标', en: 'Monogram', shape: 'squircle',
    pitch: 'Bot 名字的首字就是角色。身份天然来自名字，中文英文都可以。',
    notes: {idle: '字朝指针方向倾斜；悬停放大，按住压扁', thinking: '字像硬币一样翻转', streaming: '字轻跳，下方一条线反复写出', finished: '下划线画满，轻跳一下', blocked: '字歪倒变淡，整体褪色'}},
  {kind: 'caret', title: 'T · 光标', en: 'Caret', shape: 'squircle',
    pitch: 'Bot 是一个输入光标。会闪烁、像终端转圈、打字，最后打一个勾。',
    notes: {idle: '光标闪烁并按格跟随指针；悬停变成方块，按住变成下划线', thinking: '像终端转圈符一样按 45° 跳转', streaming: '光标向右推进，身后留下打出的字', finished: '画出一个对勾，轻跳一下', blocked: '变成一条暗淡的下划线，整体褪色'}},
);
})();
