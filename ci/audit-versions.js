/**
 * Qahera UI Kit — Version Synchronization Audit
 * 
 * Invariant: package.json === VERSION === ai/qahera.yaml (version) === composer.json (version)
 * Also warns on stale version/count references inside README.md and README.ar.md.
 */

'use strict';

const fs = require('fs');
const path = require('path');
const { parseYaml } = require('../compiler/yaml');

function runVersionAudit() {
  console.log('\n[Version Audit] Verifying canonical version synchronization across sources...');
  
  const rootDir = path.resolve(__dirname, '..');
  const pkgPath = path.join(rootDir, 'package.json');
  const versionPath = path.join(rootDir, 'VERSION');
  const aiQaheraPath = path.join(rootDir, 'ai', 'qahera.yaml');
  const composerPath = path.join(rootDir, 'composer.json');

  let passed = true;

  for (const p of [pkgPath, versionPath, aiQaheraPath, composerPath]) {
    if (!fs.existsSync(p)) {
      console.error(`❌ Version file missing: ${path.relative(rootDir, p)}`);
      return false;
    }
  }

  const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
  const versionRaw = fs.readFileSync(versionPath, 'utf8').trim();
  const aiYaml = parseYaml(fs.readFileSync(aiQaheraPath, 'utf8'));
  const composer = JSON.parse(fs.readFileSync(composerPath, 'utf8'));

  const pkgVer = pkg.version;
  const targets = [
    ['VERSION', versionRaw],
    ['ai/qahera.yaml', aiYaml.version],
    ['composer.json', composer.version]
  ];

  for (const [label, ver] of targets) {
    if (pkgVer !== ver) {
      console.error(`❌ Version mismatch: package.json (${pkgVer}) !== ${label} (${ver})`);
      passed = false;
    }
  }

  // Verify all static package.json exports exist on disk
  for (const [expKey, expVal] of Object.entries(pkg.exports || {})) {
    const targetsList = typeof expVal === 'string' ? [expVal] : Object.values(expVal);
    for (const target of targetsList) {
      if (typeof target !== 'string' || target.includes('*')) continue;
      if (!fs.existsSync(path.join(rootDir, target))) {
        console.error(`❌ Broken package.json export "${expKey}": missing file ${target}`);
        passed = false;
      }
    }
  }

  // Ensure cli/mcp-server.js does not hardcode a stale version string
  const mcpServerPath = path.join(rootDir, 'cli', 'mcp-server.js');
  if (fs.existsSync(mcpServerPath)) {
    const mcpSrc = fs.readFileSync(mcpServerPath, 'utf8');
    const hardcoded = mcpSrc.match(/const\s+VERSION\s*=\s*['"]([0-9]+\.[0-9]+\.[0-9]+)['"]/);
    if (hardcoded && hardcoded[1] !== pkgVer) {
      console.error(`❌ Version mismatch: cli/mcp-server.js hardcodes VERSION='${hardcoded[1]}' (expected ${pkgVer})`);
      passed = false;
    }
  }

  // Enforce README CDN version synchronization
  const readmePath = path.join(rootDir, 'README.md');
  if (fs.existsSync(readmePath)) {
    const readme = fs.readFileSync(readmePath, 'utf8');
    const cdnMatches = [...readme.matchAll(/qahera-ui@([0-9]+\.[0-9]+\.[0-9]+)/g)];
    const staleCdns = [...new Set(cdnMatches.map(m => m[1]).filter(v => v !== pkgVer))];
    if (staleCdns.length > 0) {
      console.error(`❌ README.md contains stale CDN version(s): ${staleCdns.join(', ')} (expected ${pkgVer})`);
      passed = false;
    }
    const headerMatch = readme.match(/Qahera UI Kit `v([0-9]+\.[0-9]+\.[0-9]+)`/);
    if (headerMatch && headerMatch[1] !== pkgVer) {
      console.warn(`  ⚠ Warning: README.md header version (v${headerMatch[1]}) !== package.json (v${pkgVer})`);
    }
  }

  const readmeArPath = path.join(rootDir, 'README.ar.md');
  if (fs.existsSync(readmeArPath)) {
    const readmeAr = fs.readFileSync(readmeArPath, 'utf8');
    const cdnMatchesAr = [...readmeAr.matchAll(/qahera-ui@([0-9]+\.[0-9]+\.[0-9]+)/g)];
    const staleCdnsAr = [...new Set(cdnMatchesAr.map(m => m[1]).filter(v => v !== pkgVer))];
    if (staleCdnsAr.length > 0) {
      console.error(`❌ README.ar.md contains stale CDN version(s): ${staleCdnsAr.join(', ')} (expected ${pkgVer})`);
      passed = false;
    }
  }

  if (passed) {
    console.log(`  ✓ Canonical Version in 100% sync across 4 manifests, exports, MCP & README CDNs: v${pkgVer}`);
  }

  return passed;
}

module.exports = { runVersionAudit };

if (require.main === module) {
  const ok = runVersionAudit();
  process.exit(ok ? 0 : 1);
}
