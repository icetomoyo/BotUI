import {MatrixAvatar} from '../matrix/avatar.js';
import {createOrb} from './engine.js';

export {identityFrom} from '../matrix/avatar.js';

/** The aura avatar: the matrix avatar with drifting light inside and the solids' eyes. Options and methods as MatrixAvatar's. */
export class OrbAvatar extends MatrixAvatar {
  static className = 'botui-orb';
  createModel(options) { return createOrb(options); }
}
