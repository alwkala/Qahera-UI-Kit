'use strict';

const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');

describe('Vanilla JS Core & Icon Registry Sync', () => {
  it('aborts previous AbortController on attributeChangedCallback to prevent listener leaks', async () => {
    const prevHTMLElement = globalThis.HTMLElement;
    class FakeHTMLElement {
      constructor() {
        this._attrs = new Map();
      }
      getAttribute(k) { return this._attrs.get(k) ?? null; }
      hasAttribute(k) { return this._attrs.has(k); }
      setAttribute(k, v) { this._attrs.set(k, String(v)); }
      dispatchEvent() { return true; }
    }
    globalThis.HTMLElement = FakeHTMLElement;

    try {
      const mod = await import('../renderers/js/qhr-core.js');
      let bindCount = 0;
      const seenSignals = [];
      class TestEl extends mod.QaheraElement {
        _bind() {
          bindCount++;
          seenSignals.push(this._signal);
        }
      }

      const el = new TestEl();
      el.connectedCallback();
      assert.equal(bindCount, 1);
      assert.equal(seenSignals[0].aborted, false);

      el.attributeChangedCallback('tone', 'info', 'success');
      assert.equal(bindCount, 2);
      assert.equal(seenSignals[0].aborted, true, 'Previous AbortSignal must be aborted on attribute change');
      assert.equal(seenSignals[1].aborted, false, 'New AbortSignal must be active');

      el.disconnectedCallback();
      assert.equal(seenSignals[1].aborted, true, 'Final AbortSignal must be aborted on disconnect');
    } finally {
      globalThis.HTMLElement = prevHTMLElement;
    }
  });

  it('keeps QHR_ICON_PATHS count synchronized with icons/registry.yaml', async () => {
    const prevHTMLElement = globalThis.HTMLElement;
    globalThis.HTMLElement = class {};
    try {
      const mod = await import('../renderers/js/qhr-core.js');
      const registryYaml = fs.readFileSync(path.join(ROOT, 'icons', 'registry.yaml'), 'utf8');
      const svgPathCount = (registryYaml.match(/^\s+svg_path:/gm) || []).length;
      const jsIconCount = Object.keys(mod.QHR_ICON_PATHS).length;
      assert.equal(jsIconCount, svgPathCount, `QHR_ICON_PATHS (${jsIconCount}) !== icons/registry.yaml (${svgPathCount})`);
    } finally {
      globalThis.HTMLElement = prevHTMLElement;
    }
  });
});
