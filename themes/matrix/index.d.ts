// Types for '@kodax-ai/botui/themes/matrix'.

import type {Avatar, AvatarOptions, ColorName, EyeStyle, ExpressionName, IdentityPool, Theme, StateName} from '../../index.js';

export type {Avatar, AvatarOptions, ColorName, EyeStyle, ExpressionName, GestureName, IdentityPool, StateName, StateAlias, StateGroup, Theme} from '../../index.js';
export {setAttention, resolveState, STATES, STATE_GROUPS, ALIASES, COLORS, BIRTH_COLORS, HUES, EYE_STYLES, GESTURES} from '../../index.js';

export type MatrixShape = 'squircle' | 'circle' | 'hex';
/** `shape` is a tile outline; `signals` and `eyeColor` are ignored, the screen shows signals itself. */
export interface MatrixOptions extends Omit<AvatarOptions, 'shape' | 'signals' | 'eyeColor'> { shape?: MatrixShape; }
export interface MatrixAvatar extends Avatar { readonly shape: MatrixShape; }
export const MatrixAvatar: {new (options?: MatrixOptions): MatrixAvatar};

export const theme: Theme;
export function createAvatar(options?: MatrixOptions): MatrixAvatar;
export function identityFrom(identity: string, pool?: IdentityPool): {shape: MatrixShape; color: ColorName; eyes: EyeStyle};
export const SHAPES: {name: MatrixShape; zh: string; group: 'tile'}[];
export const GROUPS: Record<'tile', string>;
export const EXPRESSIONS: Record<ExpressionName, Function>;

// The pure model, for drawing the matrix without the DOM wrapper.
/** A tile's colours: hue 0..360, OKLCH chroma and lightness, optional dot colour and edge. */
export interface MatrixTone { hue: number; chroma?: number; light?: number; dots?: string; edge?: string; }
export interface MatrixFrame { transform: string; nodes: Record<string, string | number>[]; }
export interface MatrixModel {
  readonly state: StateName;
  /** Nodes to build, in order. `parent` nests a node in an earlier entry (defs, clipPath, gradients); an attr named `text` is the text content. */
  readonly layout: {layer: 'back' | 'tile' | 'front'; tag: string; attrs: Record<string, string | number>; parent?: object | null}[];
  step(dt: number, input?: {look?: {x: number; y: number} | null; hover?: boolean; press?: boolean; dragging?: boolean}): MatrixFrame;
  settle(): MatrixFrame;
  render(dt: number | null): MatrixFrame;
  setState(name: string): this;
  play(name: string): this;
  express(name: string | null, ms?: number): this;
  blink(): this;
  nudge(): this;
  poke(action?: string, options?: {turns?: number}): this;
  drag(dx: number, dy: number, dt: number): void;
  release(): void;
}
export function createMatrix(options: MatrixTone & {identity?: string; shape: MatrixShape; eyes?: EyeStyle; state?: string; progress?: number | null; size?: number; emphasized?: boolean}): MatrixModel;
export const matrixShapes: readonly MatrixShape[];
export function matrixShapeForId(identity: string): MatrixShape;
export const matrixEyes: readonly EyeStyle[];
export function paint(tone: MatrixTone, sat?: number): {body: string; edge: string; dark: string; accent: string; bright: string; card: string};
export const FACES: Record<ExpressionName, Function>;
export const SCREENS: Record<string, Function>;
