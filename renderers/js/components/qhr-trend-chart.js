import { QaheraElement } from '../qhr-core.js';

export class QhrTrendChart extends QaheraElement {
  static get observedAttributes() { return ['title', 'tone']; }
  _render() {
    const tone = this._prop('tone', 'info');
    this.className = 'qhr-trend-chart';
    this.setAttribute('role', 'figure');
    this.setAttribute('data-tone', tone);
    if (!this.hasAttribute('aria-label')) {
      this.setAttribute('aria-label', this._prop('title', 'Trend chart'));
    }
  }
}
customElements.define('qhr-trend-chart', QhrTrendChart);
