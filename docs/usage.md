# BotUI 接入说明

给在自己的产品里使用 `@kodax-ai/botui` 的项目看。这份文件随 npm 包发布，在 `node_modules/@kodax-ai/botui/docs/usage.md`。每个主题的完整选项和细节见各自目录的 README（同样在包里：`themes/<主题名>/README.md`）。

BotUI 源码公开，但不是开源软件，使用前请先看最后一节“许可和水印”。

## 1. 安装

```bash
npm install @kodax-ai/botui
```

零依赖，原生 ES 模块，不需要构建步骤；任何支持 ES 模块的打包工具（Vite、webpack、Rollup、esbuild）都能直接用。TypeScript 类型随包提供。

不用 npm 时可以从 CDN 引用，见第 5 节。

## 2. 最小例子

```js
import {createAvatar} from '@kodax-ai/botui';

const bot = createAvatar({identity: 'research-bot', size: 36});
document.querySelector('#sidebar').append(bot.el);

bot.setState('thinking');   // 开始干活
bot.setState('finished');   // 干完了
```

- `identity` 是 Bot 的 ID。外形、颜色、眼型都由它稳定决定：同一个 ID 在任何页面、任何时候都是同一个样子，不同的 Bot 自然区分开。不想让它自动决定时，用 `shape`、`color`、`eyes` 指定。
- `bot.el` 是一个元素，放进页面就开始动；所有头像共用一个帧循环，页面里放几十个也没问题。
- 不再需要时调用 `bot.dispose()`。

## 3. 选主题

一共 9 个主题，选项、方法、状态、动作、眼神都一样，换主题不用改其他代码。

| 主题 | `theme` | 样子 |
|---|---|---|
| 立体家族 | `solids` | 带眼睛的立体（默认，36 种外形） |
| 点阵 | `matrix` | 彩色方块上的 5×5 点阵屏 |
| 活点 | `dots` | 五颗带弹簧的点，拉长、分裂、合并成表情 |
| 字符脸 | `kaomoji` | 打出来的字符脸 `o_o` `^_^` |
| 光标 | `caret` | 一个文本光标，弯成各种字形 |
| 光晕 | `orb` | 流动的柔光，加立体家族的眼睛 |
| 液面 | `liquid` | 玻璃杯里的液体，液面就是脸 |
| 像素生物 | `critter` | 像素画小生物，猫耳 / 熊耳 / 兔耳 / 天线 |
| 手绘 | `doodle` | 抖动的墨线手绘，带嘴 |

颜色和眼型在所有主题里由同一套算法决定，所以同一个 Bot 换主题后还是同一种颜色、同一种眼睛。

**只用一个主题**：直接从主题入口引入，最省体积。

```js
import {createAvatar} from '@kodax-ai/botui/themes/kaomoji';
const bot = createAvatar({identity: 'research-bot'});
```

**一个产品里用几个主题，或让用户切换**：总入口只带默认的立体家族，其他主题引入一次即注册，之后用 `theme` 选择。

```js
import {createAvatar} from '@kodax-ai/botui';
import '@kodax-ai/botui/themes/kaomoji';
import '@kodax-ai/botui/themes/critter';

createAvatar({theme: 'kaomoji', identity: 'a'});
createAvatar({theme: 'critter', identity: 'b'});
```

`theme` 写了一个没引入的主题时，会在控制台警告并退回默认主题，不会报错。想改默认主题：`setDefaultTheme('kaomoji')`（该主题必须已引入）。`themeNames()` 列出已注册的主题。

## 4. 在框架里用

头像是普通的 DOM 元素，框架只需要在挂载时放进去、卸载时 `dispose()`。

### React

```jsx
import {useEffect, useRef} from 'react';
import {createAvatar} from '@kodax-ai/botui';

export function BotAvatar({identity, state = 'idle', size = 36}) {
  const host = useRef(null), bot = useRef(null);
  useEffect(() => {
    bot.current = createAvatar({identity, size, state});
    host.current.append(bot.current.el);
    return () => bot.current.dispose();
  }, [identity, size]);
  useEffect(() => { bot.current?.setState(state); }, [state]);
  return <span ref={host} style={{display: 'inline-block', width: size, height: size}} />;
}
```

### Vue 3

```vue
<script setup>
import {onMounted, onBeforeUnmount, ref, watch} from 'vue';
import {createAvatar} from '@kodax-ai/botui';

const props = defineProps({identity: String, state: {type: String, default: 'idle'}, size: {type: Number, default: 36}});
const host = ref(null);
let bot;
onMounted(() => { bot = createAvatar({identity: props.identity, size: props.size, state: props.state}); host.value.append(bot.el); });
onBeforeUnmount(() => bot?.dispose());
watch(() => props.state, state => bot?.setState(state));
watch(() => [props.identity, props.size], ([identity, size]) => bot?.update({identity, size}));
</script>

<template><span ref="host" :style="{display: 'inline-block', width: size + 'px', height: size + 'px'}" /></template>
```

### 自定义元素（任何框架或纯 HTML）

```js
import '@kodax-ai/botui/element.js';
```

```html
<bot-avatar identity="research-bot" size="36" state="thinking"></bot-avatar>
```

属性和选项一一对应（`eye-color`、`max-frame-rate` 这类用短横线写法）。布尔属性存在即打开：`static`、`emphasized`、`paused`、`inert`（不响应交互）、`untracked`（不跟随指针）。改属性立即生效，头像对象在 `element.avatar` 上。

服务端渲染：模块可以在 Node 里导入（导入时不碰 DOM），但 `createAvatar` 需要浏览器 DOM，请只在客户端创建（React 的 `useEffect`、Vue 的 `onMounted` 里已经是这样）。

## 5. 不用构建：CDN

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@kodax-ai/botui@0.1/element.js"></script>
<bot-avatar identity="research-bot" size="36" state="thinking"></bot-avatar>
```

用默认以外的主题时，**先**加载主题脚本，再加载 `element.js`：

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@kodax-ai/botui@0.1/themes/kaomoji/index.js"></script>
<script type="module" src="https://cdn.jsdelivr.net/npm/@kodax-ai/botui@0.1/element.js"></script>
<bot-avatar theme="kaomoji" identity="research-bot"></bot-avatar>
```

## 6. 把产品状态映射到头像

最常用的是 `setState`。状态是持续的，直到换下一个。55 个状态分五组，完整列表在 `STATES`（每项带中文名 `zh` 和分组 `group`）：

| 组 | 例子 | 什么时候用 |
|---|---|---|
| 工作流程 | `idle` `listening` `thinking` `streaming` `searching` `reading` `working` `coding` `running` `computing` `controlling` `asking` `blocked` `finished` `error` `sleeping` `waking` | 对应 Agent 的运行阶段 |
| 情绪反应 | `happy` `excited` `proud` `curious` `confused` `sad` `scared` `celebrating` `approving` `loving` 等 18 个 | 对用户操作的反应 |
| 信号 | `progress` `loading` `spawning` `dictating` `sending` `receiving` `uploading` `writing` `alerting` `powering-down` 等 13 个 | 表示一个具体的过程 |
| 产品场景 | `humming` `notifying` `dragging` `greeting` | 后台待命、有新消息、被拖动、欢迎 |
| 展示 | `logo` `showcase` `turntable` | 官网、关于页 |

一个聊天 / Agent 产品的典型映射：

```js
const MAP = {
  queued: 'thinking', planning: 'thinking', toolCall: 'working', browsing: 'searching',
  editingCode: 'coding', answering: 'streaming', needsInput: 'asking', waitingApproval: 'asking',
  rateLimited: 'blocked', done: 'finished', failed: 'error', idleLong: 'sleeping',
};
bot.setState(MAP[event.type] ?? 'idle');
```

另外接受几个常见别名：`waiting` → `asking`、`pending` → `thinking`、`done` → `finished`、`failed` → `error`、`celebrate` → `celebrating`、`love` → `loving`。不认识的名字会被忽略，不会报错。

其他常用方法（`STATES`、`ALIASES`、`setAttention` 从总入口导入；`GESTURES`、`EXPRESSIONS`、`COLORS` 这些表从主题入口导入，如 `@kodax-ai/botui/themes/solids`）：

| 方法 | 作用 |
|---|---|
| `bot.update({progress: 0.4})` 配合 `setState('progress')` | 显示具体进度（0–1）；不给进度时循环播放 |
| `bot.play('nod')` | 一次性动作（点头、摇头、挥手、跳等 17 个，见 `GESTURES`），叠加在当前状态上 |
| `bot.express('happy', 1500)` | 临时换一个眼神（21 个，见 `EXPRESSIONS`），毫秒后恢复 |
| `bot.nudge()` | 轻轻点一下头，适合用户每次按键时调用 |
| `bot.lookAt(x, y)` / `bot.look({x, y})` | 看向页面上的一点 / 一个方向；传 `null` 交还给指针 |
| `setAttention({x, y})` | 让页面上所有头像一起看向一点（比如输入框） |
| `bot.update({...})` | 改任意选项：`size`、`color`、`state`、`emphasized`、`identity`…… |
| `bot.toSVG()` | 当前帧导出成独立 SVG 字符串，用于 favicon、通知图标、导出 |

常用选项：`size`（像素）、`scheme: 'light' | 'dark' | 'auto'`（所在背景，`auto` 跟随系统）、`emphasized`（标记当前正在说话的 Bot）、`label`（无障碍名称，不给时头像是装饰性的）、`static`（只显示静止姿态；系统开启“减少动态效果”时自动如此）、`interactive`、`track`。

## 7. 包体积

总入口只带默认主题，其他主题按需引入，没引入的主题不会进你的包。下面是各入口实际加载的全部源码（未压缩 / gzip，2026-11-28 的版本）：

| 引入 | 未压缩 | gzip |
|---|---|---|
| `@kodax-ai/botui`（总入口，含立体家族） | 85 kB | 28 kB |
| `@kodax-ai/botui/themes/matrix` | 69 kB | 23 kB |
| 其他任一单独主题（dots、kaomoji、caret、orb、liquid、critter、doodle） | 76–83 kB | 25–27 kB |
| 总入口 + 任一其他主题 | 约 137–145 kB | 约 44–47 kB |
| 全部 9 个主题 + `element.js` | 211 kB | 63 kB |

主题之间共享 `core/` 和点阵引擎，所以多引入一个主题只增加它自己的那一小部分。源码没有压缩，经过打包工具的压缩后还会更小。npm 包本身约 86 kB（解压后约 290 kB），包含全部主题。

## 8. 许可和水印

BotUI 采用 [KodaX-AI BotUI License 1.0](../LICENSE)，源码公开但不是开源软件。要点如下，以 LICENSE 原文为准：

- 任何使用都要保留 `LICENSE`、`NOTICE` 和代码、SVG 里的版权信息，并在产品的“关于”、文档或致谢处写明：`Bot avatars by BotUI © icetomoyo / KodaX-AI`。
- 个人、学习、非商业使用：免费，可以用 `watermark: false`（或属性 `no-watermark`）关掉水印。
- 商业或组织内使用（公司、学校、机构内部使用也算）：免费，但必须保持水印开启、清晰可见、不被遮挡或改动。头像在 48 px 及以上时右下角显示 `KodaX-AI`，更小时不显示，但导出的 SVG 里始终带版权信息。
- 商用去水印需要与 KodaX-AI 另签书面授权，联系方式见 LICENSE。
