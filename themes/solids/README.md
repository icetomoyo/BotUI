# 立体家族 solids

带眼睛的立体。BotUI 的推荐系列。一个 Bot 的形象 = 立体 × 颜色 × 眼型，由 Bot ID 稳定决定，也可以逐项指定。

零依赖、原生 ES 模块、不需要构建。每个形象是一个 `<span>` 里的一张 SVG。

## 用法

```js
import {createAvatar} from '@kodax-ai/botui/themes/solids';   // 或相对路径 ./themes/solids/index.js

const bot = createAvatar({identity: 'research-bot', size: 36});
sidebar.append(bot.el);
bot.setState('thinking');
```

不写 JS 也可以用自定义元素：

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@kodax-ai/botui@0.1/element.js"></script>
<bot-avatar identity="research-bot" size="36" state="thinking"></bot-avatar>
```

元素的属性与下面的选项同名（驼峰改成短横线：`eye-color`、`max-frame-rate`）。布尔属性出现即为开：`static`、`emphasized`、`paused`、`inert`（不响应交互）、`untracked`（不跟随指针）、`no-watermark`（关掉水印，仅限许可证允许的情况）。形象对象在 `element.avatar`。

## 选项

| 选项 | 默认 | 说明 |
|---|---|---|
| `identity` | `'bot'` | Bot ID。没指定的立体、颜色、眼型都由它决定，同一个 ID 永远是同一个样子 |
| `pool` | 全部 | 限定 ID 能分到的范围：`{shapes, colors, eyes}`，各为名字数组 |
| `size` | `36` | 宽高，CSS 像素。40 以下眼睛自动放大 |
| `shape` | 由 ID | `SHAPES` 里的名字，共 36 个 |
| `color` | 由 ID | `COLORS` 里的名字，共 16 个。后 4 个中性色（brown、gray、black、white）不会被 ID 自动分到 |
| `hue` | – | 不用命名颜色时，直接给 OKLCH 色相 0–360 |
| `eyes` | 由 ID | `bar` 竖条、`dot` 圆点、`tall` 长条 |
| `eyeColor` | 近白 | 任意 CSS 颜色 |
| `state` | `'idle'` | `STATES` 里的名字，共 55 个，见下 |
| `progress` | 循环 | 0–1，`progress` 状态显示的进度 |
| `scheme` | `'light'` | 所在背景：`light`、`dark`、`auto`（跟随系统） |
| `signals` | `'around'` | 信号类状态的画法：`around` 画在身体周围，`morph` 身体变成符号 |
| `emphasized` | `false` | 标记为当前 Bot：略放大，脚下有光环 |
| `interactive` | `true` | 悬停、按压、点击、拖拽旋转 |
| `track` | `true` | 头和眼睛跟随指针 |
| `static` | `false` | 只显示静止姿态。系统开了“减少动态效果”时总是如此 |
| `playing` | `true` | `false` 暂停 |
| `maxFrameRate` | `60` | 帧率上限 |
| `autoplay` | `true` | `false` 时不进帧循环，由你调用 `step(dt)` |
| `label` | – | 无障碍名称。不给则对读屏隐藏 |
| `watermark` | `true` | 右下角的 KodaX-AI 标记，48 px 及以上才画。商业或组织内使用必须保持开启，见根目录 [LICENSE](../../LICENSE) |

## 方法

| 方法 | 说明 |
|---|---|
| `update(options)` | 改任意选项。换立体时会转身变过去 |
| `setState(name)` | 切换状态。接受别名：`waiting`、`failed`、`celebrate`、`pending`、`done`、`love` |
| `play(name)` | 播一次动作（`GESTURES`，17 个），叠加在状态上 |
| `express(name, ms)` / `setExpression(name, {duration})` | 临时换眼神（`EXPRESSIONS`，21 个） |
| `poke(action, {turns})` | `'spin'`、`'bounce'`、`'nod'` 或任意动作名；不给参数则随机反应 |
| `lookAt(x, y)` / `gaze(point)` | 盯住页面上一个点；传 `null` 交还给指针 |
| `look({x, y})` | 固定朝一个方向看，各轴 -1..1；传 `null` 取消 |
| `blink()`、`nudge()` | 眨眼；轻点一下头（适合每次按键） |
| `restart()` | 当前状态从头开始 |
| `suspend()` / `resume()` | 离开 / 回到帧循环（元素暂时不在页面上时用） |
| `step(dt)` | 手动推进 dt 秒并重画。同样的 ID 和同样的步进得到同样的画面 |
| `toSVG()` | 当前这一帧的独立 SVG 字符串 |
| `dispose()` | 移除并释放 |

`setAttention({x, y})` 让页面上所有形象一起看向一个点（比如输入框的光标），传 `null` 取消。

用户点击形象时，`el` 上会冒泡一个 `bot-poke` 事件，`detail.avatar` 是被点的形象。

## 状态

| 组 | 状态 |
|---|---|
| 工作流程 17 | idle listening thinking streaming searching reading working coding running computing controlling asking blocked finished error sleeping waking |
| 情绪反应 18 | happy excited laughing proud curious playful shy surprised suspicious angry confused sad drowsy bored scared celebrating approving loving |
| 信号 13 | orbit radar progress loading spawning dictating sending receiving uploading writing alerting bouncing powering-down |
| 产品场景 4 | humming notifying dragging greeting |
| 展示 3 | logo showcase turntable |

状态的名字和含义定义在 `core/states.js`，所有主题共用；换主题不需要改产品代码。

## 文件

| 文件 | 内容 |
|---|---|
| `index.js` | 入口和导出 |
| `avatar.js` | `SolidAvatar`：选项、交互、物理、渲染 |
| `geometry.js` | 36 个立体的网格 |
| `face.js` | 眼型和眼神 |
| `../../core/motion.js` | 每个状态的姿态、动作、空闲小动作（移到了 `core/`，所有主题共用这一份） |
| `symbols.js` | `signals: 'morph'` 时身体变成的符号 |
| `playground.html`、`playground.js` | 试玩页。`playground.js` 加载所在页面目录的 `index.js`，点阵主题共用它 |
| `sheet.html`、`filmstrip.html` | 全家福和连续帧，核对造型和动作用 |
| `pose.html` | 核对默认姿态：可切换侧转、俯仰和是否跟随鼠标 |

## 加一个立体

在 `geometry.js` 的 `DEFS` 里加一行：名字、中文名、分组（`poly` 多面体、`lathe` 旋转体、`badge` 厚片）和一个生成网格的函数。眼睛、状态、动作、交互都会自动适用。加完跑一遍 `tests/check.html`。
