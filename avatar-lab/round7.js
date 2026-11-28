// Round seven: deliberately unconstrained by the shortlisted look. Each direction
// differs on a big axis: no body, real 3D, light instead of shape, a full figure,
// a single body part, a living plant.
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
const CHECK = [[22, 52], [41, 70], [78, 28]];
function along(points, u) { const n = points.length - 1, k = Math.min(n - 1, Math.floor(u * n)), f = u * n - k, a = points[k], b = points[k + 1]; return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]; }

// AA · 群：there is no body. A flock of particles is the Bot; the shape the flock
// takes is the expression.
class Swarm extends Avatar {
  build() {
    listen(this); this.n = 16;
    this.parts = Array.from({length: this.n}, (_, i) => ({x: 50, y: 50, vx: 0, vy: 0, k: 70 + (i * 37 % 11) * 14, node: el('circle', {r: 3.4 + (i * 53 % 7) * 0.42}, this.root)}));
  }
  recolor() { const c = paint(this.hue), tones = [c.body, c.body, c.mid, c.body, c.dark]; this.parts.forEach((p, i) => set(p.node, {fill: tones[i % 5]})); }
  poke() { super.poke(); for (const p of this.parts) { p.vx += (Math.random() - 0.5) * 700; p.vy += (Math.random() - 0.5) * 700; } }
  draw(dt) {
    const t = this.t, s = this.state, n = this.n;
    this.parts.forEach((p, i) => {
      let x, y;
      if (this.press) { const a = i * 2.4; x = 50 + 7 * Math.cos(a) * Math.sqrt(i / n); y = 50 + 7 * Math.sin(a) * Math.sqrt(i / n); }
      else if (s === 'idle') { const a = i * 2.39996 + t * 0.5, r = (5 + 21 * Math.sqrt(i / n)) * (this.hover ? 1.3 : 1), reach = 6 + 16 * i / n; x = 50 + r * Math.cos(a) + this.look.x * reach; y = 50 + r * Math.sin(a) + this.look.y * reach; }
      else if (s === 'thinking') { const a = t * (i % 2 ? 4.4 : -3.2) + i * TAU / n, r = i % 2 ? 27 : 13; x = 50 + r * Math.cos(a); y = 50 + r * Math.sin(a) * 0.8; }
      else if (s === 'streaming') { x = 6 + (i * 5.9 + t * 62) % 88; y = 50 + 13 * Math.sin(x * 0.085 + t * 3) + (i % 3 - 1) * 5; }
      else if (s === 'finished') [x, y] = along(CHECK, i / (n - 1));
      else { x = 10 + i * 80 / (n - 1); y = 88 - (i % 3 === 1 ? 6 : 0); }
      if (!this.started) { p.x = x; p.y = y; }
      p.vx += (-p.k * (p.x - x) - 0.24 * p.k * p.vx) * dt; p.vy += (-p.k * (p.y - y) - 0.24 * p.k * p.vy) * dt; p.x += p.vx * dt; p.y += p.vy * dt;
      set(p.node, {cx: p.x, cy: p.y});
    });
    this.started = true;
  }
}

// AB · 立方：a real 3D solid, projected and shaded. It turns to face you, tumbles,
// stretches, and locks into a perfect isometric pose.
const FACES = [[0, 1, 3, 2, [0, 0, -1]], [4, 6, 7, 5, [0, 0, 1]], [0, 4, 5, 1, [0, -1, 0]], [2, 3, 7, 6, [0, 1, 0]], [0, 2, 6, 4, [-1, 0, 0]], [1, 5, 7, 3, [1, 0, 0]]];
const LIGHT = [-0.42, -0.82, 0.39];
class Cube extends Avatar {
  build() {
    listen(this);
    this.shadow = el('ellipse', {cx: 50, cy: 91, ry: 4}, this.svg, true); this.svg.insertBefore(this.shadow, this.root);
    this.faces = FACES.map(() => el('path', {'stroke-linejoin': 'round', 'stroke-width': 2.4}, this.root));
    this.v = {yaw: 0.78, pitch: -0.6, sy: 1, y: 0, s: 1}; this.spin = 0;
  }
  recolor() { set(this.shadow, {fill: paint(this.hue).dark, opacity: 0.16}); }
  poke() { super.poke(); this.spin += 14; }
  draw(dt) {
    const t = this.t, s = this.state, v = this.v;
    let yaw = 0.785, pitch = -0.615, sy = 1, y = 2 * Math.sin(t * 1.7), size = 1, k = 9;
    if (s === 'idle') { yaw += this.look.x * 1.1; pitch = -0.5 - this.look.y * 0.7; if (this.hover) size = 1.1; }
    else if (s === 'thinking') { yaw = v.yaw + 2.6 * dt * 9 / k; pitch = -0.6 + 0.5 * Math.sin(t * 2.1); }
    else if (s === 'streaming') { yaw = 0.785 + 0.5 * Math.sin(t * 1.3); sy = 0.78 + 0.5 * envelope(t); k = 20; }
    else if (s === 'blocked') { yaw = 0.3; pitch = -0.22; sy = 0.55; y = 12; k = 5; }
    if (this.press) { sy = 0.5; y = 12; }
    this.spin = ease(this.spin, 0, dt, 3);
    v.yaw = (s === 'thinking' ? v.yaw + 2.6 * dt : ease(v.yaw, yaw + Math.round((v.yaw - yaw) / (TAU / 4)) * (TAU / 4), dt, k)) + this.spin * dt;
    v.pitch = ease(v.pitch, pitch, dt, k); v.sy = ease(v.sy, sy, dt, k); v.y = ease(v.y, y, dt, 8); v.s = ease(v.s, size, dt, 12);
    const ca = Math.cos(v.yaw), sa = Math.sin(v.yaw), cb = Math.cos(v.pitch), sb = Math.sin(v.pitch), S = 23 * v.s;
    const turn = ([x, y3, z]) => { const x1 = x * ca + z * sa, z1 = -x * sa + z * ca; return [x1, y3 * cb - z1 * sb, y3 * sb + z1 * cb]; };
    const pts = []; for (let i = 0; i < 8; i++) { const p = turn([i & 1 ? 1 : -1, (i & 2 ? 1 : -1) * v.sy + (1 - v.sy), i & 4 ? 1 : -1]); pts.push([50 + p[0] * S, 50 + v.y + p[1] * S]); }
    FACES.forEach((face, i) => {
      const nrm = turn(face[4]), lit = clamp(nrm[0] * LIGHT[0] + nrm[1] * LIGHT[1] + nrm[2] * LIGHT[2], -1, 1);
      const tone = `oklch(${(0.56 + 0.3 * lit).toFixed(3)} ${s === 'blocked' ? 0.04 : 0.15} ${this.hue})`;
      set(this.faces[i], {d: 'M' + face.slice(0, 4).map(k2 => pts[k2][0].toFixed(2) + ',' + pts[k2][1].toFixed(2)).join('L') + 'Z', fill: tone, stroke: tone, display: nrm[2] > 0.001 ? 'none' : 'inline'});
    });
    set(this.shadow, {rx: 24 * v.s * (1 + (1 - v.sy) * 0.3)});
  }
}

// AC · 光晕：no outline, no features. Blurred colour fields drift inside an orb.
class Orb extends Avatar {
  build() {
    listen(this);
    const clip = el('clipPath', {id: this.uid + 'o'}, this.svg); el('path', {d: bodyPath(this.shape, 50, 50, 45)}, clip);
    const blur = el('filter', {id: this.uid + 'b', x: '-60%', y: '-60%', width: '220%', height: '220%'}, this.svg); el('feGaussianBlur', {stdDeviation: 9}, blur);
    this.g = el('g', {'clip-path': `url(#${this.uid}o)`}, this.root);
    this.base = el('rect', {x: 0, y: 0, width: 100, height: 100}, this.g);
    const soft = el('g', {filter: `url(#${this.uid}b)`}, this.g);
    this.blobs = [0, 1, 2, 3].map(i => ({x: 50, y: 50, node: el('circle', {r: i === 3 ? 13 : 25}, soft)}));
    this.energy = 0.3; this.glow = 0; this.phase = 0;
  }
  recolor() {
    const h = this.hue; set(this.base, {fill: `oklch(0.6 0.17 ${h})`});
    [`oklch(0.82 0.15 ${h + 55})`, `oklch(0.5 0.2 ${h - 45})`, `oklch(0.75 0.17 ${h - 100})`, 'oklch(0.98 0.03 90)'].forEach((fill, i) => set(this.blobs[i].node, {fill}));
  }
  poke() { super.poke(); this.energy += 3; }
  draw(dt) {
    const t = this.t, s = this.state;
    const speed = this.press ? 0.1 : s === 'idle' ? (this.hover ? 1.1 : 0.45) : s === 'thinking' ? 3.2 : s === 'streaming' ? 1.2 + 3 * envelope(t) : s === 'finished' ? 0.5 : 0.04;
    this.energy = ease(this.energy, speed, dt, 5); this.phase += this.energy * dt; this.glow = ease(this.glow, s === 'finished' ? 1 : s === 'blocked' ? -0.7 : 0, dt, 6);
    const p = this.phase, reach = s === 'thinking' ? 26 : s === 'finished' ? 30 : 22, lx = s === 'idle' ? this.look.x * 26 : 0, ly = s === 'idle' ? this.look.y * 26 : 0;
    this.blobs.forEach((b, i) => {
      const a = p * (1 + i * 0.23) + i * 2.1, x = i === 3 ? 50 + lx - (s === 'idle' ? 0 : 0) + 6 * Math.cos(a) : 50 + reach * Math.cos(a) + lx * 0.4, y = i === 3 ? 44 + ly + 6 * Math.sin(a * 1.3) : 50 + reach * Math.sin(a * 1.17) + ly * 0.4;
      b.x = ease(b.x, x, dt, 8); b.y = ease(b.y, y, dt, 8);
      set(b.node, {cx: b.x, cy: b.y, r: i === 3 ? clamp(13 + 26 * this.glow + (s === 'streaming' ? 12 * envelope(t) : 0), 2, 46) : 25});
    });
    const pulse = 1 + (s === 'streaming' ? 0.07 * envelope(t) : 0) - (this.press ? 0.1 : 0);
    this.g.setAttribute('transform', `translate(50 50) scale(${pulse}) translate(-50 -50)`);
  }
}

// AD · 小人：a whole figure that acts with its body, like a tiny mime.
//            head      neck      hip       handL     handR     footL     footR
const POSE = {
  idle:      [[50, 22], [50, 36], [50, 62], [36, 56], [64, 56], [40, 91], [60, 91]],
  thinking:  [[54, 23], [51, 37], [50, 62], [39, 60], [59, 31], [41, 91], [60, 91]],
  streaming: [[54, 25], [52, 39], [48, 63], [70, 49], [72, 55], [38, 91], [56, 91]],
  finished:  [[50, 22], [50, 36], [50, 61], [27, 14], [73, 14], [39, 91], [61, 91]],
  blocked:   [[38, 48], [42, 61], [48, 82], [38, 84], [60, 76], [74, 91], [77, 84]],
};
class Figure extends Avatar {
  build() {
    listen(this);
    this.limbs = el('path', {fill: 'none', 'stroke-width': 7.5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round'}, this.root);
    this.head = el('circle', {r: 11.5}, this.root);
    this.j = POSE.idle.map(p => [...p]);
  }
  recolor() { const c = paint(this.hue); set(this.limbs, {stroke: c.mid}); set(this.head, {fill: c.body}); }
  draw(dt) {
    const t = this.t, s = this.state, pose = POSE[s].map(p => [...p]);
    if (s === 'idle') { const side = this.look.x >= 0 ? 4 : 3, up = Math.min(1, Math.hypot(this.look.x, this.look.y) * 3); pose[side][0] += (side === 4 ? 10 : -10) * up; pose[side][1] -= (34 + 5 * Math.sin(t * 9)) * up; pose[0][0] += this.look.x * 7; pose[0][1] += this.look.y * 4; if (this.hover) { pose[3][1] -= 38; pose[4][1] -= 38; } }
    if (s === 'thinking') { pose[6][1] -= Math.floor(t * 3.4) % 2 ? 0 : 5; pose[0][0] += 2 * Math.sin(t * 1.3); }
    if (s === 'streaming') { pose[3][1] += 5 * Math.sin(t * 17); pose[4][1] -= 5 * Math.sin(t * 17); pose[0][1] += 1.5 * Math.sin(t * 8.5); }
    if (this.press) { for (const k of [0, 1, 2]) pose[k][1] += 13; pose[5][0] -= 8; pose[6][0] += 8; }
    this.j.forEach((p, i) => { p[0] = ease(p[0], pose[i][0], dt, 13); p[1] = ease(p[1], pose[i][1], dt, 13); });
    const [head, neck, hip, hl, hr, fl, fr] = this.j, f = p => p[0].toFixed(1) + ',' + p[1].toFixed(1), sh = [neck[0], neck[1] + 3];
    const elbow = (a, b, bend) => [(a[0] + b[0]) / 2 + bend, (a[1] + b[1]) / 2 + 4];
    set(this.limbs, {d: `M${f(neck)} L${f(hip)} M${f(hl)} L${f(elbow(sh, hl, -4))} L${f(sh)} L${f(elbow(sh, hr, 4))} L${f(hr)} M${f(fl)} L${f(hip)} L${f(fr)}`});
    set(this.head, {cx: head[0], cy: head[1]});
  }
}

// AE · 嘴：only a mouth. It hums, talks in visemes, grins and zips shut.
const VISEMES = [[15, 11], [9, 14], [21, 5], [13, 2], [18, 8]];
class Mouth extends Avatar {
  build() {
    listen(this);
    this.body = el('path', {d: bodyPath(this.shape, 50, 50, 46)}, this.root);
    const clip = el('clipPath', {id: this.uid + 'k'}, this.svg); this.hole = el('path', {}, clip);
    this.lips = el('path', {'stroke-width': 5.5, 'stroke-linejoin': 'round', 'stroke-linecap': 'round'}, this.root);
    const inside = el('g', {'clip-path': `url(#${this.uid}k)`}, this.root);
    this.teeth = el('rect', {height: 7, rx: 2}, inside); this.tongue = el('ellipse', {rx: 11, ry: 7, fill: 'oklch(0.7 0.17 20)'}, inside);
    this.v = {w: 18, open: 0, curve: 5, x: 50, y: 54};
  }
  recolor() { const c = paint(this.hue); set(this.body, {fill: c.body}); set(this.lips, {fill: c.dark, stroke: c.dark}); set(this.teeth, {fill: c.light}); }
  draw(dt) {
    const t = this.t, s = this.state, v = this.v; let w = 18, open = 0, curve = 5, x = 50, y = 54, k = 16;
    if (s === 'idle') { x += this.look.x * 13; y += this.look.y * 9; if (this.hover) { open = 7; curve = 7; w = 16; } if (this.blinking) curve = 7.5; }
    else if (s === 'thinking') { w = 7; open = 2.5; curve = 0; x += 9 * Math.sin(t * 1.8); y -= 2; }
    else if (s === 'streaming') { [w, open] = VISEMES[Math.floor(t * 8) % VISEMES.length]; curve = 2; k = 34; }
    else if (s === 'finished') { w = 25; open = 13; curve = 9; y -= 3; }
    else { w = 17; open = 0; curve = -2; y += 3; }
    if (this.press) { w = 9; open = 9; curve = 0; }
    v.w = ease(v.w, w, dt, k); v.open = ease(v.open, open, dt, k); v.curve = ease(v.curve, curve, dt, 12); v.x = ease(v.x, x, dt, 12); v.y = ease(v.y, y, dt, 12);
    const d = `M${v.x - v.w},${v.y} Q${v.x},${v.y + v.curve * 2 - v.open * 0.7} ${v.x + v.w},${v.y} Q${v.x},${v.y + v.curve * 2 + v.open * 1.8} ${v.x - v.w},${v.y}Z`;
    set(this.lips, {d, opacity: s === 'blocked' ? 0.6 : 1}); set(this.hole, {d});
    set(this.teeth, {x: v.x - v.w, y: v.y - 2 + v.curve * 0.4, width: v.w * 2, opacity: +(v.open > 7)}); set(this.tongue, {cx: v.x, cy: v.y + v.curve + v.open * 1.05 + 2, opacity: +(v.open > 4)});
  }
}

// AF · 芽：a sprout. It leans toward attention like a plant toward light, and
// finishing a task makes it bloom.
class Sprout extends Avatar {
  build() {
    listen(this);
    this.soil = el('ellipse', {cx: 50, cy: 92, rx: 25, ry: 5.5}, this.root);
    this.stem = el('path', {fill: 'none', 'stroke-width': 6, 'stroke-linecap': 'round'}, this.root);
    this.leaves = [0, 1].map(() => el('path', {d: 'M0,0 Q11,-13 27,-2 Q12,9 0,0Z'}, this.root));
    this.flower = el('g', {}, this.root);
    for (let i = 0; i < 6; i++) el('circle', {cx: 10 * Math.cos(i * TAU / 6), cy: 10 * Math.sin(i * TAU / 6), r: 7.2, class: 'petal'}, this.flower);
    this.bud = el('circle', {r: 6.2}, this.flower);
    this.v = {h: 50, lean: 0, open: 35, bloom: 0, droop: 0}; this.sway = 0; this.swayV = 0;
  }
  recolor() { const c = paint(this.hue); set(this.soil, {fill: c.dark, opacity: 0.85}); set(this.stem, {stroke: c.mid}); for (const l of this.leaves) set(l, {fill: c.body}); for (const p of this.flower.querySelectorAll('.petal')) set(p, {fill: c.body}); set(this.bud, {fill: c.dark}); }
  poke() { super.poke(); this.swayV += 260; }
  draw(dt) {
    const t = this.t, s = this.state, v = this.v; let h = 48, lean = 0, open = 35 + 4 * Math.sin(t * 2.2), bloom = 0, droop = 0;
    if (s === 'idle') { lean = this.look.x * 30; h -= this.look.y * 8; if (this.hover) open = 62; }
    else if (s === 'thinking') { lean = 9 * Math.sin(t * 2.6); open = 78; h = 44; }
    else if (s === 'streaming') { open = 30 + 34 * Math.sin(t * 11); h = 46 + 9 * envelope(t); }
    else if (s === 'finished') { bloom = 1; h = 54; open = 50; }
    else { droop = 1; h = 30; lean = 24; open = -55; }
    if (this.press) h = 28;
    this.swayV += (-140 * this.sway - 7 * this.swayV) * dt; this.sway += this.swayV * dt;
    v.h = ease(v.h, h, dt, 9); v.lean = ease(v.lean, lean, dt, 6); v.open = ease(v.open, open, dt, s === 'streaming' ? 30 : 9); v.bloom = ease(v.bloom, bloom, dt, 7); v.droop = ease(v.droop, droop, dt, 5);
    const tx = 50 + v.lean + this.sway, ty = 92 - v.h + v.droop * 14, cx = 50, cy = 92 - v.h * 0.75;
    set(this.stem, {d: `M50,91 Q${cx},${cy} ${tx},${ty}`});
    const u = 0.62, lx = (1 - u) * (1 - u) * 50 + 2 * u * (1 - u) * cx + u * u * tx, ly = (1 - u) * (1 - u) * 91 + 2 * u * (1 - u) * cy + u * u * ty;
    this.leaves[0].setAttribute('transform', `translate(${lx} ${ly}) rotate(${-v.open})`);
    this.leaves[1].setAttribute('transform', `translate(${lx} ${ly}) scale(-1 1) rotate(${-v.open})`);
    this.flower.setAttribute('transform', `translate(${tx} ${ty}) rotate(${t * 20}) scale(${(0.42 + 0.58 * v.bloom).toFixed(3)})`);
    for (const p of this.flower.querySelectorAll('.petal')) set(p, {opacity: v.bloom});
  }
}

// AB+ · 立方 · 有眼睛：the eyes are painted on the front face in 3D, so the whole
// solid turns its head to look at you.
class CubeEyes extends Cube {
  build() {
    super.build();
    this.eyes = [-0.4, 0.4].map(x => ({x, node: el('path', {fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round'}, this.root)}));
    this.v = {yaw: 0.25, pitch: -0.28, sy: 1, y: 0, s: 1}; this.open = 1; this.gaze = {x: 0, y: 0};
  }
  recolor() { super.recolor(); for (const e of this.eyes) set(e.node, {stroke: paint(this.hue).light}); }
  poke() { this.popV += 8; this.hopV = -170; this.spin += 18.85; }
  draw(dt) {
    const t = this.t, s = this.state, v = this.v;
    if (s !== this.seen) { if (this.seen && s === 'finished') this.spin += 18.85; this.seen = s; }
    let yaw = 0.25, pitch = -0.28, sy = 1, y = 2 * Math.sin(t * 1.7), size = 1, k = 9, gx = 0, gy = 0;
    if (s === 'idle') { yaw = 0.2 + this.look.x * 1.05; pitch = -0.26 - this.look.y * 0.7; gx = this.look.x * 0.16; gy = this.look.y * 0.16; if (this.hover) size = 1.1; }
    else if (s === 'thinking') { yaw = 0.75 * Math.sin(t * 1.15); pitch = 0.2 + 0.08 * Math.sin(t * 2.3); gx = 0.16 * Math.sin(t * 1.15); gy = -0.2; k = 6; }
    else if (s === 'streaming') { yaw = 0.25 + 0.3 * Math.sin(t * 1.3); sy = 0.8 + 0.42 * envelope(t); k = 20; }
    else if (s === 'finished') { yaw = 0.3; pitch = -0.3; }
    else { yaw = 0.3; pitch = -0.22; sy = 0.55; y = 12; k = 5; }
    if (this.press) { sy = 0.5; y = 12; }
    this.spin = ease(this.spin, 0, dt, 3);
    v.yaw = ease(v.yaw, yaw + Math.round((v.yaw - yaw) / TAU) * TAU, dt, k) + this.spin * dt;
    v.pitch = ease(v.pitch, pitch, dt, k); v.sy = ease(v.sy, sy, dt, k); v.y = ease(v.y, y, dt, 8); v.s = ease(v.s, size, dt, 12);
    this.gaze.x = ease(this.gaze.x, gx, dt, 10); this.gaze.y = ease(this.gaze.y, gy, dt, 10);
    const ca = Math.cos(v.yaw), sa = Math.sin(v.yaw), cb = Math.cos(v.pitch), sb = Math.sin(v.pitch), S = 24 * v.s;
    const turn = ([x, y3, z]) => { const x1 = x * ca + z * sa, z1 = -x * sa + z * ca; return [x1, y3 * cb - z1 * sb, y3 * sb + z1 * cb]; };
    const screen = ([x, y3, z]) => { const p = turn([x, y3 * v.sy + (1 - v.sy), z]); return (50 + p[0] * S).toFixed(2) + ',' + (50 + v.y + p[1] * S).toFixed(2); };
    FACES.forEach((face, i) => {
      const nrm = turn(face[4]), lit = clamp(nrm[0] * LIGHT[0] + nrm[1] * LIGHT[1] + nrm[2] * LIGHT[2], -1, 1);
      const tone = `oklch(${(0.6 + 0.26 * lit).toFixed(3)} ${s === 'blocked' ? 0.04 : 0.15} ${this.hue})`;
      set(this.faces[i], {d: 'M' + face.slice(0, 4).map(n => screen([n & 1 ? 1 : -1, n & 2 ? 1 : -1, n & 4 ? 1 : -1])).join('L') + 'Z', fill: tone, stroke: tone, display: nrm[2] > 0.001 ? 'none' : 'inline'});
    });
    set(this.shadow, {rx: 24 * v.s * (1 + (1 - v.sy) * 0.3)});
    const front = turn([0, 0, -1])[2] < -0.12, shut = this.blinking || this.press || s === 'blocked', happy = s === 'finished' && !this.press;
    this.open = ease(this.open, shut ? 0 : this.hover ? 1.35 : 1, dt, 32);
    this.eyes.forEach(e => {
      const x = e.x + this.gaze.x, y0 = 0.02 + this.gaze.y, h = 0.2 * this.open;
      const pts = happy ? [[x - 0.17, y0 + 0.1], [x, y0 - 0.12], [x + 0.17, y0 + 0.1]] : this.open < 0.25 ? [[x - 0.15, y0 + 0.06], [x + 0.15, y0 + 0.06]] : [[x, y0 - h], [x, y0 + h]];
      set(e.node, {d: 'M' + pts.map(p => screen([p[0], p[1], -1.02])).join('L'), 'stroke-width': (happy || this.open < 0.25 ? 0.2 : 0.3) * S, display: front ? 'inline' : 'none', opacity: s === 'blocked' ? 0.7 : 1});
    });
  }
}

// AC+ · 光晕 · 有眼睛：a soft body with two crisp eyes. The highlight follows the gaze.
class OrbEyes extends Orb {
  build() {
    super.build();
    this.eyes = [38, 62].map(x => ({x, node: el('path', {fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round'}, this.g)}));
    this.open = 1; this.gaze = {x: 0, y: 0};
  }
  recolor() { super.recolor(); for (const e of this.eyes) set(e.node, {stroke: `oklch(0.2 0.07 ${this.hue})`}); }
  draw(dt) {
    super.draw(dt);
    const t = this.t, s = this.state;
    const gx = s === 'idle' ? this.look.x * 15 : s === 'thinking' ? 7 * Math.sin(t * 1.3) : 0, gy = s === 'idle' ? this.look.y * 13 : s === 'thinking' ? -9 : s === 'blocked' ? 5 : 0;
    this.gaze.x = ease(this.gaze.x, gx, dt, 10); this.gaze.y = ease(this.gaze.y, gy, dt, 10);
    const shut = this.blinking || s === 'blocked', happy = s === 'finished' && !this.press;
    this.open = ease(this.open, shut ? 0 : this.hover ? 1.4 : s === 'thinking' ? 0.7 : s === 'streaming' ? 0.85 + 0.35 * envelope(t) : 1, dt, 32);
    this.eyes.forEach((e, i) => {
      const x = e.x + this.gaze.x, y = 49 + this.gaze.y, h = 6.5 * this.open, dir = i ? -1 : 1;
      const d = this.press ? `M${x - 5 * dir},${y - 5} L${x + 4 * dir},${y} L${x - 5 * dir},${y + 5}`
        : happy ? `M${x - 6},${y + 3} Q${x},${y - 8} ${x + 6},${y + 3}`
        : this.open < 0.25 ? `M${x - 5.5},${y + 2} L${x + 5.5},${y + 2}` : `M${x},${y - h} L${x},${y + h}`;
      set(e.node, {d, 'stroke-width': this.press || happy || this.open < 0.25 ? 5.5 : 9.5, opacity: s === 'blocked' ? 0.65 : 1});
    });
  }
}

Object.assign(kinds, {cubeEyes: CubeEyes, orbEyes: OrbEyes});
(window.AvatarDirections = window.AvatarDirections || []).push(
  {kind: 'cubeEyes', title: 'AB+ · 立方 · 有眼睛', en: 'Solid with eyes', shape: 'squircle',
    pitch: '眼睛画在立方体的正面上，跟着三维一起转。它是整个"转头"来看你，而不只是眼珠动。',
    notes: {idle: '整个立方体转头看向指针，眼睛再偏一点；会眨眼，悬停睁大，按住压扁闭眼，点击转一整圈', thinking: '仰头，慢慢左右张望', streaming: '像说话一样上下伸缩', finished: '转一整圈后停下，笑眼，轻跳一下', blocked: '压扁沉到底，眼睛闭成横线，整体褪色'}},
  {kind: 'orbEyes', title: 'AC+ · 光晕 · 有眼睛', en: 'Aura with eyes', shape: 'circle',
    pitch: '柔软流动的身体加两只清晰的眼睛。高光跟着视线走。',
    notes: {idle: '眼睛和高光一起跟随指针；会眨眼，悬停睁大并加快流动，按住变成 > <', thinking: '眼睛眯起看向上方左右移，色团快速打旋', streaming: '眼睛随语速开合，整体脉动', finished: '笑眼，高光铺满整个球，轻跳一下', blocked: '眼睛闭成下垂的横线，几乎静止，整体褪色'}},
);

Object.assign(kinds, {swarm: Swarm, cube: Cube, orb: Orb, figure: Figure, mouth: Mouth, sprout: Sprout});
(window.AvatarDirections = window.AvatarDirections || []).push(
  {kind: 'swarm', title: 'AA · 群', en: 'Swarm', shape: 'circle',
    pitch: '没有身体。一群粒子就是 Bot，群体聚成什么形状就是什么状态。',
    notes: {idle: '松散的一团，朝指针方向飘；悬停散开，按住聚拢，点击炸开', thinking: '内外两圈反向打旋', streaming: '排成一股流过去的波', finished: '聚成一个对勾', blocked: '落在地上排成一排，整体褪色'}},
  {kind: 'cube', title: 'AB · 立方', en: 'Solid', shape: 'squircle',
    pitch: '真正的三维实体，有明暗面和投影。转过来面向你，翻滚，拉伸，停在标准等轴测姿态。',
    notes: {idle: '悬浮着转向指针；悬停放大，点击被拨着转', thinking: '持续翻滚', streaming: '像说话一样上下伸缩', finished: '回到标准等轴测姿态，轻跳一下', blocked: '压扁沉到底，整体褪色'}},
  {kind: 'orb', title: 'AC · 光晕', en: 'Aura', shape: 'circle',
    pitch: '没有轮廓线也没有五官。几团模糊的色彩在球里流动，靠光的快慢明暗表达。',
    notes: {idle: '色团缓慢流动，高光偏向指针；悬停加快', thinking: '色团快速打旋', streaming: '高光随语速涨落，整体脉动', finished: '高光铺满整个球，轻跳一下', blocked: '几乎静止，变暗，整体褪色'}},
  {kind: 'figure', title: 'AD · 小人', en: 'Figure', shape: 'circle',
    pitch: '一个完整的小人，用全身肢体表演，像一个微型默剧演员。',
    notes: {idle: '站着，朝指针一侧挥手，头跟着看；悬停举双手，按住下蹲', thinking: '手托下巴，一只脚打拍子', streaming: '身体前倾，两手交替敲打', finished: '双手高举，跳一下', blocked: '瘫坐在地上，整体褪色'}},
  {kind: 'mouth', title: 'AE · 嘴', en: 'Mouth', shape: 'squircle',
    pitch: '只有一张嘴。对一个靠说话工作的 Bot 来说，嘴就够了。',
    notes: {idle: '微笑着朝指针偏；悬停张开，按住撅成 O 形', thinking: '撅起来左右挪，像在"嗯——"', streaming: '按口型一张一合地说话', finished: '露齿大笑，轻跳一下', blocked: '抿成一条下撇的线，整体褪色'}},
  {kind: 'sprout', title: 'AF · 芽', en: 'Sprout', shape: 'circle',
    pitch: '一株小芽。像植物向光一样朝注意力方向倾斜，完成任务时开花。',
    notes: {idle: '朝指针方向倾斜，叶子轻摆；悬停叶子张开，点击会被拨得摇晃', thinking: '叶子合拢，左右摇', streaming: '叶子快速扇动，往上蹿', finished: '开出一朵花，轻跳一下', blocked: '枯萎垂头，整体褪色'}},
);
})();
