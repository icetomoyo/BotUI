// Directions added after research: D dot matrix, E single line.
(() => {
const {Avatar, kinds, el, set, ease, clamp, bodyPath, paint} = window.AvatarLab;
const TAU = Math.PI * 2;
function hash(text) { let h = 2166136261; for (const c of text) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; }

// D · 点阵：a 5x5 dot grid. Every state is a glyph; dots spring on and off.
const RING = [[1, 1], [2, 1], [3, 1], [3, 2], [3, 3], [2, 3], [1, 3], [1, 2]];
const EYES = [
  [[1, 1], [1, 2], [3, 1], [3, 2]],
  [[1, 1], [1, 2], [3, 1], [3, 2], [2, 3]],
  [[1, 1], [3, 1], [1, 3], [2, 3], [3, 3]],
];
class Matrix extends Avatar {
  build() {
    this.body = el('path', {d: bodyPath(this.shape, 50, 50, 46)}, this.root);
    this.dots = []; this.level = new Float32Array(25);
    for (let r = 0; r < 5; r++) for (let c = 0; c < 5; c++) this.dots.push(el('circle', {cx: 50 + (c - 2) * 12.5, cy: 50 + (r - 2) * 12.5}, this.root));
    this.variant = this.eyes ?? 0;
  }
  recolor() { const c = paint(this.hue); set(this.body, {fill: c.body}); for (const dot of this.dots) set(dot, {fill: c.dark}); }
  draw(dt) {
    const t = this.t, s = this.state, on = new Float32Array(25);
    const light = (c, r, v = 1) => { if (c >= 0 && c < 5 && r >= 0 && r < 5) on[r * 5 + c] = Math.max(on[r * 5 + c], v); };
    if (s === 'idle') {
      const gx = clamp(Math.round(this.look.x * 1.7), -1, 1), gy = clamp(Math.round(this.look.y * 1.7), -1, 1);
      for (const [c, r] of EYES[this.variant]) if (!(this.blinking && r === 1)) light(c + gx, r + gy);
    } else if (s === 'thinking') {
      const head = Math.floor(t * 10) % 8;
      [1, 0.55, 0.28].forEach((v, i) => { const [c, r] = RING[(head - i + 8) % 8]; light(c, r, v); });
    } else if (s === 'streaming') {
      for (let c = 0; c < 5; c++) { const height = 1 + Math.floor(4.6 * Math.abs(Math.sin(t * 5.5 + c * 1.9) * Math.cos(t * 2.1 + c * 0.7))); for (let i = 0; i < height; i++) light(c, 4 - i); }
    } else if (s === 'finished') {
      for (const [c, r] of [[0, 2], [1, 3], [2, 2], [3, 1], [4, 0]]) light(c, r);
    } else for (const [c, r] of [[0, 2], [1, 2], [3, 2], [4, 2]]) light(c, r);
    this.dots.forEach((dot, i) => {
      this.level[i] = ease(this.level[i], on[i], dt, 22);
      set(dot, {r: 1.3 + 4.3 * this.level[i], opacity: 0.14 + 0.86 * this.level[i]});
    });
  }
}

// E · 一笔：no body at all. One thick line with a head, re-drawing itself per state.
function outline(shape, th) {
  const {m = 0, p = 2, rot = 0, sy = 1} = shape;
  const a = th - rot;
  const r = m ? Math.pow(Math.pow(Math.abs(Math.cos(m * a / 4)), p) + Math.pow(Math.abs(Math.sin(m * a / 4)), p), -1 / p) / Math.pow(2, 0.5 - 1 / p) : 1;
  return [50 + Math.cos(th) * r * 38, 50 + Math.sin(th) * r * 38 * sy];
}
const ORDER = ['idle', 'thinking', 'streaming', 'finished', 'blocked'];
class Line extends Avatar {
  build() {
    this.line = el('path', {fill: 'none', 'stroke-width': 11.5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round'}, this.root);
    this.head = el('circle', {r: 8}, this.root);
    this.weights = ORDER.map(s => +(s === this.state)); this.turn = -Math.PI / 4;
  }
  recolor() { const c = paint(this.hue); set(this.line, {stroke: c.body}); set(this.head, {fill: c.mid}); }
  draw(dt) {
    const t = this.t, s = this.state, N = 72;
    const want = Math.hypot(this.look.x, this.look.y) > 0.12 ? Math.atan2(this.look.y, this.look.x) : -Math.PI / 4;
    this.turn += Math.atan2(Math.sin(want - this.turn), Math.cos(want - this.turn)) * (1 - Math.exp(-dt * 5));
    let total = 0;
    this.weights = this.weights.map((w, i) => { const next = ease(w, +(ORDER[i] === s), dt, 9); total += next; return next; });
    const gap = 1.05 + 0.12 * Math.sin(t * 2), run = t * 3.4;
    const forms = [
      u => outline(this.shape, this.turn + gap / 2 + u * (TAU - gap)),
      u => { const a = run + u * TAU * 0.78; return [50 + 40 * Math.sin(a), 50 + 21 * Math.sin(2 * a)]; },
      u => [10 + 80 * u, 50 + 15 * Math.sin(u * 9.2 - t * 9) * Math.min(1, 0.35 + u * 3)],
      u => outline(this.shape, -Math.PI / 2 + u * TAU),
      u => [16 + 68 * u, 60 + 7 * Math.sin(Math.PI * u)],
    ];
    let d = '', x = 0, y = 0;
    for (let i = 0; i <= N; i++) {
      const u = i / N; x = 0; y = 0;
      forms.forEach((form, k) => { const w = this.weights[k] / total; if (w > 0.001) { const point = form(u); x += point[0] * w; y += point[1] * w; } });
      d += (i ? 'L' : 'M') + x.toFixed(2) + ',' + y.toFixed(2);
    }
    set(this.line, {d});
    const closed = this.weights[3] / total;
    set(this.head, {cx: x, cy: y, r: Math.max(0.01, 8 * (1 - closed)), opacity: 1 - closed});
  }
}

kinds.matrix = Matrix; kinds.line = Line;
(window.AvatarDirections = window.AvatarDirections || []).push(
  {kind: 'matrix', title: 'D · 点阵', en: 'Dot matrix', shape: 'squircle',
    pitch: '5×5 点阵屏。每个状态是一个字形，视线按格跳动，像一块有脾气的小显示屏。',
    notes: {idle: '点阵眼按格跟随指针，眨眼时少一行', thinking: '三个点绕圈追逐', streaming: '变成均衡器柱', finished: '拼出一个对勾，轻跳一下', blocked: '两条横杠，整体褪色'}},
  {kind: 'line', title: 'E · 一笔', en: 'Single line', shape: 'circle',
    pitch: '没有身体，只有一根带头的粗线。每个状态是它把自己重新画一遍。',
    notes: {idle: '开口的环，开口朝向指针', thinking: '沿 ∞ 字形奔跑', streaming: '变成向前推进的波', finished: '首尾相接闭合成环', blocked: '塌成一条下垂的线，褪色'}},
);
})();
