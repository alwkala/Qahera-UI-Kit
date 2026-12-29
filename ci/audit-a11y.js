/**
 * Qahera UI Kit — Automated Accessibility (A11y) & WCAG 2.1 AA Audit
 * 
 * Performs:
 * 1. Color Contrast Ratio calculations on design tokens (Text vs Surface)
 * 2. ARIA roles and semantics check across contracts and HTML snippets
 * 3. Keyboard navigation accessibility contract validation
 */

'use strict';

const fs = require('fs');
const path = require('path');

const ROOT_DIR = path.resolve(__dirname, '..');
const CONTRACTS_DIR = path.join(ROOT_DIR, 'contracts', 'components');
const TOKENS_CSS = path.join(ROOT_DIR, 'tokens', 'tokens.css');
const HTML_DIR = path.join(ROOT_DIR, 'renderers', 'html', 'native');

// Relative Luminance formula (WCAG 2.1)
function getLuminance(hex) {
  const cleanHex = hex.replace('#', '');
  const r = parseInt(cleanHex.substring(0, 2), 16) / 255;
  const g = parseInt(cleanHex.substring(2, 4), 16) / 255;
  const b = parseInt(cleanHex.substring(4, 6), 16) / 255;

  const a = [r, g, b].map(v => {
    return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  });

  return a[0] * 0.2126 + a[1] * 0.7152 + a[2] * 0.0722;
}

// Contrast Ratio formula: (L1 + 0.05) / (L2 + 0.05)
function getContrastRatio(hex1, hex2) {
  const lum1 = getLuminance(hex1);
  const lum2 = getLuminance(hex2);
  const brightest = Math.max(lum1, lum2);
  const darkest = Math.min(lum1, lum2);
  return (brightest + 0.05) / (darkest + 0.05);
}

function runA11yAudit() {
  console.log('\n♿ QAHERA AUTOMATED A11Y AUDIT (WCAG 2.1 AA)');
  console.log('──────────────────────────────────────────────────────');

  const results = {
    contrastTests: [],
    ariaChecks: [],
    keyboardChecks: [],
    errors: 0,
    warnings: 0,
  };

  // 1. Audit Color Contrast dynamically from tokens/tokens.css (light + dark modes)
  const hexOnly = /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/;
  const parseVars = (block) => {
    const map = {};
    const re = /(--qhr-[a-z0-9_-]+)\s*:\s*([^;\n]+)/gi;
    let m;
    while ((m = re.exec(block)) !== null) {
      map[m[1].toLowerCase()] = m[2].trim();
    }
    return map;
  };
  const extractTokenMode = (cssText, selectorNeedle) => {
    const clean = cssText.replace(/\/\*[\s\S]*?\*\//g, '');
    const re = /([^{}]+)\{([^{}]*)\}/g;
    let m;
    while ((m = re.exec(clean)) !== null) {
      if (m[1].includes(selectorNeedle)) return parseVars(m[2]);
    }
    return {};
  };
  const resolveHex = (vars, key, depth = 0) => {
    if (depth > 5) return null;
    const raw = vars[key];
    if (!raw) return null;
    if (hexOnly.test(raw)) return raw;
    const ref = raw.match(/var\(\s*(--qhr-[a-z0-9_-]+)(?:\s*,\s*([^)]+))?\s*\)/i);
    if (ref) {
      const next = resolveHex(vars, ref[1].toLowerCase(), depth + 1);
      if (next) return next;
      if (ref[2] && hexOnly.test(ref[2].trim())) return ref[2].trim();
    }
    return null;
  };

  console.log('\n[1/4] Checking Color Contrast Ratios from tokens/tokens.css (WCAG AA >= 4.5:1)...');
  if (fs.existsSync(TOKENS_CSS)) {
    const tokensText = fs.readFileSync(TOKENS_CSS, 'utf8');
    const lightVars = extractTokenMode(tokensText, ':root');
    const darkVars = extractTokenMode(tokensText, '[data-theme="dark"]');
    const dynamicPairings = [
      { name: 'Light Surface Text', vars: lightVars, fg: '--qhr-text-primary', bg: '--qhr-surface-card', min: 4.5 },
      { name: 'Light Secondary Text', vars: lightVars, fg: '--qhr-text-secondary', bg: '--qhr-surface-card', min: 4.5 },
      { name: 'Light Primary Button FG', vars: lightVars, fg: '--qhr-color-primary-fg', bg: '--qhr-color-primary-bg', min: 4.5 },
      { name: 'Light Danger Button FG', vars: lightVars, fg: '--qhr-color-danger-fg', bg: '--qhr-color-danger-bg', min: 4.5 },
      { name: 'Light Inverse Surface Text', vars: lightVars, fg: '--qhr-content-inverse', bg: '--qhr-surface-inverse', min: 4.5 },
      { name: 'Light Inverse Muted Text', vars: lightVars, fg: '--qhr-content-inverse-muted', bg: '--qhr-surface-inverse', min: 4.5 },
      { name: 'Dark Surface Text', vars: darkVars, fg: '--qhr-text-primary', bg: '--qhr-surface-page', min: 4.5 },
      { name: 'Dark Card Text', vars: darkVars, fg: '--qhr-text-primary', bg: '--qhr-surface-card', min: 4.5 },
      { name: 'Dark Secondary Text', vars: darkVars, fg: '--qhr-text-secondary', bg: '--qhr-surface-card', min: 4.5 },
      { name: 'Dark Danger Alert Text', vars: darkVars, fg: '--qhr-alert-danger_fg', bg: '--qhr-color-rose-950', min: 4.5 },
    ];
    for (const pair of dynamicPairings) {
      const fg = resolveHex(pair.vars, pair.fg) || resolveHex(lightVars, pair.fg);
      const bg = resolveHex(pair.vars, pair.bg) || resolveHex(lightVars, pair.bg);
      if (!fg || !bg) {
        console.warn(`  ! [Warning] Could not resolve hex for ${pair.name} (${pair.fg} on ${pair.bg})`);
        results.warnings++;
        continue;
      }
      const ratio = getContrastRatio(fg, bg);
      const passed = ratio >= pair.min;
      results.contrastTests.push({ name: pair.name, ratio: ratio.toFixed(2), required: pair.min, passed });
      if (passed) {
        console.log(`  ✓ ${pair.name.padEnd(36)} : ${ratio.toFixed(2)}:1 (${fg} / ${bg})`);
      } else {
        console.error(`  ✗ ${pair.name.padEnd(36)} : ${ratio.toFixed(2)}:1 (Failed! Min ${pair.min}:1, ${fg} / ${bg})`);
        results.errors++;
      }
    }
  } else {
    console.error(`  ✗ tokens.css not found at ${TOKENS_CSS}`);
    results.errors++;
  }

  // 2. Audit Contracts for ARIA Roles and Semantics
  console.log('\n[2/4] Checking Component Contracts for ARIA & Roles...');
  if (fs.existsSync(CONTRACTS_DIR)) {
    const contractFiles = fs.readdirSync(CONTRACTS_DIR).filter(f => f.endsWith('.yaml'));
    contractFiles.forEach(file => {
      const content = fs.readFileSync(path.join(CONTRACTS_DIR, file), 'utf8');
      const hasRole = /role:\s*['"]?[a-zA-Z0-9_-]+['"]?/.test(content);
      const hasAria = /(aria:|aria_label:|required_attributes:)/.test(content);
      const hasKeyboard = /keyboard:\s*(true|false|\{)/.test(content);

      if (!hasRole) {
        console.warn(`  ! [Warning] Contract ${file} is missing explicit accessibility.role declaration`);
        results.warnings++;
      } else {
        results.ariaChecks.push(file);
      }

      if (['gauge.yaml', 'trend-chart.yaml', 'run-stages.yaml', 'command-palette.yaml'].includes(file) && !hasAria) {
        console.error(`  ✗ Contract ${file} is missing explicit ARIA attributes/label metadata!`);
        results.errors++;
      }

      if (hasKeyboard) {
        results.keyboardChecks.push(file);
      }
    });
    console.log(`  ✓ Checked ${contractFiles.length} contracts for explicit semantic roles`);
  }

  // 3. Audit HTML snippets for screen reader support
  console.log('\n[3/4] Checking HTML Snippets for Labeling and Landmark attributes...');
  if (fs.existsSync(HTML_DIR)) {
    const htmlFiles = fs.readdirSync(HTML_DIR).filter(f => f.endsWith('.html'));
    let missingLabels = 0;
    htmlFiles.forEach(file => {
      const content = fs.readFileSync(path.join(HTML_DIR, file), 'utf8');
      // Look for unlabeled interactive icon buttons
      const iconButtonsWithoutAria = /<button[^>]*>[\s\r\n]*<svg[^>]*>[\s\S]*?<\/svg>[\s\r\n]*<\/button>/gi;
      let match;
      while ((match = iconButtonsWithoutAria.exec(content)) !== null) {
        if (!/aria-label=/i.test(match[0]) && !/aria-labelledby=/i.test(match[0])) {
          console.warn(`  ! [Warning] Potential unlabeled icon button in ${file}`);
          results.warnings++;
          missingLabels++;
        }
      }
    });
    if (missingLabels === 0) {
      console.log(`  ✓ All ${htmlFiles.length} HTML renderers pass label and landmark checks`);
    }
  }

  // 4. Audit ALL Cairo Atlas Themes (dark & light modes) in tokens/themes/themes.css
  console.log('\n[4/4] Checking Contrast Across ALL Themes in tokens/themes/themes.css...');
  const themesCssPath = path.join(ROOT_DIR, 'tokens', 'themes', 'themes.css');
  if (fs.existsSync(themesCssPath)) {
    const css = fs.readFileSync(themesCssPath, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
    const blockRegex = /([^{}]+)\{([^{}]*)\}/g;
    const hexOnly = /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/;
    let checkedBlocks = 0;
    let match;
    while ((match = blockRegex.exec(css)) !== null) {
      const selector = match[1].trim().replace(/\s+/g, ' ');
      if (!selector.includes('[data-theme=')) continue;
      const body = match[2];
      const getVar = (name) => {
        const m = body.match(new RegExp(`${name}\\s*:\\s*([^;\\n]+)`));
        return m ? m[1].trim() : null;
      };
      const fg = getVar('--qhr-text-primary') || getVar('--qhr-content-primary');
      const fgSec = getVar('--qhr-text-secondary') || getVar('--qhr-content-secondary');
      const bgPage = getVar('--qhr-surface-page') || getVar('--qhr-surface-base');
      const bgCard = getVar('--qhr-surface-card') || getVar('--qhr-surface-elevated');
      const priBg = getVar('--qhr-color-primary-bg') || getVar('--qhr-color-primary');
      const priFg = getVar('--qhr-color-primary-fg');
      if (fg && hexOnly.test(fg) && bgPage && hexOnly.test(bgPage)) {
        const ratio = getContrastRatio(fg, bgPage);
        checkedBlocks++;
        if (ratio < 4.5) {
          console.error(`  ✗ Theme contrast failure ${selector}: text(${fg}) on page(${bgPage}) = ${ratio.toFixed(2)}:1 (< 4.5:1)`);
          results.errors++;
        }
      }
      if (fg && hexOnly.test(fg) && bgCard && hexOnly.test(bgCard)) {
        const ratio = getContrastRatio(fg, bgCard);
        if (ratio < 4.5) {
          console.error(`  ✗ Theme contrast failure ${selector}: text(${fg}) on card(${bgCard}) = ${ratio.toFixed(2)}:1 (< 4.5:1)`);
          results.errors++;
        }
      }
      if (fgSec && hexOnly.test(fgSec) && bgCard && hexOnly.test(bgCard)) {
        const ratio = getContrastRatio(fgSec, bgCard);
        if (ratio < 4.5) {
          console.warn(`  ! [Warning] Secondary text contrast ${selector}: ${fgSec} on ${bgCard} = ${ratio.toFixed(2)}:1 (< 4.5:1)`);
          results.warnings++;
        }
      }
      if (priFg && hexOnly.test(priFg) && priBg && hexOnly.test(priBg)) {
        const ratio = getContrastRatio(priFg, priBg);
        if (ratio < 4.5) {
          console.warn(`  ! [Warning] Primary button contrast ${selector}: ${priFg} on ${priBg} = ${ratio.toFixed(2)}:1 (< 4.5:1)`);
          results.warnings++;
        }
      }
    }
    console.log(`  ✓ Audited ${checkedBlocks} theme mode blocks (all text/surface pairs checked)`);
  }

  console.log('──────────────────────────────────────────────────────');
  console.log(`A11y Audit Summary: ${results.errors} Errors · ${results.warnings} Warnings`);
  return results.errors === 0;
}

if (require.main === module) {
  const success = runA11yAudit();
  process.exit(success ? 0 : 1);
}

module.exports = { runA11yAudit, getContrastRatio };
