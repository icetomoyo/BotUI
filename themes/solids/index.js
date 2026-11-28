// BotUI solids theme: shaded 3D solids with eyes.
//
//   import {createAvatar} from './themes/solids/index.js';
//   const bot = createAvatar({identity: 'research-bot', size: 36});
//   sidebar.append(bot.el);
//   bot.setState('thinking');

import {SolidAvatar} from './avatar.js';
import {COLORS, EYE_STYLES} from '../../core/identity.js';
import {STATES} from '../../core/states.js';
import {registerTheme} from '../../core/registry.js';
import {GESTURES} from '../../core/motion.js';
import {SHAPES} from './geometry.js';
import {EXPRESSIONS} from './face.js';

export {SolidAvatar, identityFrom} from './avatar.js';
export {COLORS, BIRTH_COLORS, HUES} from '../../core/identity.js';
export {STATES, STATE_GROUPS, ALIASES, resolveState} from '../../core/states.js';
export {setAttention} from '../../core/core.js';
export {GESTURES} from '../../core/motion.js';
export {SHAPES, GROUPS} from './geometry.js';
export {EYE_STYLES} from '../../core/identity.js';
export {EXPRESSIONS} from './face.js';

/** Create an avatar. See SolidAvatar for the options. Append `.el` to the page. */
export function createAvatar(options) { return new SolidAvatar(options); }

/** This theme, in the form core/registry.js expects. */
export const theme = {
  name: 'solids', zh: '立体家族', create: createAvatar,
  catalog: () => ({shapes: SHAPES, colors: Object.keys(COLORS), eyes: Object.keys(EYE_STYLES), states: Object.keys(STATES), gestures: Object.keys(GESTURES), expressions: Object.keys(EXPRESSIONS)}),
};
// Importing a theme makes it available to createAvatar({theme}) from the package entry.
registerTheme(theme);
