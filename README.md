# BotUI

收录各种类型 Bot 形象的专门项目。RSIBot 采用其中一套主题。

目前做好的是推荐系列“立体家族”（带眼睛的立体）：36 个立体、16 种颜色、3 种眼型、55 个状态、17 个动作、21 种眼神，零依赖。其余方向还是草图，对比板在 `avatar-lab/directions.html`。

![立体家族的 36 个立体](docs/solids.svg)

同一个 Bot 在不同状态下的样子（每格换了一个立体和颜色）：

![状态示例](docs/states.svg)

以上是引擎自己导出的静止帧（`docs/make.html` 生成）；动起来的样子见下面的“本地查看”。

## 使用

```bash
npm install @kodax-ai/botui
```

```js
import {createAvatar} from '@kodax-ai/botui';

const bot = createAvatar({identity: 'research-bot', size: 36});
sidebar.append(bot.el);
bot.setState('thinking');
```

或者不写 JS、不用构建，直接从 CDN 引用：

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@kodax-ai/botui@0.1/element.js"></script>
<bot-avatar identity="research-bot" size="36" state="thinking"></bot-avatar>
```

只用一个主题时可以直接引用 `@kodax-ai/botui/themes/solids`。也可以不经 npm，按版本标签引用本仓库：`npm install github:icetomoyo/BotUI#v0.1.0`。完整的选项和方法见 [themes/solids/README.md](themes/solids/README.md)。

## 许可

源码公开，但不是开源软件。本项目采用 [KodaX-AI BotUI License 1.0](LICENSE)，版权归张伟（Wei Zhang，icetomoyo）/ KodaX-AI 所有。要点（以 LICENSE 原文为准）：

- **任何使用**都必须保留 `LICENSE`、`NOTICE` 和代码、SVG 里的版权信息，并在产品的“关于”、文档或致谢处写明：`Bot avatars by BotUI © icetomoyo / KodaX-AI`。
- **个人、学习、非商业使用**：免费，可以用 `watermark: false` 关掉水印。
- **商业或组织内使用**（公司、学校、机构内部使用也算）：免费，但必须保持水印开启、清晰可见、不被遮挡或改动。形象在 48 px 及以上时右下角显示 `KodaX-AI`。
- **商用去水印**：需要与 KodaX-AI 另签书面授权。联系方式见 LICENSE。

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

## 发布到 npm（维护者）

包名 `@kodax-ai/botui`，发布方式照搬 KodaX：仓库里的 `package.json` 始终是 `private: true`，直接 `npm publish` 会被拒绝。只有 `scripts/release.mjs` 会在打包那一刻把它改成 false，打完包立即还原。

```bash
npm version patch          # 或 minor / major / 0.2.0-beta.0；会提交并打 v<版本> 标签
npm run release:dry        # 全流程演练，最后一步是 npm publish --dry-run
npm run release            # 真发布，不可撤销；开了 2FA 就加 -- --otp=123456
git push --follow-tags
```

`release.mjs` 依次做这些事，任何一步失败都会停下：

1. 检查 `package.json`：包名、`files` 白名单、`exports`、LICENSE，以及这个版本在 npm 上还不存在。
2. 检查 git：工作区干净，HEAD 上有 `v<版本>` 标签（演练和 `--pack-only` 只给警告）。
3. 用无头 Chrome 跑 `tests/check.html`，必须显示 `PASS`（单独跑：`npm run check`）。
4. 打包到 `.release/`，然后审计 tarball：必需文件都在，没有测试、草图、截图之类的开发文件混进去，每个相对 import 都能在包里找到；最后把包按使用方的方式装进临时目录，在 Node 里按包名 import 一遍。
5. `npm publish` 到 `registry.npmjs.org`，不受本机 `.npmrc` 镜像设置影响。版本号带 `-beta.N` / `-rc.N` 时，dist-tag 自动设为 `beta` / `rc`，不会覆盖 `latest`。

其他参数：`--tag=next` 指定 dist-tag，`--skip-check` 跳过 Chrome 自检。`npm run pack:local` 只打包不发布，生成的 tgz 可以在别的项目里 `npm install <路径>` 试用。
