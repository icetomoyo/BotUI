# 字符脸 kaomoji

脸是打出来的几个字符，画在点阵主题的彩色方块上：`o_o`、`^_^`、`>_<`。聊天 Bot 的脸和它的回复是同一种媒介。换表情藏在一次眨眼后面：一行字合上，换字，再睁开。信号状态也是字符：滚动的省略号、百分比、往前推的箭头。

来自 avatar-lab 的草图方向 K（字符脸），2026-11-28 做成主题。

## 用法

```js
import {createAvatar} from '@kodax-ai/botui/themes/kaomoji';   // 或相对路径 ./themes/kaomoji/index.js

const bot = createAvatar({identity: 'research-bot', size: 36});
sidebar.append(bot.el);
bot.setState('thinking');
```

从总入口用：先 `import '@kodax-ai/botui/themes/kaomoji'`，再 `createAvatar({theme: 'kaomoji', ...})`。自定义元素：同样先加载主题脚本，再写 `<bot-avatar theme="kaomoji" identity="research-bot"></bot-avatar>`。

## 与点阵的关系

方块、外形（圆角方、圆、六边形）、颜色、动作、记号、粒子、交互、水印都和 [点阵](../matrix/README.md) 一样，选项和方法也完全相同；同一个 Bot ID 在两个主题里是同一个外形、颜色和眼型。不同的只有脸：

| 项 | 字符脸 |
|---|---|
| 眼型 | `dot` 是 `•_•`，`bar` 是 `o_o`，`tall` 是 `0_0` |
| 眼神 | 21 种都有：`happy` `^_^`、`sad` `;_;`、`angry` `ÒдÓ`、`skeptic` `¬_¬`、`love` 红色 `♥_♥`、`dizzy` 在 `@_@` 和 `6_9` 之间跳 |
| 换表情 | 藏在一次眨眼后面，和点阵一样 |
| 信号状态 | 思考 `•••` 滚动、输出时嘴一张一合、进度 `60%`、加载 `·o·`、发送 `>>>`、接收 `<<<`、上传 `^^^` 上浮、书写 `abc_`、提醒 `(!)` |
| 字体 | 系统等宽字体（`ui-monospace`、Cascadia Mono、SF Mono、Menlo、Consolas），不加载网络字体；不同系统字形略有差别 |

## 纯模型

`createKaomoji(options)` 与 `createMatrix` 用法相同，只是脸换成一个 `text` 节点（`text` 属性即文本内容）。不碰 DOM、不用时钟和 `Math.random`，同样的输入永远得到同样的帧。

## 文件

| 文件 | 内容 |
|---|---|
| `index.js` | 入口：`createAvatar`、`theme` 和各种表 |
| `avatar.js` | `KaomojiAvatar`：继承点阵的 `MatrixAvatar`，只换模型 |
| `engine.js` | 字符脸：眼神表 `FACES`、屏幕表 `SCREENS` |
| `playground.html` | 试玩页（共用 `../solids/playground.js`） |
