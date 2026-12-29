import { QaheraElement } from '../qhr-core.js';

export class QhrAppShell extends QaheraElement {
  static get observedAttributes() { return ['collapsed', 'has-inspector']; }
  _render() {
    const collapsed = this.hasAttribute('collapsed');
    const hasInspector = this.hasAttribute('has-inspector');
    this.className = `qhr-app-shell${hasInspector ? ' qhr-app-shell--with-inspector' : ''}${collapsed ? ' qhr-app-shell--collapsed' : ''}`;
  }
}
customElements.define('qhr-app-shell', QhrAppShell);
