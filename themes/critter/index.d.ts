// Types for '@kodax-ai/botui/themes/critter'.

import type {AvatarOptions, ColorName, EyeStyle, ExpressionName, IdentityPool, Theme} from '../../index.js';
import type {MatrixAvatar, MatrixModel, MatrixTone} from '../matrix/index.js';

export type {Avatar, AvatarOptions, ColorName, EyeStyle, ExpressionName, GestureName, IdentityPool, StateName, StateAlias, StateGroup, Theme} from '../../index.js';
export {setAttention, resolveState, STATES, STATE_GROUPS, ALIASES, COLORS, BIRTH_COLORS, HUES, EYE_STYLES, GESTURES} from '../../index.js';

/** Which ears it has. */
export type CritterShape = 'cat' | 'bear' | 'bunny' | 'antenna';
/** `shape` is the critter's ears; `signals` and `eyeColor` are ignored, the face shows signals itself. */
export interface CritterOptions extends Omit<AvatarOptions, 'shape' | 'signals' | 'eyeColor'> { shape?: CritterShape; }
export interface CritterAvatar extends Omit<MatrixAvatar, 'shape'> { readonly shape: CritterShape; }
export const CritterAvatar: {new (options?: CritterOptions): CritterAvatar};

export const theme: Theme;
export function createAvatar(options?: CritterOptions): CritterAvatar;
export function identityFrom(identity: string, pool?: IdentityPool): {shape: CritterShape; color: ColorName; eyes: EyeStyle};
export const SHAPES: {name: CritterShape; zh: string; group: 'critter'}[];
export const GROUPS: Record<'critter', string>;
export const EXPRESSIONS: Record<ExpressionName, Function>;

// The pure model: the matrix model with a pixel body and the 5x5 face drawn as pixels.
export function createCritter(options: MatrixTone & {identity?: string; shape: CritterShape; eyes?: EyeStyle; state?: string; progress?: number | null; size?: number; emphasized?: boolean}): MatrixModel;
export const critterShapes: readonly CritterShape[];
export const critterEyes: readonly EyeStyle[];
export const FACES: Record<ExpressionName, Function>;
export const SCREENS: Record<string, Function>;
