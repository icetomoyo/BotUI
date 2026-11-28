# 像素生物 critter

一只像素画小生物：方块像素拼成的身体、两只脚，耳朵就是外形（猫耳、熊耳、兔耳、天线）。脸是点阵主题的 5×5 屏幕，每种眼神和信号都画成身体上的像素。工作时原地踏步，累了或卡住时坐下；猫会抖耳朵，兔子难过时耳朵耷拉，天线在思考时一闪一闪。

来自 avatar-lab 的草图方向 J（像素生物），2026-11-28 做成主题。

## 用法

```js
import {createAvatar} from '@kodax-ai/botui/themes/critter';   // 或相对路径 ./themes/critter/index.js

const bot = createAvatar({identity: 'research-bot', size: 36});
sidebar.append(bot.el);
bot.setState('thinking');
```

从总入口用：先 `import '@kodax-ai/botui/themes/critter'`，再 `createAvatar({theme: 'critter', ...})`。自定义元素：同样先加载主题脚本，再写 `<bot-avatar theme="critter" identity="research-bot"></bot-avatar>`。

## 与点阵的关系

颜色、眼型、动作、记号、粒子、交互、水印都和 [点阵](../matrix/README.md) 一样，选项和方法也相同；同一个 Bot ID 在两个主题里是同一种颜色和眼型。不同的是：

| 项 | 像素生物 |
|---|---|
| `shape` | 耳朵：`cat` 猫耳、`bear` 熊耳、`bunny` 兔耳、`antenna` 天线。由 Bot ID 稳定决定，和点阵的外形是两套 |
| 脸 | 点阵的 `FACES` 和 `SCREENS` 原样使用，亮的点画成深色像素，不亮的不画 |
| 坐下 | 睡觉、阻塞、困、无聊、难过、出错、关机时脚收起、身体下沉 |
| 踏步 | 工作、编码、运行、控制、搜索、发送、接收、上传时两只脚轮流抬起 |
| 耳朵 | 猫隔几秒抖一下耳朵；兔子在难过、困、出错、害怕时耳朵耷拉；天线的灯在思考、计算、加载、聆听时闪 |
| 背面 | 转到背面只有身体，没有脸 |

## 纯模型

`createCritter(options)` 与 `createMatrix` 用法相同，`shape` 换成耳朵的名字。不碰 DOM、不用时钟和 `Math.random`，同样的输入永远得到同样的帧。

## 文件

| 文件 | 内容 |
|---|---|
| `index.js` | 入口：`createAvatar`、`theme` 和各种表 |
| `avatar.js` | `CritterAvatar`：继承点阵的 `MatrixAvatar`，换模型和外形表 |
| `engine.js` | 像素身体、耳朵表、坐下和踏步；脸用点阵的 `lit()` |
| `playground.html` | 试玩页（共用 `../solids/playground.js`） |
