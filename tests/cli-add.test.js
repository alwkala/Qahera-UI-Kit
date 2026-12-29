'use strict';

const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { execFileSync } = require('node:child_process');

const BIN = path.resolve(__dirname, '..', 'bin', 'qahera.js');

describe('CLI Scaffolding (isolated tmpdir)', () => {
  it('runs qahera list without error', () => {
    const out = execFileSync(process.execPath, [BIN, 'list'], { encoding: 'utf8' });
    assert.ok(out.length > 0);
  });

  it('prints exact package version matching VERSION file', () => {
    const expected = fs.readFileSync(path.resolve(__dirname, '..', 'VERSION'), 'utf8').trim();
    const out = execFileSync(process.execPath, [BIN, 'version'], { encoding: 'utf8' });
    assert.ok(out.includes(expected), `Expected version ${expected} in "${out.trim()}"`);
  });

  it('scaffolds cdn boilerplate cleanly into a temp file', () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'qhr-cli-'));
    try {
      const out = execFileSync(process.execPath, [BIN, 'cdn', 'manial'], { cwd: tmp, encoding: 'utf8' });
      assert.ok(out.includes('<!DOCTYPE html>') || out.includes('qahera'));
    } finally {
      fs.rmSync(tmp, { recursive: true, force: true });
    }
  });
});
