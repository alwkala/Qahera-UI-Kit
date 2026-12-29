'use strict';

const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const { runQaheraCompiler } = require('../compiler/compiler');
const { parseYaml } = require('../compiler/yaml');
const { minifyCss } = require('../cli/build-css');

describe('Compiler & Build Primitives', () => {
  it('parses YAML key-value and list structures cleanly', () => {
    const parsed = parseYaml('name: qahera\nversion: 1.8.0\nitems:\n  - alpha\n  - beta\n');
    assert.equal(parsed.name, 'qahera');
    assert.equal(parsed.version, '1.8.0');
    assert.deepEqual(parsed.items, ['alpha', 'beta']);
  });

  it('validates all contracts, recipes, patterns, and icons with zero errors', () => {
    const ok = runQaheraCompiler({ writeArtifacts: false });
    assert.equal(ok, true);
  });

  it('minifies CSS while preserving calc() and url() expressions', () => {
    const input = '/* comment */\n.qhr-a {\n  inline-size: calc(100% - 16px);\n  background: url(data:image/svg+xml;utf8,<svg/>);\n  color: var(--qhr-text-primary);\n}\n';
    const out = minifyCss(input);
    assert.ok(!out.includes('/* comment */'));
    assert.ok(out.includes('calc(100% - 16px)'));
    assert.ok(out.includes('url(data:image/svg+xml;utf8,<svg/>)'));
    assert.ok(out.includes('.qhr-a{'));
  });
});
