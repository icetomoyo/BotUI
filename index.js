// BotUI: animated Bot avatars. One core, one renderer per theme.
//
//   import {createAvatar} from '@kodax-ai/botui';
//   const bot = createAvatar({identity: 'research-bot', size: 36});
//   sidebar.append(bot.el);
//   bot.setState('thinking');
//
// To ship a single theme, import it directly: '@kodax-ai/botui/themes/solids'.

import {registerTheme} from './core/registry.js';
import {theme as solids} from './themes/solids/index.js';

registerTheme(solids);

export {createAvatar, registerTheme, getTheme, themeNames} from './core/registry.js';
export {STATES, STATE_GROUPS, ALIASES, resolveState} from './core/states.js';
export {setAttention} from './core/core.js';
