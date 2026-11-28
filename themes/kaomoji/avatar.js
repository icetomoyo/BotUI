import {MatrixAvatar} from '../matrix/avatar.js';
import {createKaomoji} from './engine.js';

export {identityFrom} from '../matrix/avatar.js';

/** The typed face avatar: the matrix avatar with a face of text. Options and methods as MatrixAvatar's. */
export class KaomojiAvatar extends MatrixAvatar {
  static className = 'botui-kaomoji';
  createModel(options) { return createKaomoji(options); }
}
