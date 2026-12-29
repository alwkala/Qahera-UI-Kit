'use strict';

const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { parseYaml } = require('../compiler/yaml');

const ROOT = path.resolve(__dirname, '..');
const toKebab = (s) =>
  s
    .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
    .replace(/([A-Z])([A-Z][a-z])/g, '$1-$2')
    .replace(/[_\s]+/g, '-')
    .toLowerCase();

const listBase = (relDir, ext) =>
  fs
    .readdirSync(path.join(ROOT, relDir))
    .filter((f) => f.endsWith(ext))
    .map((f) => path.basename(f, ext));

describe('Architecture Parity Fitness Gate (60/60)', () => {
  const contracts = new Set(listBase('contracts/components', '.yaml').map(toKebab));

  it('maintains 1:1 parity across contracts, recipes, CSS, React, PHP, JS, and ai/components.yaml', () => {
    const recipes = new Set(listBase('recipes', '.yaml').map(toKebab));
    const css = new Set(listBase('renderers/html/native/components', '.css').map(toKebab));
    const react = new Set(
      listBase('renderers/react', '.tsx')
        .filter((f) => f !== 'index')
        .map(toKebab)
    );
    const php = new Set(
      listBase('renderers/php/plates', '.php')
        .filter((f) => !f.startsWith('Qahera') && !f.startsWith('_'))
        .map(toKebab)
    );
    const js = new Set(
      listBase('renderers/js/components', '.js').map((f) => toKebab(f.replace(/^qhr-/, '')))
    );

    const aiYaml = fs.readFileSync(path.join(ROOT, 'ai', 'components.yaml'), 'utf8');
    const aiNames = new Set(
      [...aiYaml.matchAll(/^\s*-\s+name:\s*['"]?([a-zA-Z0-9_-]+)['"]?/gm)].map((m) =>
        toKebab(m[1])
      )
    );

    for (const [label, target] of [
      ['recipes', recipes],
      ['components CSS', css],
      ['React TSX', react],
      ['PHP plates', php],
      ['JS Web Components', js],
      ['ai/components.yaml', aiNames],
    ]) {
      const missing = [...contracts].filter((c) => !target.has(c)).sort();
      assert.deepEqual(missing, [], `Missing contracts in ${label}: ${missing.join(', ')}`);
    }
  });

  it('re-exports every React TSX component from renderers/react/index.ts', () => {
    const idx = fs.readFileSync(path.join(ROOT, 'renderers', 'react', 'index.ts'), 'utf8');
    const tsxFiles = listBase('renderers/react', '.tsx');
    const missing = tsxFiles.filter((name) => !idx.includes(`./${name}`));
    assert.deepEqual(missing, [], `Unexported React TSX files: ${missing.join(', ')}`);
  });

  it('registers every PHP component plate and JS Web Component in their entrypoints', () => {
    const phpExt = fs.readFileSync(
      path.join(ROOT, 'renderers', 'php', 'plates', 'QaheraPlatesExtension.php'),
      'utf8'
    );
    const phpPlates = listBase('renderers/php/plates', '.php').filter(
      (f) => !f.startsWith('Qahera') && !f.startsWith('_')
    );
    const missingPhp = phpPlates.filter((name) => !phpExt.includes(`'${name}'`));
    assert.deepEqual(missingPhp, [], `Unregistered PHP plates: ${missingPhp.join(', ')}`);

    const jsIdx = fs.readFileSync(path.join(ROOT, 'renderers', 'js', 'index.js'), 'utf8');
    const jsComps = listBase('renderers/js/components', '.js');
    const missingJs = jsComps.filter((name) => !jsIdx.includes(name));
    assert.deepEqual(missingJs, [], `Unregistered JS components: ${missingJs.join(', ')}`);
  });

  it('keeps cli/add.js canonical lists synchronized with contracts, patterns, and templates', () => {
    const addSrc = fs.readFileSync(path.join(ROOT, 'cli', 'add.js'), 'utf8');
    const extract = (constName) => {
      const m = addSrc.match(new RegExp(`const ${constName} = \\[([\\s\\S]*?)\\];`));
      assert.ok(m, `Could not parse ${constName} in cli/add.js`);
      return [...m[1].matchAll(/'([^']+)'/g)].map((x) => x[1]);
    };

    const addComponents = new Set(extract('CANONICAL_COMPONENTS'));
    const addPatterns = new Set(extract('CANONICAL_PATTERNS'));
    const addTemplates = new Set(extract('CANONICAL_TEMPLATES'));

    const patterns = new Set(listBase('patterns', '.yaml'));
    const templates = new Set(
      fs
        .readdirSync(path.join(ROOT, 'templates'))
        .filter((d) => fs.statSync(path.join(ROOT, 'templates', d)).isDirectory())
    );

    assert.deepEqual(
      [...contracts].filter((c) => !addComponents.has(c)).sort(),
      [],
      'cli/add.js CANONICAL_COMPONENTS is missing contracts'
    );
    assert.deepEqual(
      [...patterns].filter((p) => !addPatterns.has(p)).sort(),
      [],
      'cli/add.js CANONICAL_PATTERNS is missing patterns'
    );
    assert.deepEqual(
      [...templates].filter((t) => !addTemplates.has(t)).sort(),
      [],
      'cli/add.js CANONICAL_TEMPLATES is missing templates'
    );
  });

  it('verifies all static package.json exports exist and all version sources match', () => {
    const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
    const version = fs.readFileSync(path.join(ROOT, 'VERSION'), 'utf8').trim();
    const composer = JSON.parse(fs.readFileSync(path.join(ROOT, 'composer.json'), 'utf8'));
    const aiQahera = parseYaml(fs.readFileSync(path.join(ROOT, 'ai', 'qahera.yaml'), 'utf8'));
    const registry = JSON.parse(
      fs.readFileSync(path.join(ROOT, 'generated', 'registry.json'), 'utf8')
    );

    assert.equal(pkg.version, version);
    assert.equal(composer.version, version);
    assert.equal(aiQahera.version, version);
    assert.equal(registry.version, version);

    for (const [expKey, expVal] of Object.entries(pkg.exports || {})) {
      const targets = typeof expVal === 'string' ? [expVal] : Object.values(expVal);
      for (const target of targets) {
        if (typeof target !== 'string' || target.includes('*')) continue;
        assert.ok(
          fs.existsSync(path.join(ROOT, target)),
          `Broken package.json export "${expKey}": ${target} not found`
        );
      }
    }
  });
});
