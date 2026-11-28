// Round four. J is redrawn to be cute; L, M, N, O are additions built on the
// shortlisted taste (D dot matrix, H live dots, K typed face).
(() => {
const {Avatar, kinds, el, set, ease, clamp, bodyPath, paint, LiveDots} = window.AvatarLab;
function hash(text) { let h = 2166136261; for (const c of text) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; }
function listen(a) {
  a.hover = false; a.press = false;
  a.host.addEventListener('pointerenter', () => { a.hover = true; });
  a.host.addEventListener('pointerleave', () => { a.hover = false; a.press = false; });
  a.host.addEventListener('pointerdown', () => { a.press = true; });
  a.host.addEventListener('pointerup', () => { a.press = false; });
}
const body = a => { a.body = el('path', {d: bodyPath(a.shape, 50, 50, 46)}, a.root); a.face = el('g', {}, a.root); listen(a); };
const parallax = a => a.face.setAttribute('transform', `translate(${a.look.x * 3} ${a.look.y * 3})`);

// J · 像素生物 v2：a hand-shaped round blob instead of random noise. Big head, eyes
// low and wide apart, blush, tiny feet. The Bot ID only picks ears, eyes and colour.
const CELL = 11, BODY = [[2, 2, 6], [3, 1, 7], [4, 0, 8], [5, 0, 8], [6, 0, 8], [7, 1, 7]];
const EARS = [
  [],
  [[1, 1], [1, 2], [7, 1], [7, 2]],
  [[2, 0], [2, 1], [6, 0], [6, 1]],
  [[1, 1], [2, 1], [1, 2], [6, 1], [7, 1], [7, 2]],
  [[4, 1], [4, 0]],
  [[4, 1], [3, 0], [5, 0]],
];
class Critter extends Avatar {
  build() {
    listen(this);
    const seed = hash(JSON.stringify(this.shape) + 'pet');
    this.g = el('g', {}, this.root);
    const cell = (c, r, w = 1, h = 1) => el('rect', {x: 0.5 + c * CELL, y: 0.5 + r * CELL, width: w * CELL + 0.3, height: h * CELL + 0.3}, this.g);
    this.skin = [];
    for (const [r, from, to] of BODY) this.skin.push(cell(from, r, to - from + 1));
    for (const [c, r] of EARS[seed % EARS.length]) this.skin.push(cell(c, r));
    this.feet = [[2, 6], [3, 5]].map(cols => cols.map(c => cell(c, 8)));
    for (const foot of this.feet.flat()) this.skin.push(foot);
    this.features = el('g', {}, this.g);
    const feature = (c, r) => el('rect', {x: 0.5 + c * CELL, y: 0.5 + r * CELL, width: CELL + 0.3, height: CELL + 0.3}, this.features);
    this.blush = [feature(1, 6), feature(7, 6)];
    this.eyes = [feature(3, 5), feature(5, 5)];
    this.happy = [[2, 5], [3, 4], [5, 4], [6, 5]].map(([c, r]) => feature(c, r));
    this.mouth = feature(4, 6);
    this.tall = true;
  }
  recolor() {
    const c = paint(this.hue);
    for (const node of this.skin) set(node, {fill: c.body});
    for (const node of [...this.eyes, ...this.happy, this.mouth]) set(node, {fill: c.dark});
    for (const node of this.blush) set(node, {fill: 'oklch(0.8 0.13 15)', opacity: 0.85});
  }
  draw() {
    const t = this.t, s = this.state, step = Math.floor(t * 4.5);
    if (s !== this.seen) { this.seen = s; this.again = s === 'finished'; }
    if (this.again && this.sinceState > 0.42) { this.again = false; this.hopV = -130; }
    const sit = s === 'blocked', frame = s === 'thinking' ? step % 2 : s === 'finished' && this.sinceState < 1.1 ? Math.floor(t * 9) % 2 : 0;
    this.feet.forEach((pair, i) => pair.forEach(foot => set(foot, {opacity: +(!sit && i === frame)})));
    this.g.setAttribute('transform', `translate(${s === 'thinking' ? [0, 4, 0, -4][step % 4] : 0} ${sit ? 6 : s === 'streaming' ? Math.round(Math.sin(t * 8)) : 0})`);
    const gx = s === 'idle' ? clamp(Math.round(this.look.x * 2.3), -1, 1) : s === 'thinking' ? [1, 1, -1, -1][Math.floor(t * 1.2) % 4] : 0;
    const gy = s === 'thinking' ? -1 : s === 'idle' ? clamp(Math.round(this.look.y * 2.3), -1, 1) : 0;
    this.features.setAttribute('transform', `translate(${gx * CELL} ${gy * CELL * 0.5})`);
    const smile = s === 'finished' && !this.press, shut = this.blinking || this.press, flat = sit, big = (this.hover || this.tall) && !shut && !flat;
    this.eyes.forEach((eye, i) => set(eye, {
      opacity: +!smile, x: 0.5 + (i ? 5 : 3) * CELL - (flat ? (i ? 0 : CELL) : 0), width: (flat ? 2 : 1) * CELL + 0.3,
      y: 0.5 + 5 * CELL - (big ? CELL : 0) + (shut || flat ? CELL * 0.55 : 0), height: (shut || flat ? 0.45 : big ? 2 : 1) * CELL + 0.3,
    }));
    for (const node of this.happy) set(node, {opacity: +smile});
    set(this.mouth, {opacity: +(smile || this.press || (s === 'streaming' && Math.floor(t * 7) % 2 === 0))});
  }
}

// L · 飞点阵：D's glyphs, H's physics. The same few dots fly from one grid position
// to the next instead of switching on and off.
const RING = [[1, 1], [2, 1], [3, 1], [3, 2], [3, 3], [2, 3], [1, 3], [1, 2]];
const PITCH = 12.5, at = v => 50 + (v - 2) * PITCH;
class FlyMatrix extends Avatar {
  build() {
    body(this);
    for (let r = 0; r < 5; r++) for (let c = 0; c < 5; c++) el('circle', {cx: at(c), cy: at(r), r: 1.3, opacity: 0.16, class: 'ghost'}, this.face);
    this.parts = [0, 1, 2, 3, 4, 5].map(() => ({x: 50, y: 50, vx: 0, vy: 0, o: 1, node: el('circle', {r: 5.6}, this.face)}));
  }
  recolor() { const c = paint(this.hue); set(this.body, {fill: c.body}); for (const node of this.face.children) set(node, {fill: c.dark}); }
  poke() { super.poke(); for (const p of this.parts) { p.vx += (Math.random() - 0.5) * 500; p.vy += (Math.random() - 0.5) * 500; } }
  draw(dt) {
    const t = this.t, s = this.state; let cells, dim = 1;
    if (this.press) cells = [[0.6, 1], [1.6, 2], [0.6, 3], [3.4, 1], [2.4, 2], [3.4, 3]];
    else if (s === 'idle') {
      const gx = clamp(Math.round(this.look.x * 1.7), -1, 1), gy = clamp(Math.round(this.look.y * 1.7), -1, 1);
      cells = this.blinking ? [[1 + gx, 2 + gy], [3 + gx, 2 + gy]]
        : this.hover ? [[1, 0.5], [3, 0.5], [1, 1.5], [3, 1.5], [1, 2.5], [3, 2.5]].map(([c, r]) => [c + gx, r])
        : [[1 + gx, 1 + gy], [3 + gx, 1 + gy], [1 + gx, 2 + gy], [3 + gx, 2 + gy]];
    } else if (s === 'thinking') { const head = Math.floor(t * 9); cells = [0, 1, 2].map(k => RING[(head - k + 8000) % 8]); }
    else if (s === 'streaming') cells = [0, 1, 2, 3, 4].map(k => [k, 2 + Math.round(1.6 * Math.sin(t * 6.5 - k * 1.15))]);
    else if (s === 'finished') cells = [[0, 2], [1, 3], [2, 2], [3, 1], [4, 0]];
    else { cells = [[0, 2], [3, 2], [1, 2], [4, 2]]; dim = 0.6; }
    this.parts.forEach((p, i) => {
      const [c, r] = cells[i % cells.length], tx = at(c), ty = at(r);
      if (!this.started) { p.x = tx; p.y = ty; }
      p.vx += (-420 * (p.x - tx) - 25 * p.vx) * dt; p.vy += (-420 * (p.y - ty) - 25 * p.vy) * dt; p.x += p.vx * dt; p.y += p.vy * dt;
      p.o = ease(p.o, dim, dt, 10);
      const speed = Math.min(1, Math.hypot(p.vx, p.vy) / 260);
      set(p.node, {cx: p.x, cy: p.y, r: 5.6 - 1.1 * speed, opacity: p.o});
    });
    this.started = true;
    parallax(this);
  }
}

// M · 翻点：a flip-dot display. Every dot is a disc that physically flips over, and
// a glyph change sweeps across the grid as a wave.
class FlipDot extends Avatar {
  build() {
    body(this);
    this.dots = []; for (let r = 0; r < 5; r++) for (let c = 0; c < 5; c++) this.dots.push({c, r, shown: 0, want: 0, wait: 0, phase: 1, node: el('ellipse', {cx: at(c), cy: at(r), ry: 5.1}, this.face)});
  }
  recolor() { this.ink = paint(this.hue); set(this.body, {fill: this.ink.body}); this.off = `oklch(0.66 0.13 ${this.hue})`; }
  poke() { super.poke(); for (const d of this.dots) { d.phase = 0; d.wait = (d.c + d.r) * 0.03; d.flash = true; } }
  draw(dt) {
    const t = this.t, s = this.state, on = new Uint8Array(25), light = (c, r) => { if (c >= 0 && c < 5 && r >= 0 && r < 5) on[r * 5 + c] = 1; };
    if (this.press) for (const [c, r] of [[0, 1], [1, 2], [0, 3], [4, 1], [3, 2], [4, 3]]) light(c, r);
    else if (s === 'idle') {
      const gx = clamp(Math.round(this.look.x * 1.7), -1, 1), gy = clamp(Math.round(this.look.y * 1.7), -1, 1);
      for (const c of [1, 3]) for (const r of this.blinking ? [2] : this.hover ? [0, 1, 2] : [1, 2]) light(c + gx, r + (this.hover ? 0 : gy));
    } else if (s === 'thinking') { const head = Math.floor(t * 7); for (const k of [0, 1]) light(...RING[(head - k + 8000) % 8]); }
    else if (s === 'streaming') for (let c = 0; c < 5; c++) { const height = 1 + Math.floor(3.6 * Math.abs(Math.sin(t * 4.2 + c * 1.9) * Math.cos(t * 1.7 + c * 0.7))); for (let i = 0; i < height; i++) light(c, 4 - i); }
    else if (s === 'finished') for (const [c, r] of [[0, 2], [1, 3], [2, 2], [3, 1], [4, 0]]) light(c, r);
    else for (const c of [0, 1, 3, 4]) light(c, 2);
    const sweep = this.sinceState < 0.12;
    this.dots.forEach((d, i) => {
      if (!this.started) { d.want = d.shown = on[i]; }
      if (on[i] !== d.want) { d.want = on[i]; if (d.phase >= 1) { d.phase = 0; d.wait = sweep ? d.c * 0.045 + d.r * 0.015 : 0; } }
      if (d.wait > 0) d.wait -= dt; else if (d.phase < 1) { d.phase = Math.min(1, d.phase + dt / 0.2); if (d.phase >= 0.5) d.shown = d.want; }
      set(d.node, {rx: Math.max(0.4, 5.1 * Math.abs(Math.cos(Math.PI * d.phase))), fill: d.shown ? this.ink.dark : this.off});
    });
    this.started = true;
    parallax(this);
  }
}

// N · 黏点：H's dots made of liquid. Dots that come close fuse and pull apart.
class Gooey extends LiveDots {
  build() {
    this.goo = true; super.build();
    const filter = el('filter', {id: this.uid + 'goo', x: '-30%', y: '-30%', width: '160%', height: '160%'}, this.svg);
    el('feGaussianBlur', {in: 'SourceGraphic', stdDeviation: 2.4, result: 'blur'}, filter);
    el('feColorMatrix', {in: 'blur', values: '1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 24 -10'}, filter);
    this.ink = el('g', {filter: `url(#${this.uid}goo)`}, this.face);
    for (const p of this.parts) this.ink.append(p.node);
  }
  draw(dt) {
    super.draw(dt);
    // Thin, dimmed dashes would be eaten by the goo threshold.
    if (this.state === 'blocked') this.ink.removeAttribute('filter'); else this.ink.setAttribute('filter', `url(#${this.uid}goo)`);
  }
}

// O · 手绘：a deliberate contrast. A hand-drawn face whose lines "boil" a few times a
// second, the way cel animation breathes.
class Doodle extends Avatar {
  build() {
    listen(this);
    this.fill = el('path', {}, this.root);
    this.outline = el('path', {fill: 'none', 'stroke-width': 3.2, 'stroke-linejoin': 'round'}, this.root);
    this.face = el('g', {fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round'}, this.root);
    this.eyes = [0, 1].map(() => el('path', {'stroke-width': 5.4}, this.face));
    this.mouth = el('path', {'stroke-width': 3.6}, this.face);
    this.v = {curve: 5, open: 0, smile: 0};
  }
  recolor() { const c = paint(this.hue); set(this.fill, {fill: c.body}); set(this.outline, {stroke: c.dark}); set(this.face, {stroke: c.dark}); }
  draw(dt) {
    const t = this.t, s = this.state, v = this.v, boil = Math.floor(t * 7);
    const j = (n, amount = 0.9) => { const x = Math.sin(n * 12.9898 + boil * 78.233) * 43758.5453; return (x - Math.floor(x) - 0.5) * 2 * amount; };
    set(this.fill, {d: bodyPath(this.shape, 50, 50, 43, 0.03, boil * 1.7)});
    set(this.outline, {d: bodyPath(this.shape, 50.8 + j(1, 0.5), 49.4 + j(2, 0.5), 43.6, 0.034, boil * 2.3 + 1)});
    const target = {idle: [5, 0, 0], thinking: [0, 0.55, 0], streaming: [0, 0.4 + 0.6 * Math.abs(Math.sin(t * 9)), 0], finished: [10, 0, 1], blocked: [-2, 0, 0]}[s];
    v.curve = ease(v.curve, this.press ? 9 : target[0], dt, 12); v.open = ease(v.open, target[1], dt, 18); v.smile = ease(v.smile, target[2], dt, 14);
    const gx = s === 'thinking' ? 5 + 2 * Math.sin(t * 1.4) : s === 'idle' ? this.look.x * 8 : 0, gy = s === 'thinking' ? -6 : s === 'blocked' ? 4 : s === 'idle' ? this.look.y * 7 : 0;
    this.eyes.forEach((eye, i) => {
      const x = (i ? 62 : 38) + gx + j(10 + i), y = 45 + gy + j(20 + i), h = this.blinking || this.press ? 0 : this.hover ? 5 : 2.2;
      const dot = `M${x},${y - h} L${x + j(30 + i, 0.4)},${y + h}`, arc = `M${x - 5.5},${y + 2} L${x + j(40 + i, 0.5)},${y - 3.5} L${x + 5.5},${y + 2}`;
      set(eye, {d: v.smile > 0.5 ? arc : this.blinking || this.press ? `M${x - 4},${y} L${x + 4},${y + j(50 + i, 0.6)}` : dot, 'stroke-width': v.smile > 0.5 ? 4 : 5.4});
    });
    const mx = 50 + gx * 0.6, my = 62 + gy * 0.5 + j(60), r = 1.2 + 4.2 * v.open;
    set(this.mouth, {d: v.open > 0.12
      ? `M${mx - r},${my} a${r},${r * 1.15} 0 1 0 ${2 * r},0 a${r},${r * 1.15} 0 1 0 ${-2 * r},0`
      : `M${mx - 8 + j(70)},${my} Q${mx + j(71)},${my + v.curve} ${mx + 8 + j(72)},${my + j(73, 0.6)}`});
  }
}

Object.assign(kinds, {critter: Critter, fly: FlyMatrix, flip: FlipDot, goo: Gooey, doodle: Doodle});
const all = window.AvatarDirections = window.AvatarDirections || [];
Object.assign(all.find(d => d.kind === 'critter'), {title: 'J · 像素生物 v2',
  pitch: '重画了：手工定型的圆润团子，大头、低眼位、腮红、小短脚。Bot ID 只决定耳朵、眼型和颜色。',
  notes: {idle: '整张脸按像素跟随指针；悬停睁大，按住闭眼张嘴', thinking: '眼睛上翻左右看，原地踏步', streaming: '嘴巴一张一合，身体轻点', finished: '笑眼张嘴，连跳两下', blocked: '收起脚坐下，眼睛压成横线，整体褪色'}});
all.push(
  {kind: 'fly', title: 'L · 飞点阵', en: 'D × H', shape: 'squircle',
    pitch: 'D 的字形加 H 的物理。同样几颗点不再原地亮灭，而是带着弹性飞到下一个字形的位置。',
    notes: {idle: '点阵眼按格跳动跟随指针；悬停长高，按住拼成 > <', thinking: '三颗点沿圈追逐', streaming: '五颗点排成一条游动的波', finished: '飞成一个对勾，轻跳一下', blocked: '排成两条暗淡的横杠，整体褪色'}},
  {kind: 'flip', title: 'M · 翻点', en: 'Flip-dot', shape: 'squircle',
    pitch: 'D 变成机械翻点屏。每颗点是一个会翻面的小圆片，切换时像波浪一样从左翻到右。',
    notes: {idle: '点阵眼按格跟随指针；悬停长高，按住拼成 > <', thinking: '两颗点沿圈翻动', streaming: '均衡器柱逐片翻动', finished: '整屏波浪式翻出对勾，轻跳一下', blocked: '翻成两条横杠，整体褪色'}},
  {kind: 'goo', title: 'N · 黏点', en: 'Gooey dots', shape: 'squircle',
    pitch: 'H 的点变成液体。靠近时会粘连融合，分开时拉丝断开。',
    notes: {idle: '两滴眼睛跟随指针；悬停变大，按住压扁', thinking: '三滴液体绕圈，反复融合又分开', streaming: '五滴拉长成跳动的柱', finished: '排成对勾，轻跳一下', blocked: '压扁成两条暗淡的横杠，整体褪色'}},
  {kind: 'doodle', title: 'O · 手绘', en: 'Doodle', shape: 'circle',
    pitch: '有意做的反差方向：手绘线条每秒抖动几次，像赛璐璐动画那样有呼吸感。',
    notes: {idle: '眼睛跟随指针，线条持续轻微抖动', thinking: '眼睛看向右上，嘴巴缩成小圆', streaming: '嘴巴一张一合', finished: '笑眼加大笑，轻跳一下', blocked: '眼睛下垂，嘴角放平，整体褪色'}},
);
})();
