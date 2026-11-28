import {MatrixAvatar} from '../matrix/avatar.js';
import {createCaret} from './engine.js';

export {identityFrom} from '../matrix/avatar.js';

/** The caret avatar: the matrix avatar with a text cursor for a face. Options and methods as MatrixAvatar's. */
export class CaretAvatar extends MatrixAvatar {
  static className = 'botui-caret';
  createModel(options) { return createCaret(options); }
}
