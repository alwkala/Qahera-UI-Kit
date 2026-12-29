import { QaheraElement } from '../qhr-core.js';

export class QhrStatCard extends QaheraElement {
  static get observedAttributes() { return ['layout', 'surface', 'tone']; }
  _render() {
    const layout = this._prop('layout', 'default');
    const surface = this._prop('surface', 'default');
    const tone = this._prop('tone', 'neutral');
    this.className = `qhr-stat-card${layout !== 'default' ? ` qhr-stat-card--${layout}` : ''}${surface === 'dark' ? ' qhr-stat-card--dark' : ''}`;
    this.setAttribute('role', 'region');
    this.setAttribute('data-tone', tone);
    if (!this.hasAttribute('aria-label')) this.setAttribute('aria-label', 'Key metric');
  }
}
customElements.define('qhr-stat-card', QhrStatCard);
