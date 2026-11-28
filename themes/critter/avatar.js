import {MatrixAvatar, identityFrom as tileIdentity} from '../matrix/avatar.js';
import {createCritter, critterShapes} from './engine.js';

/** The look a Bot ID maps to: one of the critters, and the same colour and eye style as in every theme. */
export const identityFrom = (identity, pool) => tileIdentity(identity, pool, critterShapes);

/** The pixel critter avatar: the matrix avatar with a pixel creature for a body. Options and methods as MatrixAvatar's; `shape` is one of critterShapes. */
export class CritterAvatar extends MatrixAvatar {
  static className = 'botui-critter';
  static shapes = critterShapes;
  createModel(options) { return createCritter(options); }
}
