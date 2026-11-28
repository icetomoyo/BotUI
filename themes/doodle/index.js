// BotUI doodle theme: the Bot drawn by hand, in ink and marker.
//
//   import {createAvatar} from './themes/doodle/index.js';
//   const bot = createAvatar({identity: 'research-bot', size: 36});
//   sidebar.append(bot.el);
//   bot.setState('thinking');

import {DoodleAvatar} from './avatar.js';
import {COLORS, EYE_STYLES} from '../../core/identity.js';
import {STATES} from '../../core/states.js';
import {registerTheme} from '../../core/registry.js';
import {GESTURES} from '../../core/motion.js';
import {EXPRESSIONS as FACES} from '../solids/face.js';
import {SHAPES} from '../matrix/engine.js';

export {DoodleAvatar, identityFrom} from './avatar.js';
export {COLORS, BIRTH_COLORS, HUES, EYE_STYLES} from '../../core/identity.js';
export {STATES, STATE_GROUPS, ALIASES, resolveState} from '../../core/states.js';
export {setAttention} from '../../core/core.js';
export {GESTURES} from '../../core/motion.js';
export {SHAPES, GROUPS, matrixShapes as doodleShapes} from '../matrix/engine.js';
export {createDoodle, doodleEyes, MOUTHS} from './engine.js';
export {EXPRESSIONS as FACES} from '../solids/face.js';
/** The expressions, by name: the solids' eyes, drawn by hand, with a mouth each (see FACES and MOUTHS). */
export const EXPRESSIONS = FACES;

/** Create an avatar. Options as MatrixAvatar's. Append `.el` to the page. */
export function createAvatar(options) { return new DoodleAvatar(options); }

/** This theme, in the form core/registry.js expects. */
export const theme = {
  name: 'doodle', zh: '手绘', create: createAvatar,
  catalog: () => ({shapes: SHAPES, colors: Object.keys(COLORS), eyes: Object.keys(EYE_STYLES), states: Object.keys(STATES), gestures: Object.keys(GESTURES), expressions: Object.keys(FACES)}),
};
// Importing a theme makes it available to createAvatar({theme}) from the package entry.
registerTheme(theme);
