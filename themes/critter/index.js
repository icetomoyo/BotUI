// BotUI pixel critter theme: a little pixel-art creature with the matrix face.
//
//   import {createAvatar} from './themes/critter/index.js';
//   const bot = createAvatar({identity: 'research-bot', size: 36});
//   sidebar.append(bot.el);
//   bot.setState('thinking');

import {CritterAvatar} from './avatar.js';
import {COLORS, EYE_STYLES} from '../../core/identity.js';
import {STATES} from '../../core/states.js';
import {registerTheme} from '../../core/registry.js';
import {GESTURES} from '../../core/motion.js';
import {FACES} from '../matrix/engine.js';
import {SHAPES} from './engine.js';

export {CritterAvatar, identityFrom} from './avatar.js';
export {COLORS, BIRTH_COLORS, HUES, EYE_STYLES} from '../../core/identity.js';
export {STATES, STATE_GROUPS, ALIASES, resolveState} from '../../core/states.js';
export {setAttention} from '../../core/core.js';
export {GESTURES} from '../../core/motion.js';
export {SHAPES, GROUPS, critterShapes, createCritter} from './engine.js';
export {FACES, SCREENS, matrixEyes as critterEyes} from '../matrix/engine.js';
/** The expressions, by name: the matrix theme's 5x5 faces, drawn as pixels (see FACES). */
export const EXPRESSIONS = FACES;

/** Create an avatar. Options as MatrixAvatar's. Append `.el` to the page. */
export function createAvatar(options) { return new CritterAvatar(options); }

/** This theme, in the form core/registry.js expects. */
export const theme = {
  name: 'critter', zh: '像素生物', create: createAvatar,
  catalog: () => ({shapes: SHAPES, colors: Object.keys(COLORS), eyes: Object.keys(EYE_STYLES), states: Object.keys(STATES), gestures: Object.keys(GESTURES), expressions: Object.keys(FACES)}),
};
// Importing a theme makes it available to createAvatar({theme}) from the package entry.
registerTheme(theme);
