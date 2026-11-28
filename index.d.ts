// Types for '@kodax-ai/botui' and '@kodax-ai/botui/themes/solids'.

export type StateGroup = 'life' | 'mood' | 'signal' | 'product' | 'brand';
export type StateName =
  | 'idle' | 'listening' | 'thinking' | 'streaming' | 'searching' | 'reading' | 'working' | 'coding' | 'running'
  | 'computing' | 'controlling' | 'asking' | 'blocked' | 'finished' | 'error' | 'sleeping' | 'waking'
  | 'happy' | 'excited' | 'laughing' | 'proud' | 'curious' | 'playful' | 'shy' | 'surprised' | 'suspicious' | 'angry'
  | 'confused' | 'sad' | 'drowsy' | 'bored' | 'scared' | 'celebrating' | 'approving' | 'loving'
  | 'orbit' | 'radar' | 'progress' | 'loading' | 'spawning' | 'dictating' | 'sending' | 'receiving' | 'uploading'
  | 'writing' | 'alerting' | 'bouncing' | 'powering-down'
  | 'humming' | 'notifying' | 'dragging' | 'greeting'
  | 'logo' | 'showcase' | 'turntable';
/** Other names accepted for a state. */
export type StateAlias = 'waiting' | 'failed' | 'celebrate' | 'pending' | 'done' | 'love';
export type GestureName =
  | 'nod' | 'shake' | 'tilt' | 'glance' | 'wink' | 'wave' | 'bow' | 'spin' | 'flip' | 'roll' | 'jump' | 'bounce'
  | 'wobble' | 'shiver' | 'startle' | 'stretch' | 'dance';
export type ExpressionName =
  | 'neutral' | 'wide' | 'happy' | 'closed' | 'sleep' | 'squint' | 'sad' | 'focus' | 'angry' | 'calm' | 'sleepy' | 'shy'
  | 'inspecting' | 'confused' | 'wink' | 'skeptic' | 'cross' | 'surprised' | 'dizzy' | 'love' | 'sparkle';
export type ColorName =
  | 'red' | 'orange' | 'amber' | 'lime' | 'green' | 'teal' | 'cyan' | 'sky' | 'blue' | 'violet' | 'magenta' | 'pink'
  | 'brown' | 'gray' | 'black' | 'white';
export type EyeStyle = 'bar' | 'dot' | 'tall';

export interface IdentityPool { shapes?: string[]; colors?: ColorName[]; eyes?: EyeStyle[]; }

export interface AvatarOptions {
  /** Theme name. Only used by createAvatar from '@kodax-ai/botui'. */
  theme?: string;
  /** Bot ID. Picks shape, colour and eyes unless they are given. */
  identity?: string;
  /** Limits what an identity can be born as. */
  pool?: IdentityPool;
  /** Width and height in CSS pixels. Default 36. */
  size?: number;
  shape?: string;
  color?: ColorName;
  /** An OKLCH hue, 0..360, instead of a named colour. */
  hue?: number;
  eyes?: EyeStyle;
  eyeColor?: string;
  state?: StateName | StateAlias;
  /** 0..1, shown by the `progress` state. */
  progress?: number | null;
  /** The background it sits on. Default 'light'; 'auto' follows the system. */
  scheme?: 'light' | 'dark' | 'auto';
  /** How signal states show. Default 'around'. */
  signals?: 'around' | 'morph';
  emphasized?: boolean;
  /** Show the KodaX-AI mark (from 48 px up). Default true. Turning it off is allowed only for Community Use or under a Customer Agreement; see LICENSE. */
  watermark?: boolean;
  interactive?: boolean;
  track?: boolean;
  static?: boolean;
  playing?: boolean;
  maxFrameRate?: number;
  /** False: nothing moves until you call step(). */
  autoplay?: boolean;
  /** Accessible name. Without it the avatar is hidden from assistive technology. */
  label?: string;
}

export interface Avatar {
  /** The host element. Append it to the page. Fires a bubbling `bot-poke` event when clicked. */
  readonly el: HTMLSpanElement;
  readonly state: StateName;
  readonly shape: string;
  readonly color: ColorName | null;
  readonly eyes: EyeStyle;
  update(options: Omit<AvatarOptions, 'theme' | 'interactive' | 'autoplay'>): this;
  setState(name: StateName | StateAlias): this;
  play(name: GestureName): this;
  express(name: ExpressionName | null, ms?: number): this;
  setExpression(name: ExpressionName | null, options?: {duration?: number}): this;
  poke(action?: 'spin' | GestureName, options?: {turns?: number}): this;
  /** Watch a client-space point; null hands control back to the pointer. */
  lookAt(x: number | null, y?: number): this;
  gaze(point: {x: number; y: number} | null): this;
  /** Hold a direction, each axis -1..1; null releases it. */
  look(direction: {x?: number; y?: number} | null): this;
  blink(): this;
  nudge(): this;
  step(dt: number): this;
  restart(): this;
  /** Leave the frame loop, e.g. while detached from the page. */
  suspend(): this;
  resume(): this;
  /** The current frame as standalone SVG markup. */
  toSVG(): string;
  dispose(): void;
}

export interface Theme {
  name: string;
  zh: string;
  create(options?: AvatarOptions): Avatar;
  catalog(): {shapes: {name: string; zh: string; group: string}[]; colors: string[]; eyes: string[]; states: string[]; gestures: string[]; expressions: string[]};
}

export function createAvatar(options?: AvatarOptions): Avatar;
export function registerTheme(theme: Theme): Theme;
/** Make a registered theme the default for createAvatar without `theme`. Returns the default's name. */
export function setDefaultTheme(name: string): string | null;
export function getTheme(name: string): Theme | null;
export function themeNames(): string[];
/** Make every avatar look at a client-space point, or pass null to stop. */
export function setAttention(point: {x: number; y: number} | null): void;
export function resolveState(name: string): StateName | null;
export const STATES: Record<StateName, {zh: string; group: StateGroup}>;
export const STATE_GROUPS: Record<StateGroup, string>;
export const ALIASES: Record<StateAlias, StateName>;

// Also exported by '@kodax-ai/botui/themes/solids'.
export const theme: Theme;
export const SHAPES: {name: string; zh: string; group: 'poly' | 'lathe' | 'badge'}[];
export const GROUPS: Record<'poly' | 'lathe' | 'badge', string>;
export const COLORS: Record<ColorName, {hue: number; chroma?: number; base?: number; span?: number; eye?: string; dark?: object}>;
export const BIRTH_COLORS: ColorName[];
export const HUES: number[];
export const EYE_STYLES: Record<EyeStyle, {h: number; w: number; gap: number}>;
export const EXPRESSIONS: Record<ExpressionName, Function>;
export const GESTURES: Record<GestureName, {zh: string; dur: number}>;
export function identityFrom(identity: string, pool?: IdentityPool): {shape: string; color: ColorName; eyes: EyeStyle};
