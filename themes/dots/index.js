// BotUI live dots theme: five dots on springs that stretch, split and merge into each face.
//
//   import {createAvatar} from './themes/dots/index.js';
//   const bot = createAvatar({identity: 'research-bot', size: 36});
//   sidebar.append(bot.el);
//   bot.setState('thinking');

import {DotsAvatar} from './avatar.js';
import {COLORS, EYE_STYLES} from '../../core/identity.js';
import {STATES} from '../../core/states.js';
import {registerTheme} from '../../core/registry.js';
import {GESTURES} from '../../core/motion.js';
import {FACES} from './engine.js';
import {SHAPES} from '../matrix/engine.js';

export {DotsAvatar, identityFrom} from './avatar.js';
export {COLORS, BIRTH_COLORS, HUES, EYE_STYLES} from '../../core/identity.js';
export {STATES, STATE_GROUPS, ALIASES, resolveState} from '../../core/states.js';
export {setAttention} from '../../core/core.js';
export {GESTURES} from '../../core/motion.js';
export {SHAPES, GROUPS, matrixShapes as dotsShapes} from '../matrix/engine.js';
export {createDots, dotsEyes, FACES, SCREENS} from './engine.js';
/** The expressions, by name; here each one is a pose of the five dots (see FACES). */
export const EXPRESSIONS = FACES;

/** Create an avatar. Options as MatrixAvatar's. Append `.el` to the page. */
export function createAvatar(options) { return new DotsAvatar(options); }

/** This theme, in the form core/registry.js expects. */
export const theme = {
  name: 'dots', zh: '活点', create: createAvatar,
  catalog: () => ({shapes: SHAPES, colors: Object.keys(COLORS), eyes: Object.keys(EYE_STYLES), states: Object.keys(STATES), gestures: Object.keys(GESTURES), expressions: Object.keys(FACES)}),
};
// Importing a theme makes it available to createAvatar({theme}) from the package entry.
registerTheme(theme);
