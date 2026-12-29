/**
 * Qahera UI Kit — Performance Budget & RSC Footprint Audit
 * 
 * Verifies:
 * 1. CSS bundle size does not exceed specified performance budgets
 * 2. React Server Components (RSC) footprint is strictly 0kb client JS
 * 3. Client components ('use client') are restricted only to interactive leaves
 */

'use strict';

const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const ROOT_DIR = path.resolve(__dirname, '..');
const DIST_DIR = path.join(ROOT_DIR, 'dist');
const DIST_CSS = path.join(DIST_DIR, 'qahera.css');
const CSS_FILE = fs.existsSync(DIST_CSS) ? DIST_CSS : path.join(ROOT_DIR, 'renderers', 'html', 'native', 'components.css');
const REACT_DIR = path.join(ROOT_DIR, 'renderers', 'react');

const BUDGETS = {
  cssRawMaxKB: 240,        // Full bundle ceiling (unchanged)
  cssGzipMaxKB: 35,        // Full bundle gzip ceiling (unchanged)
  coreRawMaxKB: 230,       // Core bundle ceiling (standard components, 224.46 KB measured)
  coreGzipMaxKB: 32,       // Core bundle gzip ceiling (30.28 KB measured)
  heritageRawMaxKB: 25,    // Heritage & decorative bundle ceiling (13.74 KB measured)
  heritageGzipMaxKB: 6,    // Heritage bundle gzip ceiling (3.01 KB measured)
  studioRawMaxKB: 36,      // Studio Shell bundle ceiling (11 components)
  studioGzipMaxKB: 8,      // Studio Shell bundle gzip ceiling
  newComponentMaxKB: 6,    // Strict raw limit for any new atomic component CSS
};

// Frozen legacy allowlist for pre-v1.8.0 modules > 6 KB (to be refactored down in v1.9.0; NEVER add new entries)
const LEGACY_OVERSIZED_ALLOWLIST = new Set([
  'utilities.css',
  'navbar.css',
  'card.css',
  'button.css',
  'progress.css',
  'dropdown.css',
  'pagination.css',
  'badge.css',
  'accordion.css',
  'questionnaire.css',
  'ribbon.css',
  'menu.css',
  'megamenu.css',
  'alert.css',
  'hero.css',
  'dock.css',
]);

// Explicit whitelist of components allowed to use 'use client'
const ALLOWED_CLIENT_COMPONENTS = [
  'Modal.tsx',
  'Dropdown.tsx',
  'Tabs.tsx',
  'Accordion.tsx',
  'Select.tsx',
  'Toast.tsx',
  'Tooltip.tsx',
  'Carousel.tsx',
  'CanvasSparks.tsx',
  'BackToTop.tsx',
  'Preloader.tsx',
  'Drawer.tsx',
  'FileUpload.tsx',
  'Rating.tsx',
  'Treeview.tsx',
  'CommandPalette.tsx'
];

function runPerfAudit() {
  console.log('\n⚡ QAHERA PERFORMANCE BUDGET & RSC FOOTPRINT AUDIT');
  console.log('──────────────────────────────────────────────────────');

  let errors = 0;
  let warnings = 0;

  // 1. Audit CSS Bundle Budgets (Full + Split Core/Heritage/Studio)
  console.log('\n[1/3] Checking CSS Bundle Size Budgets...');
  const bundleChecks = [
    { label: 'Full Bundle (qahera.css)', file: CSS_FILE, rawMax: BUDGETS.cssRawMaxKB, gzipMax: BUDGETS.cssGzipMaxKB, required: true },
    { label: 'Core Bundle (qahera-core.css)', file: path.join(DIST_DIR, 'qahera-core.css'), rawMax: BUDGETS.coreRawMaxKB, gzipMax: BUDGETS.coreGzipMaxKB, required: true },
    { label: 'Heritage Bundle (qahera-heritage.css)', file: path.join(DIST_DIR, 'qahera-heritage.css'), rawMax: BUDGETS.heritageRawMaxKB, gzipMax: BUDGETS.heritageGzipMaxKB, required: true },
    { label: 'Studio Bundle (qahera-studio.css)', file: path.join(DIST_DIR, 'qahera-studio.css'), rawMax: BUDGETS.studioRawMaxKB, gzipMax: BUDGETS.studioGzipMaxKB, required: true },
  ];

  for (const check of bundleChecks) {
    if (!fs.existsSync(check.file)) {
      if (check.required) {
        console.error(`  ✗ CSS file not found at ${check.file}`);
        errors++;
      }
      continue;
    }
    const cssContent = fs.readFileSync(check.file);
    const rawKB = Number((cssContent.length / 1024).toFixed(2));
    const gzipKB = Number((zlib.gzipSync(cssContent).length / 1024).toFixed(2));
    const headroomKB = (check.rawMax - rawKB).toFixed(2);
    console.log(`  ${check.label}: ${rawKB.toFixed(2)} KB raw (<= ${check.rawMax} KB, headroom: ${headroomKB} KB) · ${gzipKB.toFixed(2)} KB gzip (<= ${check.gzipMax} KB)`);

    if (rawKB > check.rawMax) {
      console.error(`  ✗ ${check.label} raw exceeds budget: ${rawKB} KB > ${check.rawMax} KB`);
      errors++;
    }
    if (gzipKB > check.gzipMax) {
      console.error(`  ✗ ${check.label} gzip exceeds budget: ${gzipKB} KB > ${check.gzipMax} KB`);
      errors++;
    }
  }

  // 2. Enforce newComponentMaxKB on all non-legacy modular component CSS files
  console.log(`\n[2/3] Checking Per-Component CSS Ceiling (<= ${BUDGETS.newComponentMaxKB} KB raw for non-legacy modules)...`);
  const modDir = path.join(ROOT_DIR, 'renderers', 'html', 'native', 'components');
  if (fs.existsSync(modDir)) {
    const modFiles = fs.readdirSync(modDir).filter(f => f.endsWith('.css')).sort();
    let checkedNew = 0;
    for (const file of modFiles) {
      const kb = Number((fs.statSync(path.join(modDir, file)).size / 1024).toFixed(2));
      if (!LEGACY_OVERSIZED_ALLOWLIST.has(file)) {
        checkedNew++;
        if (kb > BUDGETS.newComponentMaxKB) {
          console.error(`  ✗ ${file} (${kb} KB) exceeds newComponentMaxKB (${BUDGETS.newComponentMaxKB} KB)`);
          errors++;
        }
      }
    }
    console.log(`  ✓ Verified ${checkedNew} non-legacy modules <= ${BUDGETS.newComponentMaxKB} KB (${LEGACY_OVERSIZED_ALLOWLIST.size} legacy allowlisted for v1.9.0 refactor)`);
  }

  // 3. Audit React Server Components (RSC) 0kb Client Footprint
  console.log('\n[3/3] Checking RSC 0kb Footprint & Client Boundary Isolations...');
  if (fs.existsSync(REACT_DIR)) {
    const tsxFiles = fs.readdirSync(REACT_DIR).filter(f => f.endsWith('.tsx'));
    let rscCount = 0;
    let clientCount = 0;

    tsxFiles.forEach(file => {
      const content = fs.readFileSync(path.join(REACT_DIR, file), 'utf8');
      const isClient = /['"]use client['"]/.test(content);

      if (isClient) {
        clientCount++;
        if (!ALLOWED_CLIENT_COMPONENTS.includes(file)) {
          console.error(`  ✗ Unauthorized 'use client' directive found in ${file}! Must remain a Server Component.`);
          errors++;
        } else {
          console.log(`  ✓ Interactive Client Leaf Component: ${file}`);
        }
      } else {
        rscCount++;
      }
    });

    console.log(`  ✓ Verified ${rscCount} Pure Server Components (0kb Client JavaScript)`);
    console.log(`  ✓ Verified ${clientCount} Authorized Leaf Client Components`);
  }

  console.log('──────────────────────────────────────────────────────');
  console.log(`Perf Audit Summary: ${errors} Errors · ${warnings} Warnings`);
  return errors === 0;
}

if (require.main === module) {
  const success = runPerfAudit();
  process.exit(success ? 0 : 1);
}

module.exports = { runPerfAudit };
