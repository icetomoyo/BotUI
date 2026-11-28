# 光标 caret

脸是一个文本光标，画在点阵主题的彩色方块上。空闲时像光标一样闪，一格一格跟着指针跳。每种表情都是同一笔弯成的字形（开心 `^`、闭眼 `_`、怀疑 `¬`、完成 ✓），弹簧带着它从一个字形弹到下一个。工作时像终端转圈，或者往右推、身后留下打好的字块。

来自 avatar-lab 的草图方向 T（光标），2026-11-28 做成主题。

## 用法

```js
import {createAvatar} from '@kodax-ai/botui/themes/caret';   // 或相对路径 ./themes/caret/index.js

const bot = createAvatar({identity: 'research-bot', size: 36});
sidebar.append(bot.el);
bot.setState('thinking');
```

从总入口用：先 `import '@kodax-ai/botui/themes/caret'`，再 `createAvatar({theme: 'caret', ...})`。自定义元素：同样先加载主题脚本，再写 `<bot-avatar theme="caret" identity="research-bot"></bot-avatar>`。

## 与点阵的关系

方块、外形（圆角方、圆、六边形）、颜色、动作、记号、粒子、交互、水印都和 [点阵](../matrix/README.md) 一样，选项和方法也完全相同；同一个 Bot ID 在两个主题里是同一个外形、颜色和眼型。不同的只有脸：

| 项 | 光标 |
|---|---|
| 眼型 | `dot` 块光标、`bar` 竖线光标、`tall` 细长竖线 |
| 眼神 | 21 种都是一笔四点的字形：`happy` ^、`squint` >、`sad` ⌒、`skeptic` ¬、`cross` ×、`love` 红色 ♥、`sparkle` 来回转的十字 |
| 换表情 | 立即开始，四个点各自被弹簧拉过去 |
| 空闲 | 中性表情时像真光标一样闪（静止帧不闪），视线一格一格地跳 |
| 信号状态 | 思考像终端转圈（每次转 1/8）、输出往右推并留下字块、进度是填满的字块、完成 ✓、雷达扫线、上下行箭头、书写、感叹号、关机时先一条横线再一个暗点 |
| 戳一下 | 除了点阵的反应，光标的四个点会被弹乱再弹回来 |

## 纯模型

`createCaret(options)` 与 `createMatrix` 用法相同，只是脸换成一条折线和几个字块。不碰 DOM、不用时钟和 `Math.random`，同样的输入永远得到同样的帧。

## 文件

| 文件 | 内容 |
|---|---|
| `index.js` | 入口：`createAvatar`、`theme` 和各种表 |
| `avatar.js` | `CaretAvatar`：继承点阵的 `MatrixAvatar`，只换模型 |
| `engine.js` | 光标：字形表 `FACES`、屏幕表 `SCREENS`、弹簧 |
| `playground.html` | 试玩页（共用 `../solids/playground.js`） |
