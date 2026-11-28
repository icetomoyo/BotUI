// <bot-avatar>: the same avatars as a custom element, for pages without a build step.
//
//   <script type="module" src="https://cdn.jsdelivr.net/npm/@kodax-ai/botui@0.1/element.js"></script>
//   <bot-avatar identity="research-bot" size="36" state="thinking"></bot-avatar>
//
// Attributes mirror the options of createAvatar. Boolean ones are on when
// present: static, emphasized, paused, inert (no interaction), untracked (do
// not follow the pointer), no-watermark (see LICENSE for when that is allowed).
// The avatar itself is at `element.avatar`.
//
// The `theme` attribute picks a loaded theme. This file loads only the default
// (the solids); load any other theme with its own script first:
//   <script type="module" src="https://cdn.jsdelivr.net/npm/@kodax-ai/botui@0.1/themes/dots/index.js"></script>
//   <bot-avatar theme="dots" identity="research-bot"></bot-avatar>

import {createAvatar} from './index.js';

const TEXT = {identity: 'identity', shape: 'shape', color: 'color', eyes: 'eyes', 'eye-color': 'eyeColor', state: 'state', scheme: 'scheme', signals: 'signals', label: 'label'};
const NUMBER = {size: 'size', hue: 'hue', progress: 'progress', 'max-frame-rate': 'maxFrameRate'};
const REBUILD = ['theme', 'inert'];

export class BotAvatarElement extends HTMLElement {
  static observedAttributes = [...Object.keys(TEXT), ...Object.keys(NUMBER), ...REBUILD, 'static', 'emphasized', 'paused', 'untracked', 'no-watermark'];

  options() {
    const options = {static: this.hasAttribute('static'), emphasized: this.hasAttribute('emphasized'), playing: !this.hasAttribute('paused'), track: !this.hasAttribute('untracked'), watermark: !this.hasAttribute('no-watermark')};
    for (const name in TEXT) if (this.hasAttribute(name)) options[TEXT[name]] = this.getAttribute(name);
    for (const name in NUMBER) if (this.hasAttribute(name) && !Number.isNaN(Number(this.getAttribute(name)))) options[NUMBER[name]] = Number(this.getAttribute(name));
    return options;
  }
  build() {
    this.avatar?.dispose();
    this.avatar = createAvatar({...this.options(), theme: this.getAttribute('theme') || undefined, interactive: !this.hasAttribute('inert')});
    this.append(this.avatar.el);
  }
  connectedCallback() { if (this.avatar) this.avatar.resume(); else this.build(); }
  disconnectedCallback() { this.avatar?.suspend(); }
  attributeChangedCallback(name, before, after) {
    if (!this.avatar || before === after) return;
    if (REBUILD.includes(name)) this.build(); else this.avatar.update(this.options());
  }
}

if (typeof customElements !== 'undefined' && !customElements.get('bot-avatar')) customElements.define('bot-avatar', BotAvatarElement);
