import { QaheraElement } from '../qhr-core.js';

export class QhrRunStages extends QaheraElement {
  static get observedAttributes() { return ['label', 'current', 'total', 'tone']; }
  _render() {
    const label = this._prop('label', 'Execution stages');
    const current = Number(this._prop('current', '0'));
    const total = Math.max(1, Number(this._prop('total', '1')));
    const tone = this._prop('tone', 'info');
    const pct = Math.round((current / total) * 100);
    this.className = 'qhr-run-stages';
    this.setAttribute('role', 'progressbar');
    this.setAttribute('aria-label', label);
    this.setAttribute('aria-valuenow', String(current));
    this.setAttribute('aria-valuemin', '0');
    this.setAttribute('aria-valuemax', String(total));
    this.setAttribute('aria-valuetext', `${current} of ${total} stages completed (${pct}%)`);
    this.setAttribute('data-tone', tone);
  }
}
customElements.define('qhr-run-stages', QhrRunStages);
