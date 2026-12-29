/**
 * Qahera UI Kit — CSS Bundler Pipeline
 * 
 * Aggregates modular component CSS files from renderers/html/native/components/
 * into production dist/qahera.css, and maintains renderers/html/native/components.css
 * as a clean @import manifest for local zero-build previews.
 */

'use strict';

const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const ROOT_DIR = path.resolve(__dirname, '..');
const COMPONENTS_DIR = path.join(ROOT_DIR, 'renderers', 'html', 'native', 'components');
const BUNDLE_OUT = path.join(ROOT_DIR, 'renderers', 'html', 'native', 'components.css');
const DIST_DIR = path.join(ROOT_DIR, 'dist');
const DIST_OUT = path.join(DIST_DIR, 'qahera.css');

const HERITAGE_MODULES = new Set([
  'cartouche.css',
  'frieze.css',
  'seal.css',
  'watermark.css',
  'canvas-sparks.css',
  'hero.css'
]);

const STUDIO_MODULES = new Set([
  'app-shell.css',
  'sidebar-nav.css',
  'inspector-panel.css',
  'bento-grid.css',
  'pill-nav.css',
  'command-palette.css',
  'stat-card.css',
  'gauge.css',
  'trend-chart.css',
  'approval-card.css',
  'run-stages.css'
]);

/**
 * Split tokens/themes/themes.css into individual per-theme CSS files (dist/themes/<id>.css + .min.css).
 */
function emitIndividualThemes(themesContent, outDir) {
  if (!fs.existsSync(outDir)) {
    fs.mkdirSync(outDir, { recursive: true });
  }
  const themeMap = new Map();
  // Strip comments while scanning rule blocks so multi-line comma selectors are captured completely
  const stripped = themesContent.replace(/\/\*[\s\S]*?\*\//g, '');
  const blockRegex = /([^{}]+)\{([^{}]*)\}/g;
  let match;
  while ((match = blockRegex.exec(stripped)) !== null) {
    const selector = match[1].trim();
    const body = match[2].trim();
    if (!selector.includes('[data-theme=')) continue;
    const themeIds = new Set();
    const idRegex = /\[data-theme="([^"]+)"\]/g;
    let idMatch;
    while ((idMatch = idRegex.exec(selector)) !== null) {
      themeIds.add(idMatch[1]);
    }
    const rule = `${selector} {\n  ${body.replace(/\n\s*/g, '\n  ')}\n}`;
    for (const themeId of themeIds) {
      if (!themeMap.has(themeId)) {
        themeMap.set(themeId, []);
      }
      themeMap.get(themeId).push(rule);
    }
  }

  let count = 0;
  for (const [themeId, blocks] of themeMap.entries()) {
    const css = blocks.join('\n\n') + '\n';
    fs.writeFileSync(path.join(outDir, `${themeId}.css`), css, 'utf8');
    fs.writeFileSync(path.join(outDir, `${themeId}.min.css`), minifyCss(css), 'utf8');
    count++;
  }
  return count;
}

// Order of concatenation to ensure correct cascade resolution (canonical components + base/layout/utilities)
const CANONICAL_ORDER = [
  'base.css',
  'layout.css',
  'accordion.css',
  'alert.css',
  'avatar.css',
  'back-to-top.css',
  'badge.css',
  'breadcrumb.css',
  'button.css',
  'callout.css',
  'canvas-sparks.css',
  'card.css',
  'carousel.css',
  'checkbox.css',
  'chip.css',
  'divider.css',
  'dock.css',
  'drawer.css',
  'dropdown.css',
  'file-upload.css',
  'input.css',
  'kbd.css',
  'megamenu.css',
  'menu.css',
  'modal.css',
  'navbar.css',
  'pagination.css',
  'preloader.css',
  'progress.css',
  'radio.css',
  'rating.css',
  'ribbon.css',
  'select.css',
  'skeleton.css',
  'spinner.css',
  'stepper.css',
  'switch.css',
  'table.css',
  'tabs.css',
  'textarea.css',
  'timeline.css',
  'toast.css',
  'tooltip.css',
  'treeview.css',
  'utilities.css',
  'cartouche.css',
  'frieze.css',
  'questionnaire.css',
  'seal.css',
  'ticker.css',
  'telemetry.css',
  'watermark.css',
  'hero.css',
  'app-shell.css',
  'sidebar-nav.css',
  'inspector-panel.css',
  'bento-grid.css',
  'pill-nav.css',
  'command-palette.css',
  'stat-card.css',
  'gauge.css',
  'trend-chart.css',
  'approval-card.css',
  'run-stages.css'
];

/**
 * Replace balanced function calls (e.g. calc(...), url(...)) safely at arbitrary nesting depth.
 */
function protectBalancedFn(css, fnName, protect) {
  const lower = css.toLowerCase();
  const token = `${fnName.toLowerCase()}(`;
  let out = '';
  let i = 0;
  while (i < css.length) {
    const idx = lower.indexOf(token, i);
    if (idx === -1) {
      out += css.slice(i);
      break;
    }
    // Ensure we match a standalone function name (not e.g. mycalc()
    if (idx > 0 && /[\w-]/.test(css[idx - 1])) {
      out += css.slice(i, idx + token.length);
      i = idx + token.length;
      continue;
    }
    let depth = 0;
    let j = idx + fnName.length;
    let quote = null;
    while (j < css.length) {
      const ch = css[j];
      if (quote) {
        if (ch === '\\') { j += 2; continue; }
        if (ch === quote) quote = null;
      } else if (ch === '"' || ch === "'") {
        quote = ch;
      } else if (ch === '(') {
        depth++;
      } else if (ch === ')') {
        depth--;
        if (depth === 0) { j++; break; }
      }
      j++;
    }
    if (depth === 0) {
      out += css.slice(i, idx) + protect(css.slice(idx, j));
      i = j;
    } else {
      out += css.slice(i, idx + token.length);
      i = idx + token.length;
    }
  }
  return out;
}

/**
 * Deterministic zero-dependency CSS minifier.
 * Preserves strings, url(data:...), and nested calc(...) whitespace safely.
 */
function minifyCss(css) {
  const placeholders = [];
  const protect = (match) => {
    const key = `__QHR_KEEP_${placeholders.length}__`;
    placeholders.push(match);
    return key;
  };

  // Strip real comments outside quoted strings (so content: "/* keep */" and data: URLs stay intact)
  let out = '';
  let i = 0;
  let quote = null;
  while (i < css.length) {
    const ch = css[i];
    if (quote) {
      const start = i - 1;
      while (i < css.length) {
        if (css[i] === '\\') { i += 2; continue; }
        if (css[i] === quote) { i++; break; }
        i++;
      }
      out = out.slice(0, -1) + protect(css.slice(start, i));
      quote = null;
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
      out += ch;
      i++;
      continue;
    }
    if (ch === '/' && css[i + 1] === '*') {
      const end = css.indexOf('*/', i + 2);
      i = end === -1 ? css.length : end + 2;
      continue;
    }
    out += ch;
    i++;
  }

  out = protectBalancedFn(out, 'url', protect);
  out = protectBalancedFn(out, 'calc', protect);

  out = out
    .replace(/\s+/g, ' ')
    .replace(/\s*([{};,>~])\s*/g, '$1')
    .replace(/:\s+/g, ':')
    .replace(/;}/g, '}')
    .trim();

  // Restore protected segments in reverse order to handle nested matches cleanly
  for (let k = placeholders.length - 1; k >= 0; k--) {
    out = out.replace(`__QHR_KEEP_${k}__`, placeholders[k]);
  }

  return out;
}

function buildCss(options = { quiet: false }) {
  if (!fs.existsSync(COMPONENTS_DIR)) {
    throw new Error(`Components directory not found: ${COMPONENTS_DIR}`);
  }

  const parts = [];
  const coreParts = [];
  const heritageParts = [];
  const studioParts = [];
  const importLines = [
    '/**',
    ' * Qahera UI Kit — Component Style Index',
    ' * Zero-Build, Semantic, High-Contrast, Logical-Property First',
    ' * Modular manifest importing all canonical component stylesheets',
    ' */',
    ''
  ];

  for (const file of CANONICAL_ORDER) {
    const filePath = path.join(COMPONENTS_DIR, file);
    if (fs.existsSync(filePath)) {
      const content = fs.readFileSync(filePath, 'utf8').trim();
      if (STUDIO_MODULES.has(file)) {
        studioParts.push(content);
      } else if (HERITAGE_MODULES.has(file)) {
        parts.push(content);
        heritageParts.push(content);
      } else {
        parts.push(content);
        coreParts.push(content);
      }
      importLines.push(`@import './components/${file}';`);
    } else {
      console.warn(`[CSS Bundler] Warning: Missing component file ${file}`);
    }
  }

  // Also include any newly discovered files
  const existingFiles = fs.readdirSync(COMPONENTS_DIR).filter(f => f.endsWith('.css'));
  for (const file of existingFiles) {
    if (!CANONICAL_ORDER.includes(file)) {
      const filePath = path.join(COMPONENTS_DIR, file);
      const content = fs.readFileSync(filePath, 'utf8').trim();
      if (STUDIO_MODULES.has(file)) {
        studioParts.push(content);
      } else if (HERITAGE_MODULES.has(file)) {
        parts.push(content);
        heritageParts.push(content);
      } else {
        parts.push(content);
        coreParts.push(content);
      }
      importLines.push(`@import './components/${file}';`);
      if (!options.quiet) {
        console.log(`[CSS Bundler] Included newly discovered module: ${file}`);
      }
    }
  }

  const pkgVersion = require('../package.json').version;
  const formatBundle = (label, list) =>
    `/**\n * Qahera UI Kit — ${label} v${pkgVersion}\n * Generated automatically from modular components. DO NOT EDIT DIRECTLY.\n */\n\n` +
    list.map(p => p.replace(/\/\*[\s\S]*?\*\//g, '').trim()).filter(Boolean).join('\n\n') + '\n';

  const bundledCss = formatBundle('Production CSS Bundle', parts);
  const coreCss = formatBundle('Core CSS Bundle', coreParts);
  const heritageCss = formatBundle('Heritage & Decorative CSS Bundle', heritageParts);
  const studioCss = studioParts.length > 0 ? formatBundle('Studio Shell CSS Bundle', studioParts) : null;
  const importManifest = importLines.join('\n') + '\n';

  // 1. Write clean @import manifest to renderers/html/native/components.css (No duplicate bloat!)
  fs.writeFileSync(BUNDLE_OUT, importManifest, 'utf8');

  // 2. Write full, core, heritage, and studio bundles (+ minified) to dist/
  if (!fs.existsSync(DIST_DIR)) {
    fs.mkdirSync(DIST_DIR, { recursive: true });
  }
  fs.writeFileSync(DIST_OUT, bundledCss, 'utf8');
  fs.writeFileSync(path.join(DIST_DIR, 'qahera.min.css'), minifyCss(bundledCss), 'utf8');

  const coreOut = path.join(DIST_DIR, 'qahera-core.css');
  fs.writeFileSync(coreOut, coreCss, 'utf8');
  fs.writeFileSync(path.join(DIST_DIR, 'qahera-core.min.css'), minifyCss(coreCss), 'utf8');

  const heritageOut = path.join(DIST_DIR, 'qahera-heritage.css');
  fs.writeFileSync(heritageOut, heritageCss, 'utf8');
  fs.writeFileSync(path.join(DIST_DIR, 'qahera-heritage.min.css'), minifyCss(heritageCss), 'utf8');

  let studioRawKB = '0.00';
  let studioGzipKB = '0.00';
  if (studioCss) {
    fs.writeFileSync(path.join(DIST_DIR, 'qahera-studio.css'), studioCss, 'utf8');
    fs.writeFileSync(path.join(DIST_DIR, 'qahera-studio.min.css'), minifyCss(studioCss), 'utf8');
    studioRawKB = (Buffer.byteLength(studioCss, 'utf8') / 1024).toFixed(2);
    studioGzipKB = (zlib.gzipSync(studioCss).length / 1024).toFixed(2);
  }

  // Copy individual component stylesheets for single-component imports
  const distCompDir = path.join(DIST_DIR, 'components');
  if (!fs.existsSync(distCompDir)) {
    fs.mkdirSync(distCompDir, { recursive: true });
  }
  for (const file of existingFiles) {
    const content = fs.readFileSync(path.join(COMPONENTS_DIR, file), 'utf8');
    fs.writeFileSync(path.join(distCompDir, file), minifyCss(content), 'utf8');
  }

  // 3. Write production themes bundle, minified bundle, and per-theme files to dist/
  const THEMES_SRC = path.join(ROOT_DIR, 'tokens', 'themes', 'themes.css');
  const THEMES_DIST = path.join(DIST_DIR, 'qahera-themes.css');
  let themesRawKB = '0.00';
  let themesGzipKB = '0.00';
  let themeFileCount = 0;
  if (fs.existsSync(THEMES_SRC)) {
    const themesContent = fs.readFileSync(THEMES_SRC, 'utf8');
    fs.writeFileSync(THEMES_DIST, themesContent, 'utf8');
    fs.writeFileSync(path.join(DIST_DIR, 'qahera-themes.min.css'), minifyCss(themesContent), 'utf8');
    themeFileCount = emitIndividualThemes(themesContent, path.join(DIST_DIR, 'themes'));
    themesRawKB = (Buffer.byteLength(themesContent, 'utf8') / 1024).toFixed(2);
    themesGzipKB = (zlib.gzipSync(themesContent).length / 1024).toFixed(2);
  }

  // 4. Write production tokens bundle & minified bundle to dist/
  const TOKENS_SRC = path.join(ROOT_DIR, 'tokens', 'tokens.css');
  const TOKENS_DIST = path.join(DIST_DIR, 'qahera-tokens.css');
  if (fs.existsSync(TOKENS_SRC)) {
    const tokensContent = fs.readFileSync(TOKENS_SRC, 'utf8');
    fs.writeFileSync(TOKENS_DIST, tokensContent, 'utf8');
    fs.writeFileSync(path.join(DIST_DIR, 'qahera-tokens.min.css'), minifyCss(tokensContent), 'utf8');
  }

  // 5. Write production motion engine to dist/qahera-motion.js
  const MOTION_SRC = path.join(ROOT_DIR, 'behavior', 'motion.js');
  const MOTION_DIST = path.join(DIST_DIR, 'qahera-motion.js');
  if (fs.existsSync(MOTION_SRC)) {
    const motionContent = fs.readFileSync(MOTION_SRC, 'utf8');
    fs.writeFileSync(MOTION_DIST, motionContent, 'utf8');
  }

  const rawKB = (Buffer.byteLength(bundledCss, 'utf8') / 1024).toFixed(2);
  const gzipKB = (zlib.gzipSync(bundledCss).length / 1024).toFixed(2);
  const coreRawKB = (Buffer.byteLength(coreCss, 'utf8') / 1024).toFixed(2);
  const coreGzipKB = (zlib.gzipSync(coreCss).length / 1024).toFixed(2);
  const heritageRawKB = (Buffer.byteLength(heritageCss, 'utf8') / 1024).toFixed(2);
  const heritageGzipKB = (zlib.gzipSync(heritageCss).length / 1024).toFixed(2);

  if (!options.quiet) {
    console.log(`\n📦 QAHERA CSS BUNDLER`);
    console.log(`──────────────────────────────────────────────────────`);
    console.log(`  ✓ Aggregated ${existingFiles.length} modular CSS files`);
    console.log(`  ✓ Emitted: renderers/html/native/components.css (@import manifest, ${importLines.length} lines)`);
    console.log(`  ✓ Emitted: dist/qahera.css (${rawKB} KB, gzip: ${gzipKB} KB) + dist/qahera.min.css`);
    console.log(`  ✓ Emitted: dist/qahera-core.css (${coreRawKB} KB, gzip: ${coreGzipKB} KB) + dist/qahera-core.min.css`);
    console.log(`  ✓ Emitted: dist/qahera-heritage.css (${heritageRawKB} KB, gzip: ${heritageGzipKB} KB) + dist/qahera-heritage.min.css`);
    if (studioCss) {
      console.log(`  ✓ Emitted: dist/qahera-studio.css (${studioRawKB} KB, gzip: ${studioGzipKB} KB) + dist/qahera-studio.min.css`);
    }
    console.log(`  ✓ Emitted: dist/qahera-themes.css (${themesRawKB} KB, gzip: ${themesGzipKB} KB) + ${themeFileCount} per-theme files`);
    console.log(`  ✓ Emitted: dist/components/ (${existingFiles.length} minified individual modules)`);
    console.log(`  ✓ Emitted: dist/qahera-tokens.css + dist/qahera-tokens.min.css`);
    console.log(`──────────────────────────────────────────────────────\n`);
  }

  return {
    rawKB,
    gzipKB,
    coreRawKB,
    coreGzipKB,
    heritageRawKB,
    heritageGzipKB,
    studioRawKB,
    studioGzipKB,
    themesRawKB,
    themesGzipKB,
    modulesCount: existingFiles.length,
    outputPath: DIST_OUT
  };
}

if (require.main === module) {
  buildCss();
}

module.exports = { buildCss, minifyCss, emitIndividualThemes, CANONICAL_ORDER, HERITAGE_MODULES, STUDIO_MODULES };
