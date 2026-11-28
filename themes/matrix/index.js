// BotUI matrix theme: a 5x5 dot screen on a coloured tile.
//
//   import {createAvatar} from './themes/matrix/index.js';
//   const bot = createAvatar({identity: 'research-bot', size: 36});
//   sidebar.append(bot.el);
//   bot.setState('thinking');

import {MatrixAvatar} from './avatar.js';
import {COLORS, EYE_STYLES} from '../../core/identity.js';
import {STATES} from '../../core/states.js';
import {registerTheme} from '../../core/registry.js';
import {GESTURES} from '../../core/motion.js';
import {FACES, SHAPES} from './engine.js';

export {MatrixAvatar, identityFrom} from './avatar.js';
export {COLORS, BIRTH_COLORS, HUES, EYE_STYLES} from '../../core/identity.js';
export {STATES, STATE_GROUPS, ALIASES, resolveState} from '../../core/states.js';
export {setAttention} from '../../core/core.js';
export {GESTURES} from '../../core/motion.js';
export {createMatrix, matrixShapes, matrixShapeForId, matrixEyes, paint, FACES, SCREENS, SHAPES, GROUPS} from './engine.js';

/** The expressions, by name; on this screen each one is a dot pattern (see FACES). */
export const EXPRESSIONS = FACES;

/** Create an avatar. See MatrixAvatar for the options. Append `.el` to the page. */
export function createAvatar(options) { return new MatrixAvatar(options); }

/** This theme, in the form core/registry.js expects. */
export const theme = {
  name: 'matrix', zh: '点阵', create: createAvatar,
  catalog: () => ({shapes: SHAPES, colors: Object.keys(COLORS), eyes: Object.keys(EYE_STYLES), states: Object.keys(STATES), gestures: Object.keys(GESTURES), expressions: Object.keys(FACES)}),
};
// Importing a theme makes it available to createAvatar({theme}) from the package entry.
registerTheme(theme);
