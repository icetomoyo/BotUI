import {MatrixAvatar} from '../matrix/avatar.js';
import {createDoodle} from './engine.js';

export {identityFrom} from '../matrix/avatar.js';

/** The doodle avatar: the matrix avatar drawn by hand, in boiling ink lines. Options and methods as MatrixAvatar's. */
export class DoodleAvatar extends MatrixAvatar {
  static className = 'botui-doodle';
  createModel(options) { return createDoodle(options); }
}
