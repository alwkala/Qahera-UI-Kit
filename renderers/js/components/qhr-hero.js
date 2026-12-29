/**
 * Qahera UI Kit — <qhr-hero> Web Component
 * Flagship architectural hero banner pairing bold typography with artwork.
 *
 * @attr {string} variant - default|centered|cinematic (default: "default")
 * @attr {string} title   - Hero heading text
 * @attr {string} lead    - Supporting lead copy
 */
import { QaheraElement } from '../qhr-core.js';

export class QhrHero extends QaheraElement {
  static get observedAttributes() { return ['variant', 'title', 'lead']; }

  connectedCallback() {
    this._slotContent = this.innerHTML;
    super.connectedCallback();
  }

  _render() {
    const variant = this._prop('variant', 'default');
    const title   = this._prop('title', '');
    const lead    = this._prop('lead', '');

    this.className = `qhr-hero${variant !== 'default' ? ` qhr-hero--${variant}` : ''}`;
    this.setAttribute('role', 'region');
    if (!this.hasAttribute('aria-label')) {
      this.setAttribute('aria-label', 'Hero section');
    }

    const titleHtml = title ? `<h1 class="qhr-hero-title">${title}</h1>` : '';
    const leadHtml = lead ? `<p class="qhr-hero-lead">${lead}</p>` : '';

    if (variant === 'cinematic') {
      this.innerHTML = `<div class="qhr-hero-scrim" aria-hidden="true"></div><div class="qhr-hero-grid"><div class="qhr-hero-focal-void" aria-hidden="true"></div><div class="qhr-hero-dossier">${titleHtml}${leadHtml}${this._slotContent || ''}</div></div>`;
      return;
    }

    this.innerHTML = `<div class="qhr-hero-container"><div class="qhr-hero-content">${titleHtml}${leadHtml}${this._slotContent || ''}</div></div>`;
  }
}

customElements.define('qhr-hero', QhrHero);
