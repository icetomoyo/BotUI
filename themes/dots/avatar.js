// The live dots theme: five dots on springs, on the matrix theme's coloured tile.
//
// Everything but the face is the matrix theme's: options, methods, interaction,
// watermark, identity. A Bot has the same tile outline, colour and eye style here
// as in the matrix, and the same colour and eye style as in the solids.

import {MatrixAvatar} from '../matrix/avatar.js';
import {createDots} from './engine.js';

export {identityFrom} from '../matrix/avatar.js';

export class DotsAvatar extends MatrixAvatar {
  static className = 'botui-dots';
  createModel(options) { return createDots(options); }
}
