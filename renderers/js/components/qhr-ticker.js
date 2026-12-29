/**
 * Qahera UI Kit — <qhr-ticker> Web Component
 * Continuous marquee ticker strip for announcements or metrics.
 */
import { QaheraElement } from '../qhr-core.js';

export class QhrTicker extends QaheraElement {
  static get observedAttributes() { return []; }

  _render() {
    this.className = 'qhr-ticker';
    this.setAttribute('role', 'region');
    this.setAttribute('aria-live', 'off');
    if (!this.hasAttribute('aria-label')) {
      this.setAttribute('aria-label', 'Continuous announcement ticker');
    }
  }
}

customElements.define('qhr-ticker', QhrTicker);
