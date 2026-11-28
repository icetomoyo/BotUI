# 活点 dots

五颗带弹簧的点，画在点阵主题的彩色方块上。每颗点是一个能移动、拉长、旋转的胶囊，被弹簧拉向目标位置，所以每次换表情都是一次物理运动：眼睛拉长成竖条，分裂成对勾，合并成一颗点。用不到的点缩进旁边一颗看得见的点里，之后再从里面分裂出来。

来自 avatar-lab 的草图方向 H（活点），2026-11-28 做成主题。

## 用法

```js
import {createAvatar} from '@kodax-ai/botui/themes/dots';   // 或相对路径 ./themes/dots/index.js

const bot = createAvatar({identity: 'research-bot', size: 36});
sidebar.append(bot.el);
bot.setState('thinking');
```

从总入口用：先 `import '@kodax-ai/botui/themes/dots'`，再 `createAvatar({theme: 'dots', ...})`。自定义元素：同样先加载主题脚本，再写 `<bot-avatar theme="dots" identity="research-bot"></bot-avatar>`。

## 与点阵的关系

方块、外形（圆角方、圆、六边形）、颜色、动作、记号、粒子、交互、水印都和 [点阵](../matrix/README.md) 一样，选项和方法也完全相同；同一个 Bot ID 在两个主题里是同一个外形、颜色和眼型。不同的只有脸：

| 项 | 活点 |
|---|---|
| 眼型 | `dot` 圆点、`bar` 竖条、`tall` 长条，是一颗点的三种比例 |
| 眼神 | 21 种都有，由 1–2 颗点拼成：`happy` 是两笔 ^，`squint` 是 > <，`love` 是两颗红心，`sparkle` 是来回转的十字 |
| 换表情 | 立即开始变形，不像点阵那样藏在一次眨眼后面 |
| 信号状态 | 点拼成图案：思考三点弹跳、输出五根音柱、完成对勾、进度条、雷达、上下行箭头、书写、感叹号等 |
| 戳一下 | 除了点阵的反应，五颗点还会被弹散再弹回来 |

## 纯模型

`createDots(options)` 与 `createMatrix` 用法相同，只是脸换成五颗点。不碰 DOM、不用时钟和 `Math.random`，同样的输入永远得到同样的帧。

## 文件

| 文件 | 内容 |
|---|---|
| `index.js` | 入口：`createAvatar`、`theme` 和各种表 |
| `avatar.js` | `DotsAvatar`：继承点阵的 `MatrixAvatar`，只换模型 |
| `engine.js` | 五颗点：眼神表 `FACES`、屏幕表 `SCREENS`、弹簧 |
| `playground.html` | 试玩页（共用 `../solids/playground.js`） |
