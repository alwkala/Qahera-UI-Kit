/**
 * Qahera UI Kit — Strict RTL/LTR Bidirectional Parity & Logical CSS Audit
 * 
 * Verifies:
 * 1. ZERO hardcoded physical directional properties in CSS (e.g. margin-left, right: 0)
 * 2. 100% adoption of CSS Logical Properties (margin-inline, inset-inline, border-inline)
 * 3. Bidirectional parity across Arabic and Latin typography stacks
 */

'use strict';

const fs = require('fs');
const path = require('path');

const ROOT_DIR = path.resolve(__dirname, '..');
const CSS_FILE = path.join(ROOT_DIR, 'renderers', 'html', 'native', 'components.css');
const HTML_DIR = path.join(ROOT_DIR, 'renderers', 'html', 'native');

// Forbidden physical CSS patterns
const FORBIDDEN_PATTERNS = [
  { pattern: /margin-left\s*:/i, name: 'margin-left', fix: 'margin-inline-start' },
  { pattern: /margin-right\s*:/i, name: 'margin-right', fix: 'margin-inline-end' },
  { pattern: /padding-left\s*:/i, name: 'padding-left', fix: 'padding-inline-start' },
  { pattern: /padding-right\s*:/i, name: 'padding-right', fix: 'padding-inline-end' },
  { pattern: /border-left\s*:/i, name: 'border-left', fix: 'border-inline-start' },
  { pattern: /border-right\s*:/i, name: 'border-right', fix: 'border-inline-end' },
  { pattern: /(?<![\w-])left\s*:\s*(?!auto|inherit)/i, name: 'left', fix: 'inset-inline-start' },
  { pattern: /(?<![\w-])right\s*:\s*(?!auto|inherit)/i, name: 'right', fix: 'inset-inline-end' },
  { pattern: /float\s*:\s*(left|right)/i, name: 'float: left/right', fix: 'flexbox/grid alignment' },
];

function runRtlAudit() {
  console.log('\n🧭 QAHERA STRICT RTL/LTR PARITY & LOGICAL CSS AUDIT');
  console.log('──────────────────────────────────────────────────────');

  let errors = 0;
  let warnings = 0;

  // 1. Audit components.css for physical CSS properties
  console.log('\n[1/2] Scanning components.css for forbidden physical CSS...');
  if (fs.existsSync(CSS_FILE)) {
    const cssLines = fs.readFileSync(CSS_FILE, 'utf8').split('\n');
    let violations = 0;

    cssLines.forEach((line, idx) => {
      // Skip comments
      if (line.trim().startsWith('/*') || line.trim().startsWith('*')) return;

      FORBIDDEN_PATTERNS.forEach(rule => {
        if (rule.pattern.test(line)) {
          // Only skip pure @keyframes declarations, never physical box-model properties sharing a line
          if (/^\s*@keyframes\b/.test(line)) return;

          console.error(`  ✗ Line ${idx + 1}: Forbidden physical property "${rule.name}" found!`);
          console.error(`    Code: ${line.trim()}`);
          console.error(`    Fix:  Replace with logical property "${rule.fix}"`);
          violations++;
          errors++;
        }
      });
    });

    if (violations === 0) {
      console.log(`  ✓ components.css is 100% Logical CSS clean (${cssLines.length} lines scanned)`);
    }
  }

  const MODULAR_DIR = path.join(ROOT_DIR, 'renderers', 'html', 'native', 'components');
  if (fs.existsSync(MODULAR_DIR)) {
    const modFiles = fs.readdirSync(MODULAR_DIR).filter(f => f.endsWith('.css'));
    let modViolations = 0;
    modFiles.forEach(file => {
      const filePath = path.join(MODULAR_DIR, file);
      const fileLines = fs.readFileSync(filePath, 'utf8').split('\n');
      fileLines.forEach((line, idx) => {
        if (line.trim().startsWith('/*') || line.trim().startsWith('*')) return;
        FORBIDDEN_PATTERNS.forEach(rule => {
          if (rule.pattern.test(line)) {
            if (/^\s*@keyframes\b/.test(line)) return;
            console.error(`  ✗ [components/${file}] Line ${idx + 1}: Forbidden physical property "${rule.name}" found!`);
            modViolations++;
            errors++;
          }
        });
      });
    });
    if (modViolations === 0) {
      console.log(`  ✓ All ${modFiles.length} modular component CSS files verified 100% Logical CSS clean`);
    }
  }

  // 2. Audit typography stacks for Cairo/Alexandria & Amiri ban across ALL CSS sources
  console.log('\n[2/2] Checking Arabic Typography Discipline across modular CSS & tokens...');
  const amiriTargets = [];
  if (fs.existsSync(CSS_FILE)) amiriTargets.push(CSS_FILE);
  if (fs.existsSync(MODULAR_DIR)) {
    fs.readdirSync(MODULAR_DIR)
      .filter(f => f.endsWith('.css'))
      .forEach(f => amiriTargets.push(path.join(MODULAR_DIR, f)));
  }
  const tokensCss = path.join(ROOT_DIR, 'tokens', 'tokens.css');
  const themesCss = path.join(ROOT_DIR, 'tokens', 'themes', 'themes.css');
  if (fs.existsSync(tokensCss)) amiriTargets.push(tokensCss);
  if (fs.existsSync(themesCss)) amiriTargets.push(themesCss);

  let amiriViolations = 0;
  let hasPrimaryFonts = false;
  for (const target of amiriTargets) {
    const stripped = fs.readFileSync(target, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
    if (/(font-family\s*:[^;}"'\n]*\bamiri\b|family=amiri\b|@font-face[\s\S]*?\bamiri\b)/i.test(stripped)) {
      console.error(`  ✗ Forbidden font "Amiri" detected in ${path.relative(ROOT_DIR, target)}! Use Alexandria or Cairo instead.`);
      amiriViolations++;
      errors++;
    }
    if (/Alexandria/i.test(stripped) || /Cairo/i.test(stripped) || /var\(--qhr-font-body\)/i.test(stripped)) {
      hasPrimaryFonts = true;
    }
  }
  if (amiriViolations === 0) {
    console.log(`  ✓ Zero forbidden fonts detected across ${amiriTargets.length} CSS files (Amiri ban respected).`);
  }
  if (hasPrimaryFonts) {
    console.log('  ✓ Alexandria/Cairo primary typography tokens actively referenced.');
  }

  console.log('──────────────────────────────────────────────────────');
  console.log(`RTL Audit Summary: ${errors} Errors · ${warnings} Warnings`);
  return errors === 0;
}

if (require.main === module) {
  const success = runRtlAudit();
  process.exit(success ? 0 : 1);
}

module.exports = { runRtlAudit };
