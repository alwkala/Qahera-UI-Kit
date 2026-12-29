import { QaheraElement } from '../qhr-core.js';

export class QhrInspectorPanel extends QaheraElement {
  _render() {
    this.className = 'qhr-inspector-panel';
    this.setAttribute('role', 'complementary');
    if (!this.hasAttribute('aria-label')) this.setAttribute('aria-label', 'Inspector panel');
  }
}
customElements.define('qhr-inspector-panel', QhrInspectorPanel);
