// Round six: more unrelated directions. All of them keep the coloured tile and
// dark ink that D, H, K and T share, but each speaks a different "language".
(() => {
const {Avatar, kinds, el, set, ease, clamp, bodyPath, paint} = window.AvatarLab;
const TAU = Math.PI * 2;
function listen(a) {
  a.hover = false; a.press = false;
  a.host.addEventListener('pointerenter', () => { a.hover = true; });
  a.host.addEventListener('pointerleave', () => { a.hover = false; a.press = false; });
  a.host.addEventListener('pointerdown', () => { a.press = true; });
  a.host.addEventListener('pointerup', () => { a.press = false; });
}
const envelope = (t, k = 0) => Math.abs(Math.sin(t * 4.2 + k * 1.9) * Math.cos(t * 1.7 + k * 0.7));
const tile = a => { a.body = el('path', {d: bodyPath(a.shape, 50, 50, 46)}, a.root); listen(a); };

// U · 液面：the tile is a vessel. The liquid tilts, sloshes, bubbles, fills, drains.
class Liquid extends Avatar {
  build() {
    tile(this);
    const clip = el('clipPath', {id: this.uid + 'l'}, this.svg); el('path', {d: bodyPath(this.shape, 50, 50, 46)}, clip);
    const g = el('g', {'clip-path': `url(#${this.uid}l)`}, this.root);
    this.liquid = el('path', {}, g);
    this.bubbles = [0, 1, 2].map(() => el('circle', {r: 3.6}, g));
    this.v = {level: 0.45, tilt: 0, amp: 1.2, slosh: 0, sloshV: 0};
  }
  recolor() { const c = paint(this.hue); set(this.body, {fill: c.body}); set(this.liquid, {fill: c.dark}); for (const b of this.bubbles) set(b, {fill: c.body}); }
  poke() { super.poke(); this.v.sloshV += 130; }
  draw(dt) {
    const t = this.t, s = this.state, v = this.v;
    if (s !== this.seen) { if (this.seen) v.sloshV += 70; this.seen = s; }
    const [level, amp] = this.press ? [0.28, 0.4] : {idle: [this.hover ? 0.6 : 0.45, 1.2], thinking: [0.52, 1.4], streaming: [0.5 + 0.12 * envelope(t), 5], finished: [0.84, 0.9], blocked: [0.13, 0.15]}[s];
    v.level = ease(v.level, level, dt, 7); v.amp = ease(v.amp, amp, dt, 8); v.tilt = ease(v.tilt, s === 'idle' ? this.look.x * 26 : 0, dt, 6);
    v.sloshV += (-90 * v.slosh - 5 * v.sloshV) * dt; v.slosh += v.sloshV * dt;
    const top = 96 - v.level * 92, y = x => top + (x - 50) / 50 * (v.tilt + v.slosh) + v.amp * Math.sin(x * 0.12 + t * 5);
    let d = 'M0,100';
    for (let x = 0; x <= 100; x += 5) d += `L${x},${y(x).toFixed(2)}`;
    set(this.liquid, {d: d + 'L100,100Z'});
    this.bubbles.forEach((b, i) => set(b, {cx: 32 + i * 18 + 3 * Math.sin(t * 3 + i), cy: 96 - ((t * 30 + i * 33) % Math.max(1, 92 - top)), opacity: s === 'thinking' ? 1 : 0}));
  }
}

// V · 键帽：the tile is a physical key with depth. It rises, taps itself, stays stuck.
class Keycap extends Avatar {
  build() {
    listen(this);
    this.side = el('path', {d: bodyPath(this.shape, 50, 55, 43)}, this.root);
    this.cap = el('g', {}, this.root);
    this.top = el('path', {d: bodyPath(this.shape, 50, 45, 43)}, this.cap);
    this.dots = [0, 1, 2].map(() => ({x: 50, o: 1, node: el('circle', {cy: 45, r: 6}, this.cap)}));
    this.check = el('path', {d: 'M32,46 L45,58 L69,32', fill: 'none', 'stroke-width': 8.5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round'}, this.cap);
    this.dash = el('rect', {x: 34, y: 41, width: 32, height: 8, rx: 4}, this.cap);
    this.d = 0; this.dv = 0;
  }
  recolor() { const c = paint(this.hue); set(this.side, {fill: c.mid}); set(this.top, {fill: c.body}); for (const n of [...this.dots.map(d => d.node), this.dash]) set(n, {fill: c.dark}); set(this.check, {stroke: c.dark}); }
  poke() { super.poke(); this.dv += 160; }
  draw(dt) {
    const t = this.t, s = this.state;
    const depth = this.press ? 9 : s === 'blocked' ? 7.5 : s === 'streaming' ? 9 * Math.max(0, Math.sin(t * 13)) * (0.4 + 0.6 * envelope(t)) : s === 'thinking' ? 2.5 * Math.max(0, Math.sin(t * 5)) : this.hover ? -2.5 : 0;
    this.dv += (-520 * (this.d - depth) - 28 * this.dv) * dt; this.d = clamp(this.d + this.dv * dt, -4, 10);
    this.cap.setAttribute('transform', `translate(0 ${this.d.toFixed(2)})`);
    const dots = s === 'idle' || s === 'streaming' || s === 'thinking', spread = s === 'thinking' ? 16 : 0, step = Math.floor(t * 5) % 3;
    this.dots.forEach((dot, i) => {
      dot.x = ease(dot.x, 50 + (i - 1) * spread + (s === 'idle' ? this.look.x * 12 : 0), dt, 14);
      dot.o = ease(dot.o, !dots ? 0 : s === 'thinking' ? (i === step ? 1 : 0.3) : 1, dt, 18);
      set(dot.node, {cx: dot.x, cy: 45 + (s === 'idle' ? this.look.y * 9 : 0), r: s === 'idle' && this.blinking ? 3 : 6, opacity: dot.o});
    });
    set(this.check, {opacity: +(s === 'finished')}); set(this.dash, {opacity: s === 'blocked' ? 0.55 : 0});
  }
}

// W · 双轮：two tape reels. They turn with attention, counter-rotate, spin, stop.
class Reels extends Avatar {
  build() {
    tile(this);
    this.g = el('g', {}, this.root);
    this.tape = el('path', {fill: 'none', 'stroke-width': 4.5, 'stroke-linecap': 'round'}, this.g);
    this.reels = [31, 69].map(x => {
      const g = el('g', {}, this.g); el('circle', {r: 15.5, class: 'ink'}, g); el('circle', {r: 4.2, class: 'hole'}, g);
      for (let i = 0; i < 3; i++) el('circle', {cx: 9.6 * Math.cos(i * TAU / 3), cy: 9.6 * Math.sin(i * TAU / 3), r: 2.7, class: 'hole'}, g);
      return {g, x, a: 0, speed: 0, sy: 1};
    });
    this.slack = 3;
  }
  recolor() { const c = paint(this.hue); set(this.body, {fill: c.body}); set(this.tape, {stroke: c.dark}); for (const n of this.g.querySelectorAll('.ink')) set(n, {fill: c.dark}); for (const n of this.g.querySelectorAll('.hole')) set(n, {fill: c.body}); }
  poke() { super.poke(); for (const r of this.reels) r.speed += 900; }
  draw(dt) {
    const t = this.t, s = this.state;
    this.reels.forEach((r, i) => {
      const want = s === 'idle' ? 25 + this.look.x * 260 + (this.hover ? 160 : 0) : s === 'thinking' ? (i ? 150 : -150) : s === 'streaming' ? 420 + 300 * envelope(t) : 0;
      r.speed = ease(r.speed, this.press ? 0 : want, dt, s === 'blocked' ? 2.5 : 6); r.a += r.speed * dt;
      r.sy = ease(r.sy, this.blinking || this.press ? 0.2 : s === 'blocked' ? 0.72 : 1, dt, 30);
      r.g.setAttribute('transform', `translate(${r.x + this.look.x * 4} ${46 + this.look.y * 4}) scale(1 ${r.sy}) rotate(${r.a.toFixed(1)})`);
    });
    this.slack = ease(this.slack, s === 'finished' ? 11 : s === 'streaming' ? 2 + 5 * envelope(t * 2) : s === 'blocked' ? 0 : 3, dt, 12);
    set(this.tape, {d: `M33,72 Q50,${72 + this.slack * 2} 67,72`, opacity: s === 'blocked' ? 0.5 : 1});
  }
}

// X · 指针：an instrument dial. One needle points, sweeps, flickers, pegs, drops.
const TICKS = [-75, -50, -25, 0, 25, 50, 75];
class Dial extends Avatar {
  build() {
    tile(this);
    this.ticks = TICKS.map(a => { const r = a * Math.PI / 180, x = Math.sin(r), y = -Math.cos(r); return el('line', {x1: 50 + x * 31, y1: 68 + y * 31, x2: 50 + x * 39, y2: 68 + y * 39, 'stroke-width': 5, 'stroke-linecap': 'round'}, this.root); });
    this.needle = el('line', {x1: 50, y1: 68, x2: 50, y2: 42, 'stroke-width': 6.5, 'stroke-linecap': 'round'}, this.root);
    this.hub = el('circle', {cx: 50, cy: 68, r: 7.5}, this.root);
    this.a = 0; this.av = 0;
  }
  recolor() { const c = paint(this.hue); set(this.body, {fill: c.body}); for (const n of [...this.ticks, this.needle]) set(n, {stroke: c.dark}); set(this.hub, {fill: c.dark}); }
  poke() { super.poke(); this.av += 900 * (Math.random() < 0.5 ? -1 : 1); }
  draw(dt) {
    const t = this.t, s = this.state;
    const want = this.press ? -75 : s === 'idle' ? clamp(this.look.x * 190, -65, 65) + (this.hover ? 5 * Math.sin(t * 28) : 0) : s === 'thinking' ? 58 * Math.sin(t * 2.3)
      : s === 'streaming' ? -20 + 85 * envelope(t * 1.6) : s === 'finished' ? 75 : -75;
    this.av += (-190 * (this.a - want) - 15 * this.av) * dt; this.a = clamp(this.a + this.av * dt, -88, 88);
    this.needle.setAttribute('transform', `rotate(${this.a.toFixed(2)} 50 68)`);
    this.ticks.forEach((tick, i) => set(tick, {opacity: s === 'blocked' ? 0.3 : TICKS[i] <= this.a + 8 ? 1 : 0.28}));
    set(this.needle, {opacity: s === 'blocked' ? 0.55 : 1});
  }
}

// Y · 星座：four nodes and their links. The network rearranges itself.
const LAYOUT = {
  idle: [[30, 36], [68, 30], [72, 68], [34, 70]], streaming: [[20, 50], [40, 50], [60, 50], [80, 50]],
  finished: [[25, 52], [41, 67], [58, 49], [76, 30]], blocked: [[22, 74], [42, 79], [61, 76], [80, 79]],
};
const LINKS = [[0, 1, 1], [1, 2, 1], [2, 3, 1], [3, 0, 0], [0, 2, 0]];
class Constellation extends Avatar {
  build() {
    tile(this);
    this.links = LINKS.map(() => el('line', {'stroke-width': 3.6, 'stroke-linecap': 'round'}, this.root));
    this.nodes = [0, 1, 2, 3].map(i => ({x: 50, y: 50, vx: 0, vy: 0, node: el('circle', {r: i ? 5.6 : 7.4}, this.root)}));
    this.pulse = el('circle', {r: 3}, this.root); this.loop = 1; this.chain = 1;
  }
  recolor() { const c = paint(this.hue); set(this.body, {fill: c.body}); for (const n of this.links) set(n, {stroke: c.dark}); for (const n of this.nodes) set(n.node, {fill: c.dark}); set(this.pulse, {fill: c.light}); }
  poke() { super.poke(); for (const n of this.nodes) { n.vx += (Math.random() - 0.5) * 420; n.vy += (Math.random() - 0.5) * 420; } }
  draw(dt) {
    const t = this.t, s = this.state;
    this.nodes.forEach((n, i) => {
      let x, y;
      if (s === 'thinking') { const a = t * 1.5 + i * TAU / 4; x = 50 + 25 * Math.cos(a); y = 50 + 25 * Math.sin(a); }
      else {
        [x, y] = LAYOUT[s][i];
        if (s === 'idle') { const reach = this.hover ? 1.18 : 1; x = 50 + (x - 50) * reach + this.look.x * (5 + i * 4); y = 50 + (y - 50) * reach + this.look.y * (5 + i * 4) + 1.5 * Math.sin(t * 1.6 + i * 2); }
        if (s === 'streaming') y += 13 * Math.sin(t * 7 - i * 1.2);
        if (this.press) { x = 50 + (x - 50) * 0.45; y = 50 + (y - 50) * 0.45; }
      }
      if (!this.started) { n.x = x; n.y = y; }
      n.vx += (-300 * (n.x - x) - 22 * n.vx) * dt; n.vy += (-300 * (n.y - y) - 22 * n.vy) * dt; n.x += n.vx * dt; n.y += n.vy * dt;
      set(n.node, {cx: n.x, cy: n.y});
    });
    this.started = true;
    this.loop = ease(this.loop, +(s === 'idle' || s === 'thinking'), dt, 10); this.chain = ease(this.chain, s === 'blocked' ? 0.18 : 1, dt, 10);
    LINKS.forEach(([a, b, chain], i) => set(this.links[i], {x1: this.nodes[a].x, y1: this.nodes[a].y, x2: this.nodes[b].x, y2: this.nodes[b].y, opacity: chain ? this.chain : this.loop}));
    const u = (t * 2.2) % 4, k = Math.floor(u), a = this.nodes[k], b = this.nodes[(k + 1) % 4], f = u - k;
    set(this.pulse, {cx: a.x + (b.x - a.x) * f, cy: a.y + (b.y - a.y) * f, opacity: +(s === 'thinking')});
  }
}

// Z · 缺口环：one ring with a gap. The gap faces you, spins, breathes, closes.
class Ring extends Avatar {
  build() {
    tile(this);
    this.arc = el('path', {fill: 'none', 'stroke-width': 10.5, 'stroke-linecap': 'round'}, this.root);
    this.dot = el('circle', {cx: 50, cy: 50}, this.root);
    this.dir = 0; this.span = 290; this.core = 0;
  }
  recolor() { const c = paint(this.hue); set(this.body, {fill: c.body}); set(this.arc, {stroke: c.dark}); set(this.dot, {fill: c.dark}); }
  draw(dt) {
    const t = this.t, s = this.state; let span, core = 0, dir = this.dir;
    if (s === 'idle') { span = this.press ? 359 : this.blinking ? 345 : this.hover ? 245 : 292; if (Math.hypot(this.look.x, this.look.y) > 0.04) dir = Math.atan2(this.look.y, this.look.x); }
    else if (s === 'thinking') { span = 95; this.dir = dir = t * 6.2; }
    else if (s === 'streaming') { span = 190 + 120 * envelope(t); this.dir = dir = t * 1.6; core = 3 + 6 * envelope(t * 1.3, 2); }
    else if (s === 'finished') { span = 359.5; core = 8; }
    else { span = 300; dir = Math.PI / 2; }
    const diff = Math.atan2(Math.sin(dir - this.dir), Math.cos(dir - this.dir)); this.dir += diff * (1 - Math.exp(-dt * 9));
    this.span = ease(this.span, span, dt, s === 'thinking' ? 14 : 11); this.core = ease(this.core, core, dt, 16);
    const from = this.dir + (360 - this.span) * Math.PI / 360, to = from + this.span * Math.PI / 180, R = 25;
    set(this.arc, {d: `M${50 + R * Math.cos(from)},${50 + R * Math.sin(from)} A${R},${R} 0 ${this.span > 180 ? 1 : 0} 1 ${50 + R * Math.cos(to)},${50 + R * Math.sin(to)}`, opacity: s === 'blocked' ? 0.5 : 1});
    set(this.dot, {r: this.core});
  }
}

Object.assign(kinds, {liquid: Liquid, keycap: Keycap, reels: Reels, dial: Dial, stars: Constellation, ring: Ring});
(window.AvatarDirections = window.AvatarDirections || []).push(
  {kind: 'liquid', title: 'U · 液面', en: 'Liquid', shape: 'squircle',
    pitch: '头像是一个容器，里面装着液体。倾斜、晃动、冒泡、涨满、见底，全靠物理。',
    notes: {idle: '液面朝指针方向倾斜；悬停上涨，点击会晃', thinking: '气泡从底部升起', streaming: '液面起大浪', finished: '涨到接近满，轻跳一下', blocked: '只剩底部一层，整体褪色'}},
  {kind: 'keycap', title: 'V · 键帽', en: 'Keycap', shape: 'squircle',
    pitch: '头像是一颗有厚度的实体按键。会浮起、自己敲击、卡住不弹。',
    notes: {idle: '键面上的点跟随指针；悬停浮起，按住压到底', thinking: '三个点依次点亮，键帽轻轻起伏', streaming: '键帽自己连续敲击', finished: '键面显示对勾，轻跳一下', blocked: '键帽卡在按下的位置，整体褪色'}},
  {kind: 'reels', title: 'W · 双轮', en: 'Reels', shape: 'squircle',
    pitch: '两个磁带轮。转得快慢和方向就是状态，下面一段磁带松紧变化。',
    notes: {idle: '两轮慢转，朝指针一侧转得更快；眨眼时压扁', thinking: '两轮反向转动', streaming: '两轮高速同向转，磁带抖动', finished: '停转，磁带垂成一个弧，轻跳一下', blocked: '慢慢停下并压扁，整体褪色'}},
  {kind: 'dial', title: 'X · 指针', en: 'Dial', shape: 'squircle',
    pitch: '一块仪表。只有一根指针，指向、摆动、抖动、打满、归零。',
    notes: {idle: '指针指向指针所在的一侧；悬停时轻颤，点击会被拨动', thinking: '指针左右来回扫', streaming: '像音量表一样跳动', finished: '打到最右并点亮全部刻度，轻跳一下', blocked: '跌回最左，整体褪色'}},
  {kind: 'stars', title: 'Y · 星座', en: 'Constellation', shape: 'squircle',
    pitch: '四个节点和它们之间的连线。网络自己重新排布。',
    notes: {idle: '松散的四边形朝指针探；悬停张开，按住收拢', thinking: '节点绕圈，一个光点沿连线传递', streaming: '排成一条链起伏', finished: '连成一个对勾，轻跳一下', blocked: '连线变淡，节点沉到底部，整体褪色'}},
  {kind: 'ring', title: 'Z · 缺口环', en: 'Ring', shape: 'squircle',
    pitch: '一个带缺口的环。缺口朝向你，转起来是加载，闭合就是完成。',
    notes: {idle: '缺口朝向指针；悬停张大，按住闭合', thinking: '只剩一小段弧快速旋转', streaming: '弧长随语速伸缩，中心一点跟着跳', finished: '闭合成完整的环，中心亮起，轻跳一下', blocked: '缺口朝下，变暗，整体褪色'}},
);
})();
