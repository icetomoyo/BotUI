// Round two: F fuses A (visor) with D (dot matrix); G puts a scope line in the visor.
// Both react to hover, press and poke on top of the five product states.
(() => {
const {Avatar, kinds, el, set, ease, clamp, bodyPath, paint} = window.AvatarLab;
const ORDER = ['idle', 'thinking', 'streaming', 'finished', 'blocked'];

class Interactive extends Avatar {
  listen() {
    this.hover = false; this.press = false;
    this.host.addEventListener('pointerenter', () => { this.hover = true; });
    this.host.addEventListener('pointerleave', () => { this.hover = false; this.press = false; });
    this.host.addEventListener('pointerdown', () => { this.press = true; });
    this.host.addEventListener('pointerup', () => { this.press = false; });
  }
  visor() {
    this.body = el('path', {d: bodyPath(this.shape, 50, 50, 46)}, this.root);
    this.face = el('g', {}, this.root);
    this.band = el('rect', {x: 15, y: 33.5, width: 70, height: 31, rx: 15.5}, this.face);
  }
  parallax() { this.face.setAttribute('transform', `translate(${this.look.x * 3} ${this.look.y * 3})`); }
}

// F · 面罩点阵：the visor is a 7x3 LED strip. Dots nearly touch, so glyphs read as
// solid shapes at 24px and as LEDs at large sizes.
const COLS = 7, ROWS = 3, PITCH = 8.6;
class LedVisor extends Interactive {
  build() {
    this.visor(); this.listen();
    this.dots = []; this.level = new Float32Array(COLS * ROWS);
    this.offset = Array.from({length: COLS * ROWS}, () => ({x: 0, y: 0, vx: 0, vy: 0}));
    for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) this.dots.push(el('circle', {}, this.face));
  }
  recolor() { const c = paint(this.hue); set(this.body, {fill: c.body}); set(this.band, {fill: c.dark}); for (const dot of this.dots) set(dot, {fill: c.light}); }
  poke() {
    super.poke();
    this.offset.forEach((o, i) => { const c = i % COLS - 3, r = Math.floor(i / COLS) - 1; o.vx += c * 22 + (Math.random() - 0.5) * 60; o.vy += r * 45 + (Math.random() - 0.5) * 60; });
  }
  draw(dt) {
    const t = this.t, s = this.state, on = new Float32Array(COLS * ROWS);
    const light = (c, r, v = 1) => { if (c >= 0 && c < COLS && r >= 0 && r < ROWS) on[r * COLS + c] = Math.max(on[r * COLS + c], v); };
    const glyph = cells => { for (const [c, r] of cells) light(c, r); };
    if (this.press) glyph([[1, 0], [2, 1], [1, 2], [5, 0], [4, 1], [5, 2]]);
    else if (s === 'idle') {
      const gx = clamp(Math.round(this.look.x * 2.4), -1, 1), low = this.look.y > 0.12;
      const rows = this.hover ? [0, 1, 2] : low ? [1, 2] : [0, 1];
      for (const c of [1, 2, 4, 5]) for (const r of this.blinking ? [rows[rows.length - 1]] : rows) light(c + gx, r);
    } else if (s === 'thinking') {
      const phase = (t * 1.5) % 2, x = (phase < 1 ? phase : 2 - phase) * (COLS - 1);
      for (let c = 0; c < COLS; c++) { const b = Math.max(0, 1 - Math.abs(c - x) / 1.7); light(c, 1, b); light(c, 0, b * b * b); light(c, 2, b * b * b); }
    } else if (s === 'streaming') {
      for (let c = 0; c < COLS; c++) { const a = Math.abs(Math.sin(t * 6 + c * 1.7) * Math.cos(t * 2.3 + c * 0.6)); light(c, 1, 0.55 + 0.45 * a); if (a > 0.42) { light(c, 0); light(c, 2); } }
    } else if (s === 'finished') glyph([[0, 1], [1, 0], [2, 1], [4, 1], [5, 0], [6, 1]]);
    else for (const c of [0, 1, 2, 4, 5, 6]) light(c, 1, 0.6);
    this.parallax();
    this.dots.forEach((dot, i) => {
      const o = this.offset[i];
      o.vx += (-320 * o.x - 17 * o.vx) * dt; o.vy += (-320 * o.y - 17 * o.vy) * dt; o.x += o.vx * dt; o.y += o.vy * dt;
      this.level[i] = ease(this.level[i], on[i], dt, 24);
      set(dot, {cx: 50 + (i % COLS - 3) * PITCH + o.x, cy: 49 + (Math.floor(i / COLS) - 1) * PITCH + o.y, r: 1.1 + 2.8 * this.level[i], opacity: 0.1 + 0.9 * this.level[i]});
    });
  }
}

// G · 示波：the visor holds one continuous trace. Two bumps on the line are the eyes.
class ScopeVisor extends Interactive {
  build() {
    this.visor(); this.listen();
    this.trace = el('path', {fill: 'none', 'stroke-width': 4.6, 'stroke-linecap': 'round', 'stroke-linejoin': 'round'}, this.face);
    this.weights = ORDER.map(s => +(s === this.state)); this.amp = 9; this.kick = 0; this.kickV = 0;
  }
  recolor() { const c = paint(this.hue); set(this.body, {fill: c.body}); set(this.band, {fill: c.dark}); set(this.trace, {stroke: c.light}); }
  poke() { super.poke(); this.kickV += 90; }
  draw(dt) {
    const t = this.t, s = this.state, bump = (x, at, width) => Math.exp(-((x - at) ** 2) / (2 * width * width));
    let total = 0;
    this.weights = this.weights.map((w, i) => { const next = ease(w, +(ORDER[i] === s), dt, 11); total += next; return next; });
    const want = this.press ? -7 : this.blinking ? 0.6 : this.hover ? 12.5 : 9;
    this.amp = ease(this.amp, want, dt, this.blinking ? 40 : 14);
    this.kickV += (-300 * this.kick - 12 * this.kickV) * dt; this.kick += this.kickV * dt;
    const gx = this.look.x * 8, cycle = (t * 0.95) % 1, sweep = cycle < 0.7 ? cycle / 0.7 : 1, pulse = 20 + 60 * sweep * sweep * (3 - 2 * sweep);
    const forms = [
      x => -this.amp * (bump(x, 38 + gx, 4.6) + bump(x, 62 + gx, 4.6)),
      x => (-11 * bump(x, pulse, 3) + 7 * bump(x, pulse + 6, 2.6)) * (cycle < 0.7 ? 1 : 1 - (cycle - 0.7) / 0.3),
      x => 8.5 * Math.sin(Math.PI * (x - 22) / 56) * Math.sin(x * 0.42 - t * 11) * (0.6 + 0.4 * Math.sin(t * 3.1)),
      x => 8 * (1 - ((x - 50) / 28) ** 2) - 4,
      () => 0,
    ];
    let d = '';
    for (let i = 0; i <= 56; i++) {
      const x = 22 + i; let y = 0;
      forms.forEach((form, k) => { const w = this.weights[k] / total; if (w > 0.001) y += form(x) * w; });
      y += this.kick * Math.sin((x - 22) * 0.34) * Math.sin(Math.PI * (x - 22) / 56);
      d += (i ? 'L' : 'M') + x + ',' + clamp(49.5 + y, 37.5, 60.5).toFixed(2);
    }
    this.parallax();
    set(this.trace, {d, opacity: 1 - 0.5 * this.weights[4] / total});
  }
}

kinds.led = LedVisor; kinds.scope = ScopeVisor;
(window.AvatarDirections = window.AvatarDirections || []).push(
  {kind: 'led', title: 'F · 面罩点阵', en: 'A × D', shape: 'squircle',
    pitch: 'A 的眼带本身就是 D 的点阵屏。悬停会睁大眼，按住会眯眼，点击时灯珠被震散再归位。',
    notes: {idle: '点阵眼按格跟随指针；悬停睁大，按住眯眼', thinking: '光柱来回扫描', streaming: '变成跳动的声波', finished: '拼出一对笑眼，轻跳一下', blocked: '两条暗淡的横杠，整体褪色'}},
  {kind: 'scope', title: 'G · 示波', en: 'Scope line', shape: 'squircle',
    pitch: '眼带里只有一条连续的线，线上鼓起的两个包就是眼睛。点击时整条线会抖一下。',
    notes: {idle: '两个鼓包跟随指针；悬停鼓得更高，按住反向凹陷', thinking: '一个脉冲从左跑到右，停顿后再来', streaming: '变成滚动的波形', finished: '整条线弯成微笑，轻跳一下', blocked: '变成一条暗淡的平线，整体褪色'}},
);
})();
