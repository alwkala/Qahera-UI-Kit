'use strict';

const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const BEHAVIOR_DIR = path.resolve(__dirname, '..', 'behavior');
const EMOJI_RE = /(?:\p{Extended_Pictographic}|\uD83C[\uDF00-\uDFFF]|\uD83D[\uDC00-\uDE4F]|\uD83D[\uDE80-\uDEFF])/u;

describe('Behavior Modules Sanity (15 modules)', () => {
  const files = fs.readdirSync(BEHAVIOR_DIR).filter((f) => f.endsWith('.js')).sort();

  it('has all behavior modules parseable with valid JS syntax', () => {
    assert.ok(files.length >= 15);
    for (const file of files) {
      const src = fs.readFileSync(path.join(BEHAVIOR_DIR, file), 'utf8');
      assert.doesNotThrow(() => new vm.Script(src, { filename: file }), `Syntax error in behavior/${file}`);
    }
  });

  it('contains zero Amiri references or Unicode emoji in non-comment code', () => {
    for (const file of files) {
      const raw = fs.readFileSync(path.join(BEHAVIOR_DIR, file), 'utf8');
      const stripped = raw
        .replace(/\/\*[\s\S]*?\*\//g, '')
        .replace(/(^|[^:\\])\/\/.*$/gm, '$1');
      assert.ok(!/font-family[^;\n]*\bamiri\b/i.test(stripped), `Amiri found in behavior/${file}`);
      assert.ok(!EMOJI_RE.test(stripped), `Emoji found in behavior/${file}`);
    }
  });
});
