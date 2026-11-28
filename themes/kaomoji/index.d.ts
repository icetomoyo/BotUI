// Types for '@kodax-ai/botui/themes/kaomoji'.

import type {ColorName, EyeStyle, ExpressionName, IdentityPool, Theme} from '../../index.js';
import type {MatrixAvatar, MatrixOptions, MatrixShape, MatrixModel, MatrixTone} from '../matrix/index.js';

export type {Avatar, AvatarOptions, ColorName, EyeStyle, ExpressionName, GestureName, IdentityPool, StateName, StateAlias, StateGroup, Theme} from '../../index.js';
export type {MatrixOptions as KaomojiOptions, MatrixShape as KaomojiShape} from '../matrix/index.js';
export {setAttention, resolveState, STATES, STATE_GROUPS, ALIASES, COLORS, BIRTH_COLORS, HUES, EYE_STYLES, GESTURES} from '../../index.js';
export {SHAPES, GROUPS} from '../matrix/index.js';

export interface KaomojiAvatar extends MatrixAvatar {}
export const KaomojiAvatar: {new (options?: MatrixOptions): KaomojiAvatar};

export const theme: Theme;
export function createAvatar(options?: MatrixOptions): KaomojiAvatar;
export function identityFrom(identity: string, pool?: IdentityPool): {shape: MatrixShape; color: ColorName; eyes: EyeStyle};
export const EXPRESSIONS: Record<ExpressionName, Function>;

// The pure model: the matrix model with a face of typed characters.
export function createKaomoji(options: MatrixTone & {identity?: string; shape: MatrixShape; eyes?: EyeStyle; state?: string; progress?: number | null; size?: number; emphasized?: boolean}): MatrixModel;
export const kaomojiShapes: readonly MatrixShape[];
export const kaomojiEyes: readonly EyeStyle[];
export const FACES: Record<ExpressionName, Function>;
export const SCREENS: Record<string, Function>;
