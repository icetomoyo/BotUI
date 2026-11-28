// Types for '@kodax-ai/botui/themes/caret'.

import type {ColorName, EyeStyle, ExpressionName, IdentityPool, Theme} from '../../index.js';
import type {MatrixAvatar, MatrixOptions, MatrixShape, MatrixModel, MatrixTone} from '../matrix/index.js';

export type {Avatar, AvatarOptions, ColorName, EyeStyle, ExpressionName, GestureName, IdentityPool, StateName, StateAlias, StateGroup, Theme} from '../../index.js';
export type {MatrixOptions as CaretOptions, MatrixShape as CaretShape} from '../matrix/index.js';
export {setAttention, resolveState, STATES, STATE_GROUPS, ALIASES, COLORS, BIRTH_COLORS, HUES, EYE_STYLES, GESTURES} from '../../index.js';
export {SHAPES, GROUPS} from '../matrix/index.js';

export interface CaretAvatar extends MatrixAvatar {}
export const CaretAvatar: {new (options?: MatrixOptions): CaretAvatar};

export const theme: Theme;
export function createAvatar(options?: MatrixOptions): CaretAvatar;
export function identityFrom(identity: string, pool?: IdentityPool): {shape: MatrixShape; color: ColorName; eyes: EyeStyle};
export const EXPRESSIONS: Record<ExpressionName, Function>;

// The pure model: the matrix model with a text cursor for a face.
export function createCaret(options: MatrixTone & {identity?: string; shape: MatrixShape; eyes?: EyeStyle; state?: string; progress?: number | null; size?: number; emphasized?: boolean}): MatrixModel;
export const caretShapes: readonly MatrixShape[];
export const caretEyes: readonly EyeStyle[];
export const FACES: Record<ExpressionName, Function>;
export const SCREENS: Record<string, Function>;
