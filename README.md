# BotUI

收录各种类型 Bot 形象的专门项目。RSIBot 采用其中一套主题。

目前做好的是推荐系列“立体家族”（带眼睛的立体）：36 个立体、16 种颜色、3 种眼型、55 个状态、17 个动作、21 种眼神，零依赖。其余方向还是草图，对比板在 `avatar-lab/directions.html`。

![立体家族的 36 个立体](docs/solids.svg)

同一个 Bot 在不同状态下的样子（每格换了一个立体和颜色）：

![状态示例](docs/states.svg)

以上是引擎自己导出的静止帧（`docs/make.html` 生成）；动起来的样子见下面的“本地查看”。

## 使用

```js
import {createAvatar} from './botui/index.js';

const bot = createAvatar({identity: 'research-bot', size: 36});
sidebar.append(bot.el);
bot.setState('thinking');
```

或者不写 JS：

```html
<script type="module" src="./botui/element.js"></script>
<bot-avatar identity="research-bot" size="36" state="thinking"></bot-avatar>
```

没有发布到 npm。按版本标签引用本仓库即可：拷贝、git 子模块，或 `npm install github:icetomoyo/BotUI#v0.1.0`。完整的选项和方法见 [themes/solids/README.md](themes/solids/README.md)。

## 结构

一个核心加每主题一个渲染器，零依赖的原生 ES 模块，不需要构建。

| 路径 | 内容 |
|---|---|
| `core/` | 各主题共用：帧循环、身份哈希、指针、状态词表（`states.js`）、主题注册（`registry.js`） |
| `themes/solids/` | 推荐系列“立体家族”：带眼睛的立体。用法见 [themes/solids/README.md](themes/solids/README.md) |
| `index.js` | 总入口：`createAvatar({theme, ...})` |
| `element.js` | 自定义元素 `<bot-avatar>` |
| `index.d.ts` | 类型声明 |
| `tests/check.html` | 自检页：把所有立体、状态、动作、眼神、颜色和选项跑一遍 |
| `avatar-lab/` | 早期草图存档，其余主题还在这里 |

## 本地查看

ES 模块不能从 `file://` 加载。双击根目录的 `serve.cmd` 会起本地服务并打开试玩页 `themes/solids/playground.html`。同目录的 `sheet.html`（全家福）和 `filmstrip.html`（连续帧）用来核对造型和动作。

自检：服务起来后打开 `http://127.0.0.1:8765/tests/check.html`，页面显示 `PASS` 或失败清单。
