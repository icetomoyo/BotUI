# 液面 liquid

方块是一只玻璃杯，装着 Bot 颜色的液体。没有眼睛，液面就是脸：开心时两边沿杯壁往上翘，难过时往下垂，生气时沸腾，睡着时又平又低。杯子倾斜时液面保持水平，跳起或转圈时会晃。工作时冒泡，进度就是装了多满。

来自 avatar-lab 的草图方向 U（液面），2026-11-28 做成主题。

## 用法

```js
import {createAvatar} from '@kodax-ai/botui/themes/liquid';   // 或相对路径 ./themes/liquid/index.js

const bot = createAvatar({identity: 'research-bot', size: 36});
sidebar.append(bot.el);
bot.setState('thinking');
```

从总入口用：先 `import '@kodax-ai/botui/themes/liquid'`，再 `createAvatar({theme: 'liquid', ...})`。自定义元素：同样先加载主题脚本，再写 `<bot-avatar theme="liquid" identity="research-bot"></bot-avatar>`。

## 与点阵的关系

外形（圆角方、圆、六边形）、颜色、动作、记号、粒子、交互、水印都和 [点阵](../matrix/README.md) 一样，选项和方法也完全相同；同一个 Bot ID 在两个主题里是同一个外形和颜色。不同的是：

| 项 | 液面 |
|---|---|
| 方块 | 浅色玻璃，液体是 Bot 的颜色，后面一层更深的液面做出厚度 |
| 眼型 | 没有眼睛；三种眼型变成三种气泡：`dot` 少而大，`bar` 中等，`tall` 多而小 |
| 眼神（`FACES`） | 21 种都是液面的姿态：弯曲（`happy` 上翘、`sad` 下垂）、波纹高低和碎度、倾斜（`skeptic`、`inspecting`）、沸腾（`angry`）、颜色偏向（`angry` 偏红、`sad` 偏蓝、`shy` / `love` 偏粉） |
| 状态（`MOODS`） | 液位、气泡多少、波纹速度：工作时冒泡，难过和睡着时液位低，庆祝时满；进度 = 液位；生成时从空慢慢灌满，关机时慢慢流干；思考时气泡绕圈，发送 / 接收时气泡横向流动 |
| 眨眼 | 液面泛起一圈涟漪 |
| 背面 | 转到背面仍看得见液体（它是玻璃杯） |

小尺寸（24 px 以下）时液面的弯曲不容易看出来，主要靠颜色、液位和气泡区分。

裁剪需要 SVG id，每个实例用一个递增计数生成唯一 id。除此之外模型是纯的：不碰 DOM、不用时钟和 `Math.random`。

## 纯模型

`createLiquid(options)` 与 `createMatrix` 用法相同。节点里有 `defs`、`clipPath` 和一个裁剪用的 `g`，这些节点带 `parent` 指向它所嵌套的节点。

## 文件

| 文件 | 内容 |
|---|---|
| `index.js` | 入口：`createAvatar`、`theme` 和各种表 |
| `avatar.js` | `LiquidAvatar`：继承点阵的 `MatrixAvatar`，只换模型 |
| `engine.js` | 液面：姿态表 `FACES`、状态表 `MOODS`、晃动、气泡 |
| `playground.html` | 试玩页（共用 `../solids/playground.js`） |
