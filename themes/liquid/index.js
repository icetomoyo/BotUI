// BotUI liquid theme: a glass of the Bot's colour, its surface for a face.
//
//   import {createAvatar} from './themes/liquid/index.js';
//   const bot = createAvatar({identity: 'research-bot', size: 36});
//   sidebar.append(bot.el);
//   bot.setState('thinking');

import {LiquidAvatar} from './avatar.js';
import {COLORS, EYE_STYLES} from '../../core/identity.js';
import {STATES} from '../../core/states.js';
import {registerTheme} from '../../core/registry.js';
import {GESTURES} from '../../core/motion.js';
import {FACES} from './engine.js';
import {SHAPES} from '../matrix/engine.js';

export {LiquidAvatar, identityFrom} from './avatar.js';
export {COLORS, BIRTH_COLORS, HUES, EYE_STYLES} from '../../core/identity.js';
export {STATES, STATE_GROUPS, ALIASES, resolveState} from '../../core/states.js';
export {setAttention} from '../../core/core.js';
export {GESTURES} from '../../core/motion.js';
export {SHAPES, GROUPS, matrixShapes as liquidShapes} from '../matrix/engine.js';
export {createLiquid, liquidEyes, FACES, MOODS} from './engine.js';
/** The expressions, by name; here each one is a way the surface sits (see FACES). */
export const EXPRESSIONS = FACES;

/** Create an avatar. Options as MatrixAvatar's. Append `.el` to the page. */
export function createAvatar(options) { return new LiquidAvatar(options); }

/** This theme, in the form core/registry.js expects. */
export const theme = {
  name: 'liquid', zh: '液面', create: createAvatar,
  catalog: () => ({shapes: SHAPES, colors: Object.keys(COLORS), eyes: Object.keys(EYE_STYLES), states: Object.keys(STATES), gestures: Object.keys(GESTURES), expressions: Object.keys(FACES)}),
};
// Importing a theme makes it available to createAvatar({theme}) from the package entry.
registerTheme(theme);
