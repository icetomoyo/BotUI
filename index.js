// BotUI: animated Bot avatars. One core, one renderer per theme.
//
//   import {createAvatar} from '@kodax-ai/botui';
//   const bot = createAvatar({identity: 'research-bot', size: 36});
//   sidebar.append(bot.el);
//   bot.setState('thinking');
//
// Themes: solids (the default) and matrix; pick one with createAvatar({theme: 'matrix'}).
// To ship a single theme, import it directly: '@kodax-ai/botui/themes/solids'.

import {registerTheme} from './core/registry.js';
import {theme as solids} from './themes/solids/index.js';
import {theme as matrix} from './themes/matrix/index.js';

// The first one registered is the default.
registerTheme(solids);
registerTheme(matrix);

export {createAvatar, registerTheme, getTheme, themeNames} from './core/registry.js';
export {STATES, STATE_GROUPS, ALIASES, resolveState} from './core/states.js';
export {setAttention} from './core/core.js';
