import { QaheraElement } from '../qhr-core.js';

export class QhrPillNav extends QaheraElement {
  _render() {
    this.className = 'qhr-pill-nav';
    this.setAttribute('role', 'navigation');
    if (!this.hasAttribute('aria-label')) this.setAttribute('aria-label', 'View switcher');
  }
}
customElements.define('qhr-pill-nav', QhrPillNav);
