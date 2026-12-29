import { QaheraElement } from '../qhr-core.js';

export class QhrCommandPalette extends QaheraElement {
  static get observedAttributes() { return ['open']; }

  connectedCallback() {
    super.connectedCallback();
    this._lastTrigger = null;
    this._onKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (this.hasAttribute('open')) {
          this.close();
        } else {
          this.open();
        }
      } else if (e.key === 'Escape' && this.hasAttribute('open')) {
        e.preventDefault();
        this.close();
      }
    };
    window.addEventListener('keydown', this._onKey);
  }

  disconnectedCallback() {
    window.removeEventListener('keydown', this._onKey);
  }

  open() {
    this._lastTrigger = document.activeElement;
    this.setAttribute('open', '');
    this.hidden = false;
    const input = this.querySelector('input');
    if (input) input.focus();
  }

  close() {
    this.removeAttribute('open');
    this.hidden = true;
    if (this._lastTrigger && typeof this._lastTrigger.focus === 'function') {
      this._lastTrigger.focus();
    }
  }

  _render() {
    this.className = 'qhr-command-palette';
    this.setAttribute('role', 'dialog');
    this.setAttribute('aria-modal', 'true');
    if (!this.hasAttribute('aria-label')) this.setAttribute('aria-label', 'Command palette');
    this.hidden = !this.hasAttribute('open');
  }
}
customElements.define('qhr-command-palette', QhrCommandPalette);
