/**
 * Qahera UI Kit — <qhr-watermark> Web Component
 * Architectural background vector insignia.
 *
 * @attr {string} position - center|top-start|bottom-end (default: "center")
 * @attr {boolean} spin    - Enable slow ambient rotation
 */
import { QaheraElement } from '../qhr-core.js';

export class QhrWatermark extends QaheraElement {
  static get observedAttributes() { return ['position', 'spin']; }

  _render() {
    const position = this._prop('position', 'center');
    const spin = this.hasAttribute('spin');
    this.className = `qhr-watermark qhr-watermark--${position}${spin ? ' qhr-watermark--spin' : ''}`;
    this.setAttribute('role', 'presentation');
    this.setAttribute('aria-hidden', 'true');
  }
}

customElements.define('qhr-watermark', QhrWatermark);
