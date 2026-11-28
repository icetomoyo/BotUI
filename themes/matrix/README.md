# 点阵 matrix

彩色方块上的 5×5 点阵屏。一个 Bot 的形象 = 外形 × 颜色 × 眼型，由 Bot ID 稳定决定。颜色和眼型与立体家族算法相同，所以同一个 Bot 在两个主题里是同一种颜色、同一种眼睛。

最早由 RSIBot 绘制（`ui/bot-avatar/engine.js`），2026-11-28 收回 BotUI，并改了视觉：方块缩小留出边距，点更小且灭点也看得见，压扁和倾斜减弱，换成真正的圆角六边形，白色方块加细描边，思考轨迹更亮。

## 用法

```js
import {createAvatar} from '@kodax-ai/botui/themes/matrix';   // 或相对路径 ./themes/matrix/index.js

const bot = createAvatar({identity: 'research-bot', size: 36});
sidebar.append(bot.el);
bot.setState('thinking');
```

从总入口用：先 `import '@kodax-ai/botui/themes/matrix'`，再 `createAvatar({theme: 'matrix', ...})`（不写 `theme` 时是默认的立体家族）。自定义元素：同样先加载主题脚本，再写 `<bot-avatar theme="matrix" identity="research-bot"></bot-avatar>`。

## 与立体家族的差别

选项、方法、状态、动作、眼神、交互、水印都和 [立体家族](../solids/README.md) 一样，只有这些不同：

| 项 | 点阵 |
|---|---|
| `shape` | 屏幕外形：`squircle` 圆角方、`circle` 圆、`hex` 六边形 |
| `eyes` | 同样是 `bar`、`dot`、`tall`，画成 2、1、3 个竖排的点 |
| `eyeColor` | 不适用，点用方块自己的墨色 |
| `signals` | 不适用：信号状态（环绕、雷达、进度、上传等）直接在屏幕上播放 |
| 眼神 | 21 种都有，画成点的图案（`FACES`） |
| 转身 | 小角度时脸在屏上平移；转过约四分之一圈像卡片一样翻面，背面不显示脸 |
| 压扁 | 不到立体家族的三分之一。屏幕是硬的，阻塞和按住靠下沉、闭眼、点变暗来表现 |

动作和姿态表与立体家族共用 `core/motion.js`，所有主题动起来节奏一致。

## 纯模型

`createMatrix(options)` 是不碰 DOM 的模型：`step(dt, {look, hover, press, dragging})` 返回 `{transform, nodes}`（纯 SVG 属性），`layout` 列出要建的节点。同样的 Bot、同样的输入永远得到同样的帧。想用别的渲染方式（Canvas、原生端）可以只拿它。

## 文件

| 文件 | 内容 |
|---|---|
| `index.js` | 入口：`createAvatar`、`theme` 和各种表 |
| `avatar.js` | `MatrixAvatar`：DOM、交互、视线、水印 |
| `engine.js` | 纯模型：外形、点阵表情、屏幕动画、周边记号和粒子 |
| `playground.html` | 试玩页（与立体家族共用 `../solids/playground.js`） |

活点、字符脸、光标、光晕、液面、像素生物、手绘这七个主题都建在点阵上：继承 `Matrix` 和 `MatrixAvatar`，按需重写 `tileLayout` / `drawTile`（身体）、`faceLayout` / `drawFace`（脸）、`static shapes`（外形表）和 `createModel`。模型节点可以带 `parent` 嵌套（用于 `defs`、`clipPath`、渐变），名为 `text` 的属性是文本内容。改这里的公共部分时，所有主题一起跑 `tests/check.html`。
