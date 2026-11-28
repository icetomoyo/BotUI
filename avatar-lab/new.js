// Round three, in the taste of A and D: a solid coloured body with one small,
// clever dark feature. H free dots, I sticks, J pixel critter, K text face.
(() => {
const {Avatar, kinds, el, set, ease, clamp, bodyPath, paint} = window.AvatarLab;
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

// H · 活点：D's dots, freed from the grid. Five dots on springs split, merge and
// stretch into each glyph, so every transition is physical.
class LiveDots extends Avatar {
  build() {
    body(this);
    this.parts = [0, 1, 2, 3, 4].map(i => ({x: i % 2 ? 62 : 38, y: 48, w: 9.5, h: 14, o: i < 2 ? 1 : 0, vx: 0, vy: 0, vw: 0, vh: 0, node: el('rect', {}, this.face)}));
  }
  recolor() { const c = paint(this.hue); set(this.body, {fill: c.body}); for (const p of this.parts) set(p.node, {fill: c.dark}); }
  poke() { super.poke(); for (const p of this.parts) { p.vx += (Math.random() - 0.5) * 420; p.vy += (Math.random() - 0.5) * 420; } }
  draw(dt) {
    const t = this.t, s = this.state, gx = this.look.x * 7, gy = this.look.y * 6, T = [];
    const put = (i, x, y, w, h, o = 1) => { T[i] = {x, y, w, h, o}; };
    const row = [0, 2, 4, 3, 1];
    if (this.press) { put(0, 38, 49, 15, 4.5); put(1, 62, 49, 15, 4.5); }
    else if (s === 'idle') {
      const w = this.hover ? 11.5 : 9.5, h = this.blinking ? 1.6 : this.hover ? 18 : 14;
      put(0, 38 + gx, 48 + gy, w, h); put(1, 62 + gx, 48 + gy, w, h);
    } else if (s === 'thinking') {
      if (this.goo) { const reach = 7.5 + 6.5 * Math.sin(t * 2.4); [0, 4, 1].forEach((i, k) => { const a = t * 2.6 + k * 2.094; put(i, 50 + reach * Math.cos(a), 49 + reach * Math.sin(a), 11, 11); }); }
      else [0, 4, 1].forEach((i, k) => put(i, 34 + k * 16, 51 - 8 * Math.max(0, Math.sin(t * 5.5 - k * 0.85)), 10, 10));
    } else if (s === 'streaming') {
      row.forEach((i, k) => put(i, 30 + k * 10, 49, 6.6, 7 + 18 * Math.abs(Math.sin(t * 7 + k * 1.6) * Math.cos(t * 2.2 + k))));
    } else if (s === 'finished') {
      [[30, 49], [39.5, 58.5], [50, 49], [60, 40], [70, 31]].forEach(([x, y], k) => put(row[k], x, y + 3, 9.5, 9.5));
    } else { put(0, 37, 50, 15, 5, 0.6); put(1, 63, 50, 15, 5, 0.6); }
    // Unused dots hide inside a visible neighbour, so they visibly split out later.
    const anchors = [T[0], T[1]].filter(Boolean);
    this.parts.forEach((p, i) => {
      const target = T[i] || {...(anchors[i % anchors.length] || {x: 50, y: 49}), w: 5, h: 5, o: 0};
      for (const [key, vel] of [['x', 'vx'], ['y', 'vy'], ['w', 'vw'], ['h', 'vh']]) { p[vel] += (-300 * (p[key] - target[key]) - 21 * p[vel]) * dt; p[key] += p[vel] * dt; }
      p.o = ease(p.o, target.o, dt, 14);
      const w = Math.max(1, p.w), h = Math.max(1, p.h);
      set(p.node, {x: p.x - w / 2, y: p.y - h / 2, width: w, height: h, rx: Math.min(w, h) / 2, opacity: p.o});
    });
    parallax(this);
  }
}

// I · 火柴：four short sticks that slide and rotate into each expression.
class Sticks extends Avatar {
  build() {
    body(this);
    this.parts = [0, 1, 2, 3].map(i => ({x: i % 2 ? 62 : 38, y: 48, len: 12, ang: 90, o: i < 2 ? 1 : 0, node: el('line', {'stroke-width': 6.6, 'stroke-linecap': 'round'}, this.face)}));
  }
  recolor() { const c = paint(this.hue); set(this.body, {fill: c.body}); for (const p of this.parts) set(p.node, {stroke: c.dark}); }
  poke() { super.poke(); for (const p of this.parts) p.ang += 180 * (Math.random() > 0.5 ? 1 : -1); }
  draw(dt) {
    const t = this.t, s = this.state, gx = this.look.x * 7, gy = this.look.y * 6, T = [];
    const put = (i, x, y, len, ang, o = 1) => { T[i] = {x, y, len, ang, o}; };
    const row = [0, 2, 3, 1];
    if (this.press) { put(0, 38, 44.6, 11, 32); put(2, 38, 51.4, 11, -32); put(1, 62, 44.6, 11, -32); put(3, 62, 51.4, 11, 32); }
    else if (s === 'idle') {
      const len = this.blinking ? 0.5 : this.hover ? 17 : 12;
      put(0, 38 + gx, 48 + gy, len, 90); put(1, 62 + gx, 48 + gy, len, 90);
    } else if (s === 'thinking') row.forEach((i, k) => put(i, 32 + k * 12, 49, 10, t * 260 - k * 42));
    else if (s === 'streaming') row.forEach((i, k) => put(i, 32 + k * 12, 49, 5 + 17 * Math.abs(Math.sin(t * 7 + k * 1.7) * Math.cos(t * 2.3 + k)), 90));
    else if (s === 'finished') { put(0, 34.5, 48, 11, -40); put(2, 42.5, 48, 11, 40); put(3, 57.5, 48, 11, -40); put(1, 65.5, 48, 11, 40); }
    else { put(0, 37, 50, 12, 0, 0.6); put(1, 63, 50, 12, 0, 0.6); }
    const spin = s === 'thinking' && !this.press;
    this.parts.forEach((p, i) => {
      const target = T[i] || {...T[i % 2], o: 0};
      p.x = ease(p.x, target.x, dt, 16); p.y = ease(p.y, target.y, dt, 16); p.len = ease(p.len, target.len, dt, this.blinking ? 40 : 16); p.o = ease(p.o, target.o, dt, 14);
      if (spin) p.ang = target.ang; else { const diff = ((target.ang - p.ang + 90) % 180 + 180) % 180 - 90; p.ang += diff * (1 - Math.exp(-dt * 13)); }
      const a = p.ang * Math.PI / 180, dx = Math.cos(a) * p.len / 2, dy = Math.sin(a) * p.len / 2;
      set(p.node, {x1: p.x - dx, y1: p.y - dy, x2: p.x + dx, y2: p.y + dy, opacity: p.o});
    });
    parallax(this);
  }
}

// J · 像素生物：D's dots become the whole body. Each Bot ID grows its own mirrored
// 7x7 creature; it marches while thinking and chatters while streaming.
class Critter extends Avatar {
  build() {
    listen(this);
    let seed = hash(JSON.stringify(this.shape) + 'critter');
    const chance = p => { seed = Math.imul(seed ^ (seed >>> 15), 2246822507) + 0x9e3779b9 | 0; return ((seed >>> 0) % 1000) / 1000 < p; };
    const grid = Array.from({length: 7}, () => new Array(7).fill(false)), legsA = new Array(7).fill(false), legsB = new Array(7).fill(false);
    const mirror = (row, c, v) => { row[c] = v; row[6 - c] = v; };
    for (let r = 1; r <= 4; r++) for (let c = 1; c <= 3; c++) mirror(grid[r], c, true);
    for (let c = 1; c <= 3; c++) { mirror(grid[0], c, chance(0.4)); mirror(grid[5], c, chance(0.7)); }
    for (let r = 2; r <= 4; r++) mirror(grid[r], 0, chance(0.5));
    const feet = [1, 2, 3].filter(() => chance(0.5)); if (!feet.length) feet.push(1);
    for (const c of feet) { mirror(legsA, c, true); mirror(legsB, c === 1 ? 2 : c - 1, true); }
    this.grid = grid; this.legs = [legsA, legsB];
    this.g = el('g', {}, this.root);
    this.cells = grid.map((row, r) => row.map((_, c) => el('rect', {x: 8 + c * 12, y: 6 + r * 12, width: 12.3, height: 12.3}, this.g)));
    this.eyes = [0, 1].map(() => el('rect', {width: 12.3, height: 12.3}, this.g));
    this.mouth = [2, 3, 4].map(c => el('rect', {x: 8 + c * 12, y: 6 + 4 * 12, width: 12.3, height: 12.3}, this.g));
  }
  recolor() {
    const c = paint(this.hue);
    for (const row of this.cells) for (const cell of row) set(cell, {fill: c.body});
    for (const node of [...this.eyes, ...this.mouth]) set(node, {fill: c.dark});
  }
  draw() {
    const t = this.t, s = this.state, step = Math.floor(t * 4.5);
    if (s !== this.seen) { this.seen = s; this.again = s === 'finished'; }
    if (this.again && this.sinceState > 0.42) { this.again = false; this.hopV = -130; }
    const frame = s === 'thinking' ? step % 2 : s === 'finished' && this.sinceState < 1 ? Math.floor(t * 9) % 2 : 0;
    const sit = s === 'blocked';
    this.cells.forEach((row, r) => row.forEach((cell, c) => set(cell, {opacity: +(r === 6 ? !sit && this.legs[frame][c] : this.grid[r][c])})));
    const sway = s === 'thinking' ? [0, 6, 0, -6][step % 4] : 0;
    this.g.setAttribute('transform', `translate(${sway} ${sit ? 6 : 0})`);
    const gx = s === 'idle' ? clamp(Math.round(this.look.x * 2.2), -1, 1) : 0;
    const gy = s === 'thinking' ? -1 : s === 'blocked' ? 1 : s === 'idle' ? clamp(Math.round(this.look.y * 2.2), -1, 1) : 0;
    const shut = this.blinking || this.press, tall = this.hover && s === 'idle' && !shut;
    this.eyes.forEach((eye, i) => set(eye, {x: 8 + (2 + i * 2 + gx) * 12, y: 6 + (2 + gy) * 12 - (tall ? 6 : 0) + (shut ? 8 : 0), height: shut ? 4.3 : tall ? 18.3 : 12.3}));
    const open = s === 'streaming' ? Math.floor(t * 8) % 3 : s === 'finished' ? 2 : 0;
    this.mouth.forEach((node, i) => set(node, {opacity: +(open === 2 || (open === 1 && i === 1))}));
  }
}

// K · 字符脸：the face is typed, not drawn. A chat bot whose expressions are text.
class Kaomoji extends Avatar {
  build() {
    body(this);
    this.text = el('text', {x: 50, y: 58, 'text-anchor': 'middle', 'font-family': 'ui-monospace, Consolas, "Cascadia Mono", monospace', 'font-weight': 700, 'font-size': 27, 'letter-spacing': 0.5}, this.face);
    this.shown = ''; this.flip = 1;
  }
  recolor() { const c = paint(this.hue); set(this.body, {fill: c.body}); set(this.text, {fill: c.dark}); }
  draw(dt) {
    const t = this.t, s = this.state;
    const face = this.press ? '>_<' : {
      idle: this.blinking ? '-_-' : this.hover ? 'O_O' : 'o_o',
      thinking: ['.  ', '.. ', '...', ' ..', '  .'][Math.floor(t * 4.5) % 5],
      streaming: ['o_o', 'o-o', 'oOo', 'o-o'][Math.floor(t * 8) % 4],
      finished: '^_^',
      blocked: '-_-',
    }[s];
    const key = this.press ? 'press' : s + (s === 'idle' ? this.hover : '');
    if (key !== this.key) { this.key = key; this.flip = 0; }
    this.flip = ease(this.flip, 1, dt, 16);
    if (face !== this.shown) { this.text.textContent = face; this.shown = face; }
    const gx = s === 'idle' ? this.look.x * 6 : 0, gy = s === 'idle' ? this.look.y * 5 : 0;
    set(this.text, {'xml:space': 'preserve', transform: `translate(${50 + gx} ${50 + gy}) scale(1 ${0.25 + 0.75 * this.flip}) translate(-50 -50)`, opacity: s === 'blocked' ? 0.6 : 1});
    parallax(this);
  }
}

window.AvatarLab.LiveDots = LiveDots;
Object.assign(kinds, {dots: LiveDots, sticks: Sticks, critter: Critter, kaomoji: Kaomoji});
(window.AvatarDirections = window.AvatarDirections || []).push(
  {kind: 'dots', title: 'H · 活点', en: 'Live dots', shape: 'squircle',
    pitch: 'D 的点离开了格子。五颗点带着弹性分裂、合并、拉长，每次切换都是一次物理运动。',
    notes: {idle: '两颗眼睛跟随指针；悬停睁大，按住眯成线', thinking: '分裂出第三颗点，依次弹跳', streaming: '五颗点拉长成跳动的柱', finished: '五颗点排成对勾，轻跳一下', blocked: '压扁成两条暗淡的横杠，整体褪色'}},
  {kind: 'sticks', title: 'I · 火柴', en: 'Sticks', shape: 'squircle',
    pitch: '四根小棍靠滑动和旋转拼出所有表情，像翻牌显示器一样有机械感。',
    notes: {idle: '两根竖棍当眼睛；悬停变长，按住拼成 > <', thinking: '四根棍依次旋转', streaming: '四根棍伸缩成音柱', finished: '两两拼成 ^ ^ 笑眼，轻跳一下', blocked: '倒成两条暗淡的横杠，整体褪色'}},
  {kind: 'critter', title: 'J · 像素生物', en: 'Pixel critter', shape: 'squircle',
    pitch: 'D 的点长成了整个身体。每个 Bot ID 生成一只独一无二的对称像素生物。',
    notes: {idle: '眼睛按像素跟随指针；悬停睁大，按住闭眼', thinking: '眼睛上翻，左右踏步', streaming: '嘴巴一张一合', finished: '张嘴欢呼，连跳两下', blocked: '收起腿坐下，眼睛下垂，整体褪色'}},
  {kind: 'kaomoji', title: 'K · 字符脸', en: 'Typed face', shape: 'squircle',
    pitch: '脸是打出来的字符。聊天 Bot 用文字做表情，表情库可以无限扩展。',
    notes: {idle: 'o_o 跟随指针；悬停 O_O，按住 >_<', thinking: '省略号来回滚动', streaming: '嘴巴字符交替开合', finished: '^_^，轻跳一下', blocked: '-_-，整体褪色'}},
);
})();
