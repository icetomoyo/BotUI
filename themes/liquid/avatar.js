import {MatrixAvatar} from '../matrix/avatar.js';
import {createLiquid} from './engine.js';

export {identityFrom} from '../matrix/avatar.js';

/** The liquid avatar: the matrix avatar as a glass of the Bot's colour. Options and methods as MatrixAvatar's. */
export class LiquidAvatar extends MatrixAvatar {
  static className = 'botui-liquid';
  createModel(options) { return createLiquid(options); }
}
