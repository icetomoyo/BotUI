// Round eight: AB+ as one theme. A family of nine 3D solids that share the same
// eyes, motion and light; a Bot's identity is solid x colour.
(() => {
const {Avatar, kinds, el, set, ease, clamp, paint, SHAPES} = window.AvatarLab;
const TAU = Math.PI * 2, LIGHT = [-0.42, -0.82, 0.39];
const envelope = (t, k = 0) => Math.abs(Math.sin(t * 4.2 + k * 1.9) * Math.cos(t * 1.7 + k * 0.7));
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = a => { const l = Math.hypot(...a); return [a[0] / l, a[1] / l, a[2] / l]; };

// Faces of a convex solid from its vertices alone: every plane through three
// vertices that has all the others on one side is a face.
function hull(verts) {
  const faces = [], n = verts.length;
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) for (let k = j + 1; k < n; k++) {
    let nrm = cross(sub(verts[j], verts[i]), sub(verts[k], verts[i]));
    if (Math.hypot(...nrm) < 1e-9) continue;
    nrm = unit(nrm); let d = dot(nrm, verts[i]), pos = 0, neg = 0;
    for (const v of verts) { const s = dot(nrm, v) - d; if (s > 1e-6) pos++; else if (s < -1e-6) neg++; }
    if (pos && neg) continue;
    if (pos) { nrm = nrm.map(x => -x); d = -d; }
    if (faces.some(f => dot(f.n, nrm) > 0.99999)) continue;
    const idx = verts.map((v, m) => m).filter(m => Math.abs(dot(nrm, verts[m]) - d) < 1e-6);
    const c = idx.reduce((s, m) => s.map((x, q) => x + verts[m][q] / idx.length), [0, 0, 0]);
    const a = unit(sub(verts[idx[0]], c)), b = cross(nrm, a);
    idx.sort((p, q) => Math.atan2(dot(sub(verts[p], c), b), dot(sub(verts[p], c), a)) - Math.atan2(dot(sub(verts[q], c), b), dot(sub(verts[q], c), a)));
    faces.push({n: nrm, idx, c});
  }
  return faces;
}
// Model space: y points down, the solid rests on y = 1, the viewer is at -z.
const ring = (n, r, y, rot = 0) => Array.from({length: n}, (_, i) => { const a = rot + i * TAU / n; return [r * Math.sin(a), y, -r * Math.cos(a)]; });

// Eyes on a flat face: the face that points most directly at the viewer.
function flat(verts, k, drop = 0, foot = 1) {
  const faces = hull(verts);
  const face = faces.filter(f => Math.abs(f.n[0]) < 1e-6 && f.n[1] < 1e-6).sort((a, b) => a.n[2] - b.n[2])[0];
  const n = face.n, c = face.c, V = [0, -n[2], n[1]];
  return {verts, faces, k, foot,
    at: (u, v) => [c[0] + u + n[0] * 0.02, c[1] + (v + drop) * V[1] + n[1] * 0.02, c[2] + (v + drop) * V[2] + n[2] * 0.02],
    nrm: () => n};
}
function dodecahedron() {
  const f = (1 + Math.sqrt(5)) / 2, raw = [];
  for (const a of [-1, 1]) for (const b of [-1, 1]) { for (const c of [-1, 1]) raw.push([a, b, c]); raw.push([0, a / f, b * f], [a / f, b * f, 0], [a * f, 0, b / f]); }
  // Stand it on a face, then turn an upper face toward the viewer.
  const m = hull(raw)[0].n, X = unit(cross(m, [0.3, 0.5, 0.8])), Z = cross(X, m);
  let verts = raw.map(v => [dot(v, X), dot(v, m), dot(v, Z)]);
  const up = hull(verts).find(face => face.n[1] < -0.1 && face.n[1] > -0.9).n, F = unit([up[0], 0, up[2]]), R = [-F[2], 0, F[0]];
  const inradius = Math.max(...verts.map(v => v[1]));
  return verts.map(v => [dot(v, R) * 0.85 / inradius, v[1] * 0.85 / inradius + 0.15, -dot(v, F) * 0.85 / inradius]);
}

const GEO = {
  cube: () => flat([...ring(4, Math.SQRT2, -1, TAU / 8), ...ring(4, Math.SQRT2, 1, TAU / 8)], 1),
  ball: () => { const R = 1.1; return {ball: R, k: 1, foot: 0.8,
    at: (u, v) => { const lon = u / R, lat = v / R, r = R + 0.02; return [r * Math.cos(lat) * Math.sin(lon), 1 - R + r * Math.sin(lat), -r * Math.cos(lat) * Math.cos(lon)]; },
    nrm: (u, v) => [Math.cos(v / R) * Math.sin(u / R), Math.sin(v / R), -Math.cos(v / R) * Math.cos(u / R)]}; },
  can: () => { const r = 0.9, verts = [...ring(24, r, -1), ...ring(24, r, 1)]; return {verts, faces: hull(verts), k: 0.85, foot: 0.9,
    at: (u, v) => [(r + 0.02) * Math.sin(u / r), v, -(r + 0.02) * Math.cos(u / r)],
    nrm: u => [Math.sin(u / r), 0, -Math.cos(u / r)]}; },
  cone: () => { const R = 1.05, top = -1.2, H = 1 - top, L = Math.hypot(H, R), verts = [[0, top, 0], ...ring(24, R, 1)]; return {verts, faces: hull(verts), k: 0.7, foot: 1.05,
    at: (u, v) => { const y = v + 0.3, r = R * (y - top) / H, a = u / r; return [(r + 0.02) * Math.sin(a), y, -(r + 0.02) * Math.cos(a)]; },
    nrm: (u, v) => { const a = u / (R * (v + 0.3 - top) / H); return [Math.sin(a) * H / L, -R / L, -Math.cos(a) * H / L]; }}; },
  pyramid: () => flat([[0, -1.1, 0], ...ring(4, Math.SQRT2, 1, TAU / 8)], 0.7, 0.05),
  hex: () => flat([...ring(6, 1.1, -1, TAU / 12), ...ring(6, 1.1, 1, TAU / 12)], 0.7),
  gem: () => flat([[0, -1.15, 0], [0, 1, 0], ...ring(4, 0.85 * Math.SQRT2, 0.1, TAU / 8)], 0.6, 0.1, 0.45),
  dodeca: () => flat(dodecahedron(), 0.6, 0, 0.8),
  coin: () => flat([-0.28, 0.28].flatMap(z => Array.from({length: 24}, (_, i) => [Math.cos(i * TAU / 24), Math.sin(i * TAU / 24), z])), 0.85, 0, 0.6),
};
const built = {};

class Solid extends Avatar {
  build() {
    const name = this.shape.solid || 'cube'; this.geo = built[name] = built[name] || GEO[name]();
    if (!this.wired) {
      this.wired = true; this.hover = false; this.press = false;
      this.host.addEventListener('pointerenter', () => { this.hover = true; });
      this.host.addEventListener('pointerleave', () => { this.hover = false; this.press = false; });
      this.host.addEventListener('pointerdown', () => { this.press = true; });
      this.host.addEventListener('pointerup', () => { this.press = false; });
    }
    this.shadow = el('ellipse', {cx: 50, cy: 91, ry: 4}, this.svg); this.svg.insertBefore(this.shadow, this.root);
    if (this.geo.ball) {
      const grad = el('radialGradient', {id: this.uid + 'g', cx: 0.36, cy: 0.3, r: 0.78}, this.svg);
      this.stops = [0, 0.55, 1].map(offset => el('stop', {offset}, grad));
      this.sphere = el('ellipse', {fill: `url(#${this.uid}g)`}, this.root);
    } else this.faces = this.geo.faces.map(() => el('path', {'stroke-linejoin': 'round', 'stroke-width': 2.4}, this.root));
    this.eyes = [-0.4, 0.4].map(x => ({x, node: el('path', {fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round'}, this.root)}));
    this.v = {yaw: 0.25, pitch: -0.28, sy: 1, y: 0, s: 1}; this.spin = 0; this.open = 1; this.gaze = {x: 0, y: 0};
  }
  // Swap the body for another member of the family, keeping pose and state.
  setSolid(name) {
    if (!GEO[name] || this.shape === SHAPES[name]) return;
    const pose = this.v; this.shape = SHAPES[name];
    for (const node of [...this.svg.children]) if (node !== this.root) node.remove();
    this.root.replaceChildren(); this.build(); this.recolor(); this.v = pose; this.popV += 6;
  }
  recolor() { set(this.shadow, {fill: paint(this.hue).dark, opacity: 0.16}); for (const e of this.eyes) set(e.node, {stroke: paint(this.hue).light}); this.tint = null; }
  poke() { this.popV += 8; this.hopV = -170; this.spin += 18.85; }
  draw(dt) {
    const t = this.t, s = this.state, v = this.v, G = this.geo;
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
    const ca = Math.cos(v.yaw), sa = Math.sin(v.yaw), cb = Math.cos(v.pitch), sb = Math.sin(v.pitch), S = 24 * v.s, chroma = s === 'blocked' ? 0.04 : 0.15;
    const turn = ([x, y3, z]) => { const x1 = x * ca + z * sa, z1 = -x * sa + z * ca; return [x1, y3 * cb - z1 * sb, y3 * sb + z1 * cb]; };
    const screen = ([x, y3, z]) => { const p = turn([x, y3 * v.sy + (1 - v.sy), z]); return (50 + p[0] * S).toFixed(2) + ',' + (50 + v.y + p[1] * S).toFixed(2); };
    if (G.ball) {
      const R = G.ball, yc = (1 - R) * v.sy + 1 - v.sy;
      set(this.sphere, {cx: 50, cy: 50 + v.y + yc * cb * S, rx: R * S, ry: R * S * Math.hypot(v.sy * cb, sb)});
      const tint = this.hue + '|' + chroma;
      if (tint !== this.tint) { this.tint = tint; [0.84, 0.62, 0.44].forEach((l, i) => set(this.stops[i], {'stop-color': `oklch(${l} ${chroma} ${this.hue})`})); }
    } else G.faces.forEach((face, i) => {
      const nrm = turn(face.n);
      if (nrm[2] > 0.001) { set(this.faces[i], {display: 'none'}); return; }
      const tone = `oklch(${(0.6 + 0.26 * clamp(dot(nrm, LIGHT), -1, 1)).toFixed(3)} ${chroma} ${this.hue})`;
      set(this.faces[i], {d: 'M' + face.idx.map(m => screen(G.verts[m])).join('L') + 'Z', fill: tone, stroke: tone, display: 'inline'});
    });
    set(this.shadow, {rx: 24 * G.foot * v.s * (1 + (1 - v.sy) * 0.3)});
    const shut = this.blinking || this.press || s === 'blocked', happy = s === 'finished' && !this.press, e2 = G.k;
    this.open = ease(this.open, shut ? 0 : this.hover ? 1.35 : 1, dt, 32);
    this.eyes.forEach(e => {
      const x = e.x + this.gaze.x, y0 = 0.02 + this.gaze.y, h = 0.2 * this.open;
      const pts = happy ? [[x - 0.17, y0 + 0.1], [x, y0 - 0.12], [x + 0.17, y0 + 0.1]] : this.open < 0.25 ? [[x - 0.15, y0 + 0.06], [x + 0.15, y0 + 0.06]] : [[x, y0 - h], [x, y0 + h]];
      const facing = -turn(G.nrm(x * e2, y0 * e2))[2];
      set(e.node, {d: 'M' + pts.map(p => screen(G.at(p[0] * e2, p[1] * e2))).join('L'), 'stroke-width': (happy || this.open < 0.25 ? 0.2 : 0.3) * S * e2 * clamp(facing * 1.5, 0.45, 1), display: facing > 0.12 ? 'inline' : 'none', opacity: s === 'blocked' ? 0.7 : 1});
    });
  }
}

const notes = {idle: '整体转头看向指针，眼睛再偏一点；会眨眼，悬停睁大，按住压扁闭眼，点击转一整圈', thinking: '仰头，慢慢左右张望', streaming: '像说话一样上下伸缩', finished: '转一整圈后停下，笑眼，轻跳一下', blocked: '压扁沉到底，眼睛闭成横线，整体褪色'};
// The family: nine solids, each paired with a hue the way a Bot ID would pick them.
const FAMILY = [['cube', '立方', 265], ['ball', '球', 30], ['pyramid', '金字塔', 150], ['can', '圆柱', 200], ['gem', '宝石', 330], ['cone', '圆锥', 85], ['dodeca', '十二面体', 290], ['hex', '六棱柱', 20], ['coin', '圆片', 175]];
for (const [name] of FAMILY) SHAPES[name] = {solid: name};
kinds.solid = Solid;
(window.AvatarDirections = window.AvatarDirections || []).push({kind: 'solid', title: 'AB+ · 立体家族', en: 'Solids with eyes', shape: 'cube', family: FAMILY,
  pitch: '一个主题，九个立体：立方、球、金字塔、圆柱、宝石、圆锥、十二面体、六棱柱、圆片。眼睛画在立体表面上，跟着三维一起转；所有成员共用同一双眼睛、同一套动作和同一束光，Bot 的身份 = 立体 × 颜色。',
  notes});
})();
