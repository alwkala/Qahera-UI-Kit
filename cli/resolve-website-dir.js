'use strict';

const fs = require('fs');
const path = require('path');

const ROOT_DIR = path.resolve(__dirname, '..');

/**
 * Resolve downstream official website directory.
 * Priority: explicit override -> QAHERA_WEBSITE_DIR env -> .../qahera-website -> .../Qahera fallback.
 */
function resolveWebsiteDir(overrideDir) {
  const candidates = [
    overrideDir,
    process.env.QAHERA_WEBSITE_DIR,
    path.resolve(ROOT_DIR, '..', '..', '..', 'qahera-website'),
    path.resolve(ROOT_DIR, '..', '..', '..', 'Qahera'),
  ].filter(Boolean);

  for (const dir of candidates) {
    if (fs.existsSync(dir)) return dir;
  }

  return path.resolve(ROOT_DIR, '..', '..', '..', 'qahera-website');
}

module.exports = { resolveWebsiteDir };
