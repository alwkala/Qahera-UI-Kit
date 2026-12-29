import { QaheraElement } from '../qhr-core.js';

export class QhrSidebarNav extends QaheraElement {
  _render() {
    this.className = 'qhr-sidebar-nav';
    this.setAttribute('role', 'navigation');
    if (!this.hasAttribute('aria-label')) this.setAttribute('aria-label', 'Workspace navigation');
  }
}
customElements.define('qhr-sidebar-nav', QhrSidebarNav);
