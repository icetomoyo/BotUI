// BotUI: animated Bot avatars. One core, one renderer per theme.
//
//   import {createAvatar} from '@kodax-ai/botui';
//   const bot = createAvatar({identity: 'research-bot', size: 36});
//   sidebar.append(bot.el);
//   bot.setState('thinking');
//
// This entry brings only the default theme, the solids. Every other theme is
// loaded by importing it, which also registers it here by name:
//
//   import '@kodax-ai/botui/themes/dots';
//   createAvatar({theme: 'dots', identity: 'research-bot'});
//
// So a page only carries the themes it imports, however many there are.

import {setDefaultTheme} from './core/registry.js';
import './themes/solids/index.js';

setDefaultTheme('solids');

export {createAvatar, registerTheme, setDefaultTheme, getTheme, themeNames} from './core/registry.js';
export {STATES, STATE_GROUPS, ALIASES, resolveState} from './core/states.js';
export {setAttention} from './core/core.js';
