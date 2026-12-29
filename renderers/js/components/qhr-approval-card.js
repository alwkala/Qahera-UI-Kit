import { QaheraElement } from '../qhr-core.js';

export class QhrApprovalCard extends QaheraElement {
  static get observedAttributes() { return ['tone']; }
  _render() {
    const tone = this._prop('tone', 'warning');
    this.className = 'qhr-approval-card';
    this.setAttribute('role', 'article');
    this.setAttribute('data-tone', tone);
    if (!this.hasAttribute('aria-label')) this.setAttribute('aria-label', 'Approval request');
  }
}
customElements.define('qhr-approval-card', QhrApprovalCard);
