// Types for '@kodax-ai/botui/themes/doodle'.

import type {ColorName, EyeStyle, ExpressionName, IdentityPool, Theme} from '../../index.js';
import type {MatrixAvatar, MatrixOptions, MatrixShape, MatrixModel, MatrixTone} from '../matrix/index.js';

export type {Avatar, AvatarOptions, ColorName, EyeStyle, ExpressionName, GestureName, IdentityPool, StateName, StateAlias, StateGroup, Theme} from '../../index.js';
export type {MatrixOptions as DoodleOptions, MatrixShape as DoodleShape} from '../matrix/index.js';
export {setAttention, resolveState, STATES, STATE_GROUPS, ALIASES, COLORS, BIRTH_COLORS, HUES, EYE_STYLES, GESTURES} from '../../index.js';
export {SHAPES, GROUPS} from '../matrix/index.js';

export interface DoodleAvatar extends MatrixAvatar {}
export const DoodleAvatar: {new (options?: MatrixOptions): DoodleAvatar};

export const theme: Theme;
export function createAvatar(options?: MatrixOptions): DoodleAvatar;
export function identityFrom(identity: string, pool?: IdentityPool): {shape: MatrixShape; color: ColorName; eyes: EyeStyle};
export const EXPRESSIONS: Record<ExpressionName, Function>;

// The pure model: the matrix model with a hand-drawn body, eyes and mouth in boiling ink lines.
export function createDoodle(options: MatrixTone & {identity?: string; shape: MatrixShape; eyes?: EyeStyle; state?: string; progress?: number | null; size?: number; emphasized?: boolean}): MatrixModel;
export const doodleShapes: readonly MatrixShape[];
export const doodleEyes: readonly EyeStyle[];
export const FACES: Record<ExpressionName, Function>;
export const MOUTHS: Record<ExpressionName, () => [number, number][][]>;
