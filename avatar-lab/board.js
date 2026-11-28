// Comparison board: same states, same palette, one card per direction.
(() => {
const {create, live} = window.AvatarLab;
const STATES = [['idle', '空闲'], ['thinking', '思考'], ['streaming', '输出'], ['finished', '完成'], ['blocked', '阻塞']];
const HUES = [265, 30, 150, 200, 330, 85];
const FAMILY = [['squircle', 265], ['circle', 30], ['tri', 150], ['hex', 200], ['bean', 330], ['penta', 85], ['diamond', 290]];
const DIRECTIONS = window.AvatarDirections = window.AvatarDirections || [];
DIRECTIONS.unshift(
  {kind: 'visor', title: 'A · 面罩', en: 'Visor', shape: 'squircle',
    pitch: '一条眼带加一个光点。眼带本身就是状态指示器，头像和状态提示合二为一。',
    notes: {idle: '光点跟随指针，偶尔眨眼', thinking: '光点左右扫描', streaming: '变成跳动的波形', finished: '弯成笑眼，轻跳一下', blocked: '变细变暗，整体褪色'}},
  {kind: 'monocle', title: 'B · 独眼', en: 'Monocle', shape: 'circle',
    pitch: '一只大眼睛。瞳孔和眼睑承担全部表情，生命感最强。',
    notes: {idle: '瞳孔跟随指针，偶尔眨眼', thinking: '向上看，瞳孔画小圈', streaming: '向下逐行扫读', finished: '眯成笑眼，轻跳一下', blocked: '眼睑半垂，整体褪色'}},
  {kind: 'companion', title: 'C · 伴星', en: 'Companion', shape: 'circle',
    pitch: '没有脸。一个柔性本体加一颗伴星，生命感来自两者的关系。',
    notes: {idle: '伴星停在肩上，朝指针方向偏', thinking: '伴星绕行，带拖尾', streaming: '伴星在头顶弹跳，本体受压', finished: '伴星融入本体成为内核', blocked: '伴星落地静止，整体褪色'}},
);

const params = new URLSearchParams(location.search);
let state = params.get('state') || 'idle', hue = Number(params.get('hue')) || HUES[0];
const followers = [], heroes = [], captions = [];
const h = (tag, className, text) => { const e = document.createElement(tag); if (className) e.className = className; if (text) e.textContent = text; return e; };

const GROUPS = [
  ['候选', 'D、H、K、T', ['matrix', 'dots', 'kaomoji', 'caret']],
  ['AB+ 立体家族', '一个主题，九个立体；点家族里的任意一个，整张卡片换成它', ['solid']],
  ['AB / AC 其余版本', 'AB+ 立方最初版、AB 原版、AC 加眼睛、AC 原版', ['cubeEyes', 'cube', 'orbEyes', 'orb']],
  ['上一轮其余', '未评价', ['swarm', 'figure', 'mouth', 'sprout']],
  ['搁置', '先放一边', ['liquid', 'keycap', 'reels', 'dial', 'stars', 'ring', 'critter', 'moon', 'fur', 'blocks', 'mono', 'doodle', 'fly', 'flip', 'goo', 'visor', 'sticks', 'scope', 'monocle', 'companion', 'line', 'led']],
];
const main = document.getElementById('board'), boards = {};
for (const [name, note, list] of GROUPS) {
  const head = h('div', 'group'); head.append(h('h2', '', name), h('span', '', note));
  const grid = h('div', 'board'); main.append(head, grid);
  for (const kind of list) boards[kind] = grid;
}
for (const dir of GROUPS.flatMap(group => group[2]).map(kind => DIRECTIONS.find(d => d.kind === kind))) {
  const board = boards[dir.kind];
  const card = h('section', 'card');
  const head = h('div'); const title = h('h2', '', dir.title); title.append(h('small', '', dir.en)); head.append(title, h('p', 'pitch', dir.pitch));
  const mine = [];
  const make = (size, extra = {}) => { const a = create(dir.kind, {size, hue, shape: dir.shape, state, identity: dir.kind + size + Math.random(), ...extra}); if (!extra.shape) mine.push(a); return a; };

  const stage = h('div', 'stage'), hero = make(132), caption = h('div', 'caption');
  stage.append(hero.host, caption); followers.push(hero); heroes.push(hero); captions.push([caption, dir]);

  const sizes = h('div'); sizes.append(h('div', 'label', '实际尺寸'));
  const sizeRow = h('div', 'sizes');
  for (const size of [96, 36, 24]) { const a = make(size); followers.push(a); const f = h('figure'); f.append(a.host, h('figcaption', '', size + 'px')); sizeRow.append(f); }
  sizes.append(sizeRow);

  const family = h('div'); family.append(h('div', 'label', dir.family ? '身份家族：立体 × 颜色（由 Bot ID 决定）· 点一个，上下的展示都换成它' : '身份家族：形状 × 颜色（由 Bot ID 决定）'));
  const familyRow = h('div', 'family');
  if (dir.family) for (const [shape, name, familyHue] of dir.family) {
    const a = make(48, {shape, hue: familyHue, state: 'idle'}); a.fixedHue = true; a.fixedState = true; a.host.title = name; a.host.style.cursor = 'pointer';
    a.host.addEventListener('click', () => { for (const other of mine) other.setSolid(shape); });
    familyRow.append(a.host);
  }
  else for (const [shape, familyHue] of FAMILY) { const a = make(40, {shape, hue: familyHue, state: 'idle'}); a.fixedHue = true; a.fixedState = true; familyRow.append(a.host); }
  family.append(familyRow);

  const mock = h('div'); mock.append(h('div', 'label', '产品语境：侧栏 36px / 消息作者 24px'));
  const box = h('div', 'mock'), row = h('div', 'row'), rowAvatar = make(36), text = h('div');
  text.append(h('b', '', '研究 Bot'), h('span', '', '随时开始对话')); row.append(rowAvatar.host, text);
  const msg = h('div', 'msg'), author = h('div', 'author'), authorAvatar = make(24);
  author.append(authorAvatar.host, h('span', '', '研究 Bot')); msg.append(author, h('div', 'bubble', '我先梳理一下今天的研究方向。'));
  box.append(row, msg); mock.append(box); followers.push(rowAvatar, authorAvatar);

  const dark = h('div'); dark.append(h('div', 'label', '深色背景'));
  const darkRow = h('div', 'dark');
  for (const size of [48, 36, 24]) { const a = make(size); followers.push(a); darkRow.append(a.host); }
  dark.append(darkRow);

  card.append(head, stage, sizes, family, mock, dark); board.append(card);
}

const stateBar = document.getElementById('states'), auto = document.getElementById('auto'), swatches = document.getElementById('swatches');
function applyState(next) {
  state = next;
  for (const a of followers) a.setState(state);
  for (const button of stateBar.children) button.setAttribute('aria-pressed', button.dataset.state === state);
  for (const [node, dir] of captions) node.textContent = STATES.find(s => s[0] === state)[1] + '：' + dir.notes[state];
}
for (const [id, label] of STATES) {
  const button = h('button', '', label); button.dataset.state = id;
  button.addEventListener('click', () => { auto.checked = false; applyState(id); });
  stateBar.append(button);
}
for (const value of HUES) {
  const button = h('button'); button.style.background = window.AvatarLab.paint(value).body; button.setAttribute('aria-label', '色相 ' + value);
  button.setAttribute('aria-pressed', value === hue);
  button.addEventListener('click', () => {
    hue = value; for (const a of live) if (!a.fixedHue) a.setHue(hue);
    for (const other of swatches.children) other.setAttribute('aria-pressed', other === button);
  });
  swatches.append(button);
}
// While the user types, every avatar watches the input and nods on each keystroke.
const typing = document.getElementById('typing');
const watch = () => { const r = typing.getBoundingClientRect(); window.AvatarLab.attention = {x: r.left + Math.min(r.width - 12, 14 + typing.value.length * 8), y: r.top + r.height / 2}; };
typing.addEventListener('focus', watch); typing.addEventListener('blur', () => { window.AvatarLab.attention = null; });
typing.addEventListener('input', () => { watch(); for (const a of live) a.popV += 1.6; });
if (params.has('state')) auto.checked = false;
applyState(state);
setInterval(() => { if (auto.checked) applyState(STATES[(STATES.findIndex(s => s[0] === state) + 1) % STATES.length][0]); }, 2800);
})();
