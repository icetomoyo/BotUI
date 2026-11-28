# 光晕 orb

方块里三团相邻色相的柔光在缓缓流动，前面是和立体家族一样的眼睛。状态决定光的情绪：工作时转得快，困了慢下来，生气和出错偏暖，难过和害怕偏冷，庆祝时色相散开。说话时有一张嘴，进度时外圈一道环慢慢填满。

来自 avatar-lab 的草图方向 AC+（光晕带眼睛），2026-11-28 做成主题。

## 用法

```js
import {createAvatar} from '@kodax-ai/botui/themes/orb';   // 或相对路径 ./themes/orb/index.js

const bot = createAvatar({identity: 'research-bot', size: 36});
sidebar.append(bot.el);
bot.setState('thinking');
```

从总入口用：先 `import '@kodax-ai/botui/themes/orb'`，再 `createAvatar({theme: 'orb', ...})`。自定义元素：同样先加载主题脚本，再写 `<bot-avatar theme="orb" identity="research-bot"></bot-avatar>`。

## 与点阵的关系

外形（圆角方、圆、六边形）、颜色、动作、记号、粒子、交互、水印都和 [点阵](../matrix/README.md) 一样，选项和方法也完全相同；同一个 Bot ID 在两个主题里是同一个外形、颜色和眼型。不同的是：

| 项 | 光晕 |
|---|---|
| 方块 | 底色上三团径向渐变的光（本色、偏亮、偏深的两个邻近色相），沿各自的轨迹绕转，左上一点高光 |
| 眼睛 | 直接用立体家族的 `eyeShape`：21 种眼神、三种眼型都和立体家族同形 |
| 情绪（`MOODS`） | 每个状态一组：转速、色相散开程度、亮度、偏向的色相（生气 / 出错偏红，难过 / 害怕偏蓝，喜爱偏粉） |
| 嘴 | 只在说话的状态出现（输出、听写、哼歌、大笑、打招呼），一张一合 |
| 信号状态 | 屏幕不放图案，靠光的情绪、眼神和右上角记号表达；进度状态外圈有一道填充环 |

渐变和裁剪需要 SVG id，每个光晕实例用一个递增计数生成唯一 id，所以同一页面放多少个都不会串。除此之外模型是纯的：不碰 DOM、不用时钟和 `Math.random`。

## 纯模型

`createOrb(options)` 与 `createMatrix` 用法相同。节点里有 `defs`、`clipPath`、`radialGradient`、`stop` 和一个裁剪用的 `g`，这些节点带 `parent` 指向它所嵌套的节点。

## 文件

| 文件 | 内容 |
|---|---|
| `index.js` | 入口：`createAvatar`、`theme` 和各种表 |
| `avatar.js` | `OrbAvatar`：继承点阵的 `MatrixAvatar`，只换模型 |
| `engine.js` | 光晕：情绪表 `MOODS`、流动的光、眼睛、嘴、进度环 |
| `playground.html` | 试玩页（共用 `../solids/playground.js`） |
