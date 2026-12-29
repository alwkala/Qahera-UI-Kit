import { QaheraElement } from '../qhr-core.js';

export class QhrGauge extends QaheraElement {
  static get observedAttributes() { return ['label', 'value', 'min', 'max', 'unit', 'tone']; }
  _render() {
    const label = this._prop('label', 'Metric');
    const value = Number(this._prop('value', '0'));
    const min = Number(this._prop('min', '0'));
    const max = Number(this._prop('max', '100'));
    const unit = this._prop('unit', '%');
    const tone = this._prop('tone', 'info');
    const clamped = Math.max(min, Math.min(max, value));
    const pct = max > min ? ((clamped - min) / (max - min)) * 100 : 0;
    const valuetext = `${clamped}${unit} (${min}-${max})`;

    this.className = `qhr-gauge qhr-gauge--${tone}`;
    this.setAttribute('role', 'meter');
    this.setAttribute('aria-label', label);
    this.setAttribute('aria-valuenow', String(clamped));
    this.setAttribute('aria-valuemin', String(min));
    this.setAttribute('aria-valuemax', String(max));
    this.setAttribute('aria-valuetext', valuetext);
    this.innerHTML = `<div class="qhr-gauge__header"><span class="qhr-gauge__label">${label}</span><span class="qhr-gauge__value">${clamped}${unit}</span></div><div class="qhr-gauge__track" aria-hidden="true"><div class="qhr-gauge__fill" style="inline-size:${pct.toFixed(1)}%"></div></div><span class="sr-only">${label}: ${valuetext}</span>`;
  }
}
customElements.define('qhr-gauge', QhrGauge);
