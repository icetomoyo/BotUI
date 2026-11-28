# 手绘 doodle

用墨线手绘的 Bot：轮廓描两遍（一道实线，一道更淡、收笔时越过起点的线），颜色像马克笔一样涂得稍微出了线，右下角几笔排线做阴影。线条会“沸腾”：每秒重画八次，每次抖得不一样，就像手绘动画。眼睛和立体家族同形，每种眼神配一张嘴，害羞时脸上划几道红。

来自 avatar-lab 的草图方向 O（手绘），2026-11-28 做成主题。

## 用法

```js
import {createAvatar} from '@kodax-ai/botui/themes/doodle';   // 或相对路径 ./themes/doodle/index.js

const bot = createAvatar({identity: 'research-bot', size: 36});
sidebar.append(bot.el);
bot.setState('thinking');
```

从总入口用：先 `import '@kodax-ai/botui/themes/doodle'`，再 `createAvatar({theme: 'doodle', ...})`。自定义元素：同样先加载主题脚本，再写 `<bot-avatar theme="doodle" identity="research-bot"></bot-avatar>`。

## 与点阵的关系

外形（圆角方、圆、六边形）、颜色、动作、记号、粒子、交互、水印都和 [点阵](../matrix/README.md) 一样，选项和方法也完全相同；同一个 Bot ID 在两个主题里是同一个外形、颜色和眼型。不同的是：

| 项 | 手绘 |
|---|---|
| 身体 | 三种外形都画成抖动的墨线，填色偏移出线 |
| 眼睛 | 用立体家族的 `eyeShape`：21 种眼神、三种眼型同形，线条一样会抖 |
| 嘴（`MOUTHS`） | 每种眼神一张：开心上弯、难过下弯、生气锯齿、惊讶一个圈、困一条平线……说话的状态（输出、听写、哼歌、大笑、打招呼）嘴一张一合 |
| 腮红 | 三道短斜线 |
| 信号状态 | 屏幕不放图案，靠眼神、嘴和右上角记号表达；进度状态外圈有一道铅笔画的弧 |
| 沸腾 | 抖动由帧号的哈希决定，每 1/8 秒换一次；静止帧（`static`）不抖 |

## 纯模型

`createDoodle(options)` 与 `createMatrix` 用法相同。不碰 DOM、不用时钟和 `Math.random`，同样的输入永远得到同样的帧。

## 文件

| 文件 | 内容 |
|---|---|
| `index.js` | 入口：`createAvatar`、`theme` 和各种表 |
| `avatar.js` | `DoodleAvatar`：继承点阵的 `MatrixAvatar`，只换模型 |
| `engine.js` | 手绘：抖动的轮廓、排线、眼睛、嘴表 `MOUTHS`、进度弧 |
| `playground.html` | 试玩页（共用 `../solids/playground.js`） |
