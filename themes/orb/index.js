// BotUI aura theme: a glowing orb with eyes.
//
//   import {createAvatar} from './themes/orb/index.js';
//   const bot = createAvatar({identity: 'research-bot', size: 36});
//   sidebar.append(bot.el);
//   bot.setState('thinking');

import {OrbAvatar} from './avatar.js';
import {COLORS, EYE_STYLES} from '../../core/identity.js';
import {STATES} from '../../core/states.js';
import {registerTheme} from '../../core/registry.js';
import {GESTURES} from '../../core/motion.js';
import {EXPRESSIONS as FACES} from '../solids/face.js';
import {SHAPES} from '../matrix/engine.js';

export {OrbAvatar, identityFrom} from './avatar.js';
export {COLORS, BIRTH_COLORS, HUES, EYE_STYLES} from '../../core/identity.js';
export {STATES, STATE_GROUPS, ALIASES, resolveState} from '../../core/states.js';
export {setAttention} from '../../core/core.js';
export {GESTURES} from '../../core/motion.js';
export {SHAPES, GROUPS, matrixShapes as orbShapes} from '../matrix/engine.js';
export {createOrb, orbEyes, MOODS} from './engine.js';
export {EXPRESSIONS as FACES} from '../solids/face.js';
/** The expressions, by name: the solids' eyes (see FACES). */
export const EXPRESSIONS = FACES;

/** Create an avatar. Options as MatrixAvatar's. Append `.el` to the page. */
export function createAvatar(options) { return new OrbAvatar(options); }

/** This theme, in the form core/registry.js expects. */
export const theme = {
  name: 'orb', zh: '光晕', create: createAvatar,
  catalog: () => ({shapes: SHAPES, colors: Object.keys(COLORS), eyes: Object.keys(EYE_STYLES), states: Object.keys(STATES), gestures: Object.keys(GESTURES), expressions: Object.keys(FACES)}),
};
// Importing a theme makes it available to createAvatar({theme}) from the package entry.
registerTheme(theme);
