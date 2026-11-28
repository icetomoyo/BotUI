// Themes register here so a product can pick one by name.
//
// A theme is {name, zh, create(options), catalog()}. `create` returns an avatar
// with at least: el, update, setState, play, poke, express, look, gaze, blink,
// step, restart, suspend, resume, toSVG, dispose.
//
// Each theme registers itself when its module is imported, so a page only loads
// the themes it imports. The package entry imports the solids and makes them the
// default; without a default, the first registered theme is used.

const themes = new Map();
let fallback = null;

export function registerTheme(theme) { themes.set(theme.name, theme); return theme; }
/** Make a registered theme the one used when createAvatar is given no `theme`. */
export function setDefaultTheme(name) { if (themes.has(name)) fallback = name; return fallback; }
export const getTheme = name => themes.get(name) || null;
export const themeNames = () => [...themes.keys()];

/** Create an avatar. `theme` picks the theme by name; without it the default theme is used. */
export function createAvatar({theme, ...options} = {}) {
  if (theme && !themes.has(theme) && typeof console !== 'undefined') console.warn(`BotUI: theme "${theme}" is not loaded; import '@kodax-ai/botui/themes/${theme}' first. Using the default.`);
  const chosen = themes.get(theme) || themes.get(fallback) || themes.values().next().value;
  if (!chosen) throw new Error('BotUI: no theme is registered');
  return chosen.create(options);
}
