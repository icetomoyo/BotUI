// Types for '@kodax-ai/botui/themes/liquid'.

import type {ColorName, EyeStyle, ExpressionName, IdentityPool, Theme} from '../../index.js';
import type {MatrixAvatar, MatrixOptions, MatrixShape, MatrixModel, MatrixTone} from '../matrix/index.js';

export type {Avatar, AvatarOptions, ColorName, EyeStyle, ExpressionName, GestureName, IdentityPool, StateName, StateAlias, StateGroup, Theme} from '../../index.js';
export type {MatrixOptions as LiquidOptions, MatrixShape as LiquidShape} from '../matrix/index.js';
export {setAttention, resolveState, STATES, STATE_GROUPS, ALIASES, COLORS, BIRTH_COLORS, HUES, EYE_STYLES, GESTURES} from '../../index.js';
export {SHAPES, GROUPS} from '../matrix/index.js';

export interface LiquidAvatar extends MatrixAvatar {}
export const LiquidAvatar: {new (options?: MatrixOptions): LiquidAvatar};

export const theme: Theme;
export function createAvatar(options?: MatrixOptions): LiquidAvatar;
export function identityFrom(identity: string, pool?: IdentityPool): {shape: MatrixShape; color: ColorName; eyes: EyeStyle};
export const EXPRESSIONS: Record<ExpressionName, Function>;

// The pure model: the matrix model with the tile as a glass, the surface of the liquid for a face.
export function createLiquid(options: MatrixTone & {identity?: string; shape: MatrixShape; eyes?: EyeStyle; state?: string; progress?: number | null; size?: number; emphasized?: boolean}): MatrixModel;
export const liquidShapes: readonly MatrixShape[];
export const liquidEyes: readonly EyeStyle[];
export const FACES: Record<ExpressionName, Function>;
export const MOODS: Record<string, {level: number | null; bubbles: number; speed: number; [key: string]: unknown}>;
