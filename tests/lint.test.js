'use strict';

const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { lintFiles, stripCommentsPreserveLines } = require('../cli/lint');

function withTempFile(name, content, fn) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'qhr-lint-'));
  const file = path.join(dir, name);
  fs.writeFileSync(file, content, 'utf8');
  try {
    return fn(file);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

describe('Qahera Linter Accuracy', () => {
  it('strips HTML/CSS/JS comments while preserving line count', () => {
    const src = '<!-- 🚀 -->\nline2\n/* margin-left: 1px */\nline4';
    const out = stripCommentsPreserveLines(src);
    assert.equal(out.split('\n').length, src.split('\n').length);
    assert.ok(!out.includes('🚀'));
    assert.ok(!out.includes('margin-left'));
  });

  it('ignores Arabic prose mentioning the Amiri ban but flags real font-family Amiri', () => {
    const proseOk = withTempFile('prose.html', '<p class="qhr-text">مع حظر خط Amiri تماماً</p>', (f) =>
      lintFiles(f, { rules: ['FONT-001'] })
    );
    assert.equal(proseOk, true);

    const realFail = withTempFile('bad.html', '<div style="font-family: Amiri, serif;">نص</div>', (f) =>
      lintFiles(f, { rules: ['FONT-001'] })
    );
    assert.equal(realFail, false);
  });

  it('flags physical CSS inside style attributes but ignores plain text examples', () => {
    const quizOk = withTempFile('quiz.html', '<span>margin-right: 16px</span>', (f) =>
      lintFiles(f, { rules: ['RTL-001'] })
    );
    assert.equal(quizOk, true);

    const styleFail = withTempFile('bad.html', '<div style="margin-left: 12px;">x</div>', (f) =>
      lintFiles(f, { rules: ['RTL-001'] })
    );
    assert.equal(styleFail, false);
  });

  it('flags real Unicode emoji under VISUAL-001', () => {
    const fail = withTempFile('emoji.html', '<button class="qhr-btn">🚀 حفظ</button>', (f) =>
      lintFiles(f, { rules: ['VISUAL-001'] })
    );
    assert.equal(fail, false);
  });

  it('flags hardcoded hex colors under TOKEN-001 without breaking tokenized lines', () => {
    const logs = [];
    const origLog = console.log;
    console.log = (...args) => logs.push(args.join(' '));
    try {
      withTempFile('hex.css', '.qhr-x { color: #123456; background: var(--qhr-surface-card, #ffffff); }', (f) =>
        lintFiles(f, { rules: ['TOKEN-001'] })
      );
    } finally {
      console.log = origLog;
    }
    const joined = logs.join('\n');
    assert.ok(joined.includes('QAHERA-TOKEN-001'), 'Expected TOKEN-001 warning for bare #123456');
  });

  it('passes 100% cleanly on canonical renderers for VISUAL/RTL/FONT', () => {
    const ok = lintFiles('renderers', { scope: 'renderers', rules: ['VISUAL-001', 'RTL-001', 'FONT-001'] });
    assert.equal(ok, true);
  });
});
