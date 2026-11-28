# BotUI

收录各种类型 Bot 形象的专门项目。RSIBot 采用其中一套主题。

共 9 个主题，零依赖。推荐系列是“立体家族”（带眼睛的立体）：36 个立体、16 种颜色、3 种眼型、55 个状态、17 个动作、21 种眼神。另外 8 个主题共用点阵主题的引擎（见下面的“主题”），颜色、眼型、状态、动作、眼神与立体家族一致，同一个 Bot ID 在每个主题里是同一种颜色和眼型。早期草图的对比板在 `avatar-lab/directions.html`。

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

总入口只带默认主题立体家族，其他主题按需引入，不用的不会进你的包：

```js
import {createAvatar} from '@kodax-ai/botui';
import '@kodax-ai/botui/themes/kaomoji';            // 引入即注册

const bot = createAvatar({theme: 'kaomoji', identity: 'research-bot'});
```

只用一个主题时也可以直接 `import {createAvatar} from '@kodax-ai/botui/themes/<主题名>'`。CDN 用法同理：先加载 `themes/<主题名>/index.js`，再写 `<bot-avatar theme="<主题名>">`。也可以不经 npm，按版本标签引用本仓库：`npm install github:icetomoyo/BotUI#v0.1.2`。接入说明（选主题、React / Vue / 纯 HTML、状态映射、包体积、水印）见 [docs/usage.md](docs/usage.md)，它也随 npm 包发布。完整的选项和方法见 [themes/solids/README.md](themes/solids/README.md)。

## 主题

| 主题 | `theme` | 样子 | 说明 |
|---|---|---|---|
| 立体家族 | `solids` | 带眼睛的立体（默认） | [themes/solids](themes/solids/README.md) |
| 点阵 | `matrix` | 彩色方块上的 5×5 点阵屏 | [themes/matrix](themes/matrix/README.md) |
| 活点 | `dots` | 五颗带弹簧的点，拉长、分裂、合并成表情 | [themes/dots](themes/dots/README.md) |
| 字符脸 | `kaomoji` | 打出来的字符脸 `o_o` `^_^` | [themes/kaomoji](themes/kaomoji/README.md) |
| 光标 | `caret` | 一个文本光标，弯成各种字形 | [themes/caret](themes/caret/README.md) |
| 光晕 | `orb` | 流动的柔光，加立体家族的眼睛 | [themes/orb](themes/orb/README.md) |
| 液面 | `liquid` | 玻璃杯里的液体，液面就是脸 | [themes/liquid](themes/liquid/README.md) |
| 像素生物 | `critter` | 像素画小生物，猫耳 / 熊耳 / 兔耳 / 天线 | [themes/critter](themes/critter/README.md) |
| 手绘 | `doodle` | 抖动的墨线手绘，带嘴 | [themes/doodle](themes/doodle/README.md) |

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
| `core/` | 各主题共用：帧循环、身份哈希、指针、状态词表（`states.js`）、主题注册（`registry.js`）、姿态和动作（`motion.js`）、颜色眼型水印（`identity.js`） |
| `themes/solids/` | 推荐系列“立体家族”：带眼睛的立体。用法见 [themes/solids/README.md](themes/solids/README.md) |
| `themes/matrix/` | 点阵：彩色方块上的 5×5 点阵屏，颜色和眼型与立体家族一致。用法见 [themes/matrix/README.md](themes/matrix/README.md) |
| `themes/dots/` | 活点：同一块方块上五颗带弹簧的点，拉长、分裂、合并成每种表情。用法见 [themes/dots/README.md](themes/dots/README.md) |
| `themes/kaomoji/` … `themes/doodle/` | 字符脸、光标、光晕、液面、像素生物、手绘，都建在点阵上，各自目录有 README |
| `index.js` | 总入口：`createAvatar({theme, ...})`，只带立体家族，其他主题引入后自动注册 |
| `element.js` | 自定义元素 `<bot-avatar>` |
| `index.d.ts` | 类型声明 |
| `tests/check.html` | 自检页：把每个主题的所有外形、状态、动作、眼神、颜色和选项跑一遍 |
| `docs/usage.md` | 给使用方的接入说明（随 npm 包发布） |
| `avatar-lab/` | 早期草图存档 |

## 本地查看

ES 模块不能从 `file://` 加载。双击根目录的 `serve.cmd` 会起本地服务并打开试玩页 `themes/solids/playground.html`（其他主题在各自目录下，如 `themes/matrix/playground.html`）。立体家族目录里的 `sheet.html`（全家福）和 `filmstrip.html`（连续帧）用来核对造型和动作。

自检：服务起来后打开 `http://127.0.0.1:8765/tests/check.html`，页面显示 `PASS` 或失败清单。

## 发布到 npm（维护者）

包名 `@kodax-ai/botui`，发布方式照搬 KodaX：仓库里的 `package.json` 始终是 `private: true`，直接 `npm publish` 会被拒绝。只有 `scripts/release.mjs` 会在打包那一刻把它改成 false，打完包立即还原。

在仓库根目录运行 `npm run release`（与 `node scripts/release.mjs` 完全等同，后面的版本词和 `--dry-run`、`--otp=...` 等参数两种写法都一样）。

最简单的用法：自己把 `package.json` 的 `version` 改好并提交，然后不带参数运行 `npm run release`。dist-tag 按版本号自动决定，和 KodaX 一样：

| package.json version | dist-tag |
|---|---|
| `0.2.0-alpha.3` | `alpha` |
| `0.2.0-beta.9` | `beta` |
| `0.2.0-rc.4` | `rc` |
| `0.2.0` | `latest` |

也可以让脚本帮你改版本号，按 alpha → beta → rc → 正式版走：

```bash
npm run release alpha minor   # 0.1.0         -> 0.2.0-alpha.0（从正式版开新一轮；minor 可换成 patch / major，省略时是 patch）
npm run release alpha         # 0.2.0-alpha.0 -> 0.2.0-alpha.1
npm run release beta          # 0.2.0-alpha.1 -> 0.2.0-beta.0
npm run release rc            # 0.2.0-beta.N  -> 0.2.0-rc.0
npm run release final         # 0.2.0-rc.N    -> 0.2.0
npm run release patch         # 0.2.0         -> 0.2.1（不走预发布的小修）
```

每一行都会：跑检查 → 打包审计 → 提交 `Release v<版本>` 并打标签 → 发布 → 推送。任何一行后面加 `--dry-run` 就是演练，不提交、不打标签，也不真发布。alpha / beta / rc 分别发到 npm 的 `alpha` / `beta` / `rc` 标签，只有正式版发到 `latest`，所以 `npm install @kodax-ai/botui` 永远拿到正式版，想试 beta 的人用 `npm install @kodax-ai/botui@beta`。新版本必须比当前版本高，写反了会直接报错。

也支持 `minor`、`major`、`prerelease` 和直接写版本号（如 `npm run release 0.3.0-beta.0`）。

不带参数时，HEAD 还没打标签的话脚本会自动打上 `v<版本>`。参数写错（比如 `--dryrun`）时，用 `node` 运行会直接报错；用 `npm run` 运行时 npm 会把它吞掉，脚本就当成真发布。和 KodaX 一样，真发布不会再问确认，没把握时先加 `--dry-run` 演练。

`release.mjs` 依次做这些事，任何一步失败都会停下：

1. 检查 `package.json`：包名、`files` 白名单、`exports`、LICENSE，以及目标版本在 npm 上还不存在。
2. 检查 git：已跟踪的文件没有未提交的改动（与包无关的未跟踪文件不影响）；目标版本的标签状态正确。演练和 `--pack-only` 只给警告。
3. 用无头 Chrome 跑 `tests/check.html`，必须显示 `PASS`（单独跑：`npm run check`）。
4. 按目标版本打包到 `.release/`，然后审计：必需文件都在；测试、草图、截图之类的开发文件没有混进去；进包的每个文件都已提交且未修改；每个相对 import 都能在包里找到；最后把包按使用方的方式装进临时目录，在 Node 里按包名 import 一遍。
5. 改版本号、提交 `Release v<版本>`、打标签。前面所有可能失败的步骤都已经跑完，所以审计失败不会留下半截的版本提交。
6. `npm publish` 到 `registry.npmjs.org`，不受本机 `.npmrc` 镜像设置影响。dist-tag 按上面的表自动决定，预发布版本不会覆盖 `latest`。
7. `git push origin <分支> v<版本>`。

其他参数：`--otp=123456`（npm 两步验证）、`--no-push`（不推送）、`--tag=next`（指定 dist-tag）、`--skip-check`（跳过 Chrome 自检）。

如果发布这一步失败了（常见原因是 OTP 过期），版本提交和标签已经留在本地，修好之后不带版本参数再跑一次就行：`npm run release --otp=123456`。

`npm run release --pack-only` 只打包不发布，生成的 tgz 可以在别的项目里 `npm install <路径>` 试用。
