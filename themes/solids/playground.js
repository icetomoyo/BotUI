// Playground for a theme: it loads index.js next to the page that includes it,
// so themes/<name>/playground.html can share this file.
// URL parameters: ?shape=&state=&color=&eyes= and ?at=2 to freeze every avatar
// at exactly that many seconds (for screenshots).
const {theme, createAvatar, STATES, STATE_GROUPS, GESTURES, EXPRESSIONS, EYE_STYLES, SHAPES, GROUPS, COLORS, BIRTH_COLORS, setAttention} = await import(new URL('index.js', document.baseURI).href);
const solids = theme.name === 'solids';

const q = new URLSearchParams(location.search), frozen = q.has('at');
const $ = id => document.getElementById(id);
const h = (tag, text, className) => { const e = document.createElement(tag); if (text) e.textContent = text; if (className) e.className = className; return e; };
const current = {shape: q.get('shape') || (solids ? 'cube' : SHAPES[0].name), color: q.get('color') || 'blue', eyes: q.get('eyes') || 'bar', state: q.get('state') || 'idle'};
const all = [], followers = [];
const make = options => { const a = createAvatar({autoplay: !frozen, ...options}); all.push(a); return a; };
const follow = (size, parent, caption, extra) => {
  const a = make({...current, size, signals: q.has('morph') ? 'morph' : 'around', emphasized: q.has('emph'), ...extra}); followers.push(a);
  if (caption) { const f = h('figure'); f.append(a.el, h('figcaption', caption)); parent.append(f); } else parent.append(a.el);
  return a;
};

const hero = follow(220, $('stage'));
for (const size of [96, 48, 36, 24, 16]) follow(size, $('sizes'), size + 'px');
for (const size of [64, 36, 24]) follow(size, $('dark'), null, {scheme: 'dark'});

const groups = [];
function bar(parent, entries, onPick, pressed) {
  const buttons = entries.map(([key, label, paint]) => {
    const b = h('button', paint ? '' : label, paint ? 'swatch' : '');
    if (paint) { b.style.background = paint; b.title = label; }
    b.addEventListener('click', () => { onPick(key); refresh(); });
    b.dataset.key = key; parent.append(b); return b;
  });
  if (pressed) groups.push({buttons, pressed});
}
const refresh = () => { for (const {buttons, pressed} of groups) for (const b of buttons) b.setAttribute('aria-pressed', b.dataset.key === String(pressed())); };
const apply = change => { Object.assign(current, change); for (const a of followers) a.update(change); label(); };
const label = () => { const s = SHAPES.find(s => s.name === current.shape); $('name').textContent = `${s.zh} ${s.name} · ${STATES[current.state].zh} ${current.state}`; for (const f of document.querySelectorAll('.gallery figure')) f.setAttribute('aria-current', f.dataset.shape === current.shape); };

// States, one row per group.
for (const [group, zh] of Object.entries(STATE_GROUPS)) {
  const members = Object.entries(STATES).filter(([, v]) => v.group === group);
  const row = h('div', '', 'group'); row.append(h('span', `${zh} ${members.length}`, 'tag'));
  const buttons = h('div', '', 'bar'); row.append(buttons); $('states').append(row);
  bar(buttons, members.map(([k, v]) => [k, v.zh]), state => apply({state}), () => current.state);
}
bar($('gestures'), Object.entries(GESTURES).map(([k, v]) => [k, v.zh]), name => { for (const a of followers) a.play(name); });
bar($('pokes'), [['spin', '转一圈'], ['spin3', '转三圈'], ['bounce', '弹一下'], ['nod', '点头'], ['', '随机反应']], name => { for (const a of followers) name === 'spin3' ? a.poke('spin', {turns: 3}) : a.poke(name || undefined); });
bar($('exprs'), Object.keys(EXPRESSIONS).map(k => [k, k]), name => { for (const a of followers) a.express(name, 2500); });
const swatch = name => { const c = {chroma: 0.15, base: 0.6, ...COLORS[name]}; return [name, name, `oklch(${c.base} ${c.chroma} ${c.hue})`]; };
bar($('hues'), Object.keys(COLORS).map(swatch), color => apply({color}), () => current.color);
bar($('eyes'), Object.keys(EYE_STYLES).map(k => [k, {bar: '竖条', dot: '圆点', tall: '长条'}[k] || k]), eyes => apply({eyes}), () => current.eyes);
bar($('looks'), [['', '跟随指针'], ['l', '看左'], ['r', '看右'], ['u', '看上'], ['d', '看下']], k => { const dir = {l: {x: -1, y: 0}, r: {x: 1, y: 0}, u: {x: 0, y: -1}, d: {x: 0, y: 1}}[k] || null; for (const a of followers) a.look(dir); });
const flags = {static: false, paused: false, fps: false, morph: q.has('morph'), emph: q.has('emph')};
// Each of these is a switch: dark means on. Click again to turn it off.
const modes = [['static', '静态（减少动效）'], ['paused', '暂停'], ['fps', '限 12 帧'], ...(solids ? [['morph', '信号：身体变成符号']] : []), ['emph', '强调（当前 Bot）']];
const modeButtons = modes.map(([k, text]) => {
  const b = h('button', text); b.setAttribute('aria-pressed', flags[k]);
  b.addEventListener('click', () => {
    flags[k] = !flags[k]; b.setAttribute('aria-pressed', flags[k]);
    for (const a of followers) a.update({static: flags.static, playing: !flags.paused, maxFrameRate: flags.fps ? 12 : 60, signals: flags.morph ? 'morph' : 'around', emphasized: flags.emph});
  });
  $('modes').append(b); return b;
});
const again = h('button', '重新开始'); again.addEventListener('click', () => { for (const a of followers) a.restart(); }); $('modes').append(again);
const slider = $('progress');
slider.addEventListener('input', () => { for (const a of followers) a.update({progress: Number(slider.value) / 100}); if (current.state !== 'progress') { apply({state: 'progress'}); refresh(); } });

// Every solid in the family, grouped by how it is built.
let n = 0;
for (const [group, zh] of Object.entries(GROUPS)) {
  const members = SHAPES.filter(s => s.group === group);
  $('shapes').append(h('div', `${zh} · ${members.length}`, 'label'));
  const grid = h('div', '', 'gallery');
  for (const s of members) {
    const f = h('figure'); f.dataset.shape = s.name;
    f.append(make({identity: s.name, shape: s.name, color: BIRTH_COLORS[n++ % BIRTH_COLORS.length], eyes: 'bar', size: 56}).el, h('figcaption', s.zh));
    f.addEventListener('click', () => apply({shape: s.name}));
    grid.append(f);
  }
  $('shapes').append(grid);
}
$('shapes').append(h('p', '点任意一个，左边的大图和各尺寸都换成它' + (solids ? '（换形时会转身变过去）。' : '。'), 'hint'));

for (const id of ['research-bot', 'coder', 'reviewer', '写作助手', 'planner', 'data-analyst', '翻译', 'ops', 'tutor', 'support', 'designer', '小K']) {
  const f = h('figure'); f.append(make({identity: id, size: 48}).el, h('figcaption', id)); $('cast').append(f);
}

const typing = $('typing');
const watch = () => { const r = typing.getBoundingClientRect(); setAttention({x: r.left + Math.min(r.width - 12, 14 + typing.value.length * 8), y: r.top + r.height / 2}); };
typing.addEventListener('focus', watch); typing.addEventListener('blur', () => setAttention(null));
typing.addEventListener('input', () => { watch(); for (const a of all) a.nudge(); });

label(); refresh();
if (frozen) for (const a of all) for (let left = Number(q.get('at')); left > 1e-6; left -= 1 / 60) a.step(1 / 60);
window.botui = {hero, all};
