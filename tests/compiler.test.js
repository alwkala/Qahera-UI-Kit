'use strict';

const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { runQaheraCompiler } = require('../compiler/compiler');
const { parseYaml } = require('../compiler/yaml');
const { minifyCss, emitIndividualThemes } = require('../cli/build-css');

describe('Compiler & Build Primitives', () => {
  it('parses YAML key-value and list structures cleanly', () => {
    const parsed = parseYaml('name: qahera\nversion: 1.8.1\nitems:\n  - alpha\n  - beta\n');
    assert.equal(parsed.name, 'qahera');
    assert.equal(parsed.version, '1.8.1');
    assert.deepEqual(parsed.items, ['alpha', 'beta']);
  });

  it('validates all contracts, recipes, patterns, and icons with zero errors', () => {
    const ok = runQaheraCompiler({ writeArtifacts: false });
    assert.equal(ok, true);
  });

  it('minifies CSS while preserving nested calc(), url(data:...), and comment-like strings', () => {
    const input =
      '/* comment */\n.qhr-a {\n' +
      '  inline-size: calc(min(100%, calc(2rem + 10px)) - 4px);\n' +
      '  background: url("data:image/svg+xml;utf8,<svg><text>/* keep */</text></svg>");\n' +
      '  content: "/* not a comment */";\n' +
      '  color: var(--qhr-text-primary);\n}\n';
    const out = minifyCss(input);
    assert.ok(!out.includes('/* comment */'));
    assert.ok(out.includes('calc(min(100%, calc(2rem + 10px)) - 4px)'));
    assert.ok(out.includes('/* not a comment */'));
    assert.ok(out.includes('url("data:image/svg+xml;utf8,<svg><text>/* keep */</text></svg>")'));
    assert.ok(out.includes('.qhr-a{'));
  });

  it('emits all 16 per-theme CSS files including manial and long/short aliases', () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'qhr-themes-'));
    try {
      const themesCss = fs.readFileSync(
        path.resolve(__dirname, '..', 'tokens', 'themes', 'themes.css'),
        'utf8'
      );
      const count = emitIndividualThemes(themesCss, tmp);
      assert.equal(count, 16);
      for (const id of ['manial', 'el-hussein', 'hussein', 'el-marg', 'marg', 'el-zaytoun', 'zeitoun']) {
        assert.ok(fs.existsSync(path.join(tmp, `${id}.css`)), `Missing ${id}.css`);
        assert.ok(fs.existsSync(path.join(tmp, `${id}.min.css`)), `Missing ${id}.min.css`);
      }
    } finally {
      fs.rmSync(tmp, { recursive: true, force: true });
    }
  });
});
