'use strict';

const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { execFileSync } = require('node:child_process');

const BIN = path.resolve(__dirname, '..', 'bin', 'qahera.js');

describe('CLI Scaffolding & Sync (isolated tmpdir)', () => {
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

  it('scaffolds React (button, stat-card) and PHP (hero) components via qahera add', () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'qhr-add-'));
    try {
      const reactDest = path.join(tmp, 'react-out');
      execFileSync(
        process.execPath,
        [BIN, 'add', 'button', 'stat-card', '--target=react', `--dest=${reactDest}`, '--overwrite'],
        { encoding: 'utf8' }
      );
      const reactFiles = fs.readdirSync(reactDest);
      assert.ok(reactFiles.some((f) => f === 'Button.tsx'), `Missing Button.tsx in ${reactFiles}`);
      assert.ok(reactFiles.some((f) => f === 'StatCard.tsx'), `Missing StatCard.tsx in ${reactFiles}`);

      const phpDest = path.join(tmp, 'php-out');
      execFileSync(
        process.execPath,
        [BIN, 'add', 'hero', '--target=php', `--dest=${phpDest}`, '--overwrite'],
        { encoding: 'utf8' }
      );
      const phpFiles = fs.readdirSync(phpDest);
      assert.ok(phpFiles.some((f) => f === 'hero.php'), `Missing hero.php in ${phpFiles}`);
    } finally {
      fs.rmSync(tmp, { recursive: true, force: true });
    }
  });

  it('passes audit:template on canonical gold-dashboard template', () => {
    const out = execFileSync(
      process.execPath,
      [BIN, 'audit:template', 'templates/gold-dashboard'],
      { encoding: 'utf8' }
    );
    assert.ok(out.length > 0);
  });

  it('syncs compiled assets safely into an isolated --dest directory', () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'qhr-sync-'));
    try {
      execFileSync(process.execPath, [BIN, 'sync:downstream', `--dest=${tmp}`], {
        encoding: 'utf8',
      });
      for (const rel of [
        'dist/qahera-core.min.css',
        'dist/qahera-studio.min.css',
        'dist/themes/manial.min.css',
        'dist/registry.json',
      ]) {
        assert.ok(fs.existsSync(path.join(tmp, rel)), `Expected synced file ${rel}`);
      }
    } finally {
      fs.rmSync(tmp, { recursive: true, force: true });
    }
  });
});
