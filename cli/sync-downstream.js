/**
 * Qahera UI Kit — Downstream Website Asset Synchronizer v1.8.0
 *
 * Synchronizes all compiled layered CSS bundles, per-theme files, individual
 * minified modules, IDE custom data, registry.json, theme sources, and
 * gold-dashboard template to the official downstream website.
 */

'use strict';

const fs = require('fs');
const path = require('path');
const { resolveWebsiteDir } = require('./resolve-website-dir');

const ROOT_DIR = path.resolve(__dirname, '..');

function copyDirFiles(srcDir, destDir) {
  if (!fs.existsSync(srcDir)) return 0;
  if (!fs.existsSync(destDir)) fs.mkdirSync(destDir, { recursive: true });
  let count = 0;
  for (const entry of fs.readdirSync(srcDir, { withFileTypes: true })) {
    if (!entry.isFile()) continue;
    fs.copyFileSync(path.join(srcDir, entry.name), path.join(destDir, entry.name));
    count++;
  }
  return count;
}

function syncDownstream(options = {}) {
  const quiet = options.quiet || false;
  const websiteDir = resolveWebsiteDir(options.dest);

  if (!fs.existsSync(websiteDir)) {
    if (!quiet) console.warn(`[Sync Downstream] Website directory not found at: ${websiteDir}`);
    return false;
  }

  if (!quiet) {
    console.log(`[Sync Downstream] Synchronizing upstream assets to: ${websiteDir}`);
  }

  const websiteDist = path.join(websiteDir, 'dist');
  if (!fs.existsSync(websiteDist)) fs.mkdirSync(websiteDist, { recursive: true });

  const filesToSync = [
    'qahera.css', 'qahera.min.css',
    'qahera-core.css', 'qahera-core.min.css',
    'qahera-studio.css', 'qahera-studio.min.css',
    'qahera-heritage.css', 'qahera-heritage.min.css',
    'qahera-tokens.css', 'qahera-tokens.min.css',
    'qahera-themes.css', 'qahera-themes.min.css',
    'qahera-motion.js',
    'qahera.css-data.json', 'qahera.html-data.json',
  ].map((name) => ({
    src: path.join(ROOT_DIR, 'dist', name),
    dest: path.join(websiteDist, name),
  }));

  filesToSync.push(
    { src: path.join(ROOT_DIR, 'qahera.css-data.json'), dest: path.join(websiteDir, 'qahera.css-data.json') },
    { src: path.join(ROOT_DIR, 'qahera.html-data.json'), dest: path.join(websiteDir, 'qahera.html-data.json') },
    { src: path.join(ROOT_DIR, 'generated', 'registry.json'), dest: path.join(websiteDist, 'registry.json') },
    { src: path.join(ROOT_DIR, 'tokens', 'themes', 'manial.yaml'), dest: path.join(websiteDir, 'tokens', 'themes', 'manial.yaml') },
    { src: path.join(ROOT_DIR, 'tokens', 'themes', 'cairo-atlas.yaml'), dest: path.join(websiteDir, 'tokens', 'themes', 'cairo-atlas.yaml') },
    { src: path.join(ROOT_DIR, 'tokens', 'themes', 'registry.yaml'), dest: path.join(websiteDir, 'tokens', 'themes', 'registry.yaml') },
    { src: path.join(ROOT_DIR, 'tokens', 'themes', 'themes.css'), dest: path.join(websiteDir, 'tokens', 'themes', 'themes.css') },
    { src: path.join(ROOT_DIR, 'templates', 'gold-dashboard', 'page.html'), dest: path.join(websiteDir, 'templates', 'gold-dashboard', 'page.html') },
  );

  let syncedCount = 0;
  for (const item of filesToSync) {
    if (!fs.existsSync(item.src)) continue;
    const parent = path.dirname(item.dest);
    if (!fs.existsSync(parent)) fs.mkdirSync(parent, { recursive: true });
    fs.copyFileSync(item.src, item.dest);
    syncedCount++;
    if (!quiet) {
      console.log(`  ✓ Synced ${path.basename(item.src)} -> ${path.relative(websiteDir, item.dest)}`);
    }
  }

  const themeCount = copyDirFiles(path.join(ROOT_DIR, 'dist', 'themes'), path.join(websiteDist, 'themes'));
  const compCount = copyDirFiles(path.join(ROOT_DIR, 'dist', 'components'), path.join(websiteDist, 'components'));

  if (!quiet) {
    console.log(`  ✓ Synced ${themeCount} files -> dist/themes/`);
    console.log(`  ✓ Synced ${compCount} files -> dist/components/`);
    console.log(`[Sync Downstream] Successfully synced ${syncedCount + themeCount + compCount} assets.\n`);
  }

  return true;
}

module.exports = { syncDownstream };

if (require.main === module) {
  const destArg = process.argv.slice(2).find((a) => a.startsWith('--dest='));
  syncDownstream({ dest: destArg ? destArg.split('=')[1] : undefined });
}
