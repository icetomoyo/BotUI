// Types for '@kodax-ai/botui/themes/orb'.

import type {ColorName, EyeStyle, ExpressionName, IdentityPool, Theme} from '../../index.js';
import type {MatrixAvatar, MatrixOptions, MatrixShape, MatrixModel, MatrixTone} from '../matrix/index.js';

export type {Avatar, AvatarOptions, ColorName, EyeStyle, ExpressionName, GestureName, IdentityPool, StateName, StateAlias, StateGroup, Theme} from '../../index.js';
export type {MatrixOptions as OrbOptions, MatrixShape as OrbShape} from '../matrix/index.js';
export {setAttention, resolveState, STATES, STATE_GROUPS, ALIASES, COLORS, BIRTH_COLORS, HUES, EYE_STYLES, GESTURES} from '../../index.js';
export {SHAPES, GROUPS} from '../matrix/index.js';

export interface OrbAvatar extends MatrixAvatar {}
export const OrbAvatar: {new (options?: MatrixOptions): OrbAvatar};

export const theme: Theme;
export function createAvatar(options?: MatrixOptions): OrbAvatar;
export function identityFrom(identity: string, pool?: IdentityPool): {shape: MatrixShape; color: ColorName; eyes: EyeStyle};
export const EXPRESSIONS: Record<ExpressionName, Function>;

// The pure model: the matrix model with light drifting inside and the solids' eyes.
export function createOrb(options: MatrixTone & {identity?: string; shape: MatrixShape; eyes?: EyeStyle; state?: string; progress?: number | null; size?: number; emphasized?: boolean}): MatrixModel;
export const orbShapes: readonly MatrixShape[];
export const orbEyes: readonly EyeStyle[];
export const FACES: Record<ExpressionName, Function>;
export const MOODS: Record<string, {speed: number; spread: number; glow: number; lean?: number}>;
