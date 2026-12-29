'use strict';

const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');

const ROOT = path.resolve(__dirname, '..');
const PLATES_DIR = path.join(ROOT, 'renderers', 'php', 'plates');

function hasPhp() {
  try {
    execFileSync('php', ['-v'], { stdio: 'ignore' });
    return true;
  } catch {
    return false;
  }
}

const PHP_AVAILABLE = hasPhp();

describe('PHP Plates Integration (gracefully skipped without PHP)', { skip: !PHP_AVAILABLE }, () => {
  it('passes php -l syntax check across all plate files', () => {
    const files = fs.readdirSync(PLATES_DIR).filter((f) => f.endsWith('.php'));
    assert.ok(files.length >= 60);
    for (const file of files) {
      execFileSync('php', ['-l', path.join(PLATES_DIR, file)], { stdio: 'pipe' });
    }
  });

  it('renders Studio Shell plates with expected classes, ARIA roles, and XSS escaping', () => {
    const harness = `
      class MockTemplate {
        public function e($v): string {
          return htmlspecialchars((string)$v, ENT_QUOTES, 'UTF-8');
        }
        public function render(string $file, array $data): string {
          extract($data, EXTR_SKIP);
          ob_start();
          include $file;
          return (string)ob_get_clean();
        }
      }
      $t = new MockTemplate();
      $dir = $argv[1];
      $out = [
        'stat' => $t->render("$dir/stat-card.php", ['label' => '<b>KPI</b>', 'value' => '60/60', 'layout' => 'hero', 'surface' => 'dark']),
        'gauge' => $t->render("$dir/gauge.php", ['label' => 'Core', 'value' => 84, 'min' => 0, 'max' => 100]),
        'trend' => $t->render("$dir/trend-chart.php", ['title' => 'Growth', 'summary' => 'Up', 'points' => [['label' => 'v1', 'value' => 10], ['label' => 'v2', 'value' => 20]]]),
        'approval' => $t->render("$dir/approval-card.php", ['title' => 'Deploy', 'body' => 'Ready']),
        'stages' => $t->render("$dir/run-stages.php", ['stages' => [['label' => 'Build', 'status' => 'completed']]]),
        'palette' => $t->render("$dir/command-palette.php", ['items' => [['id' => 'a', 'label' => 'Open']]]),
      ];
      echo json_encode($out, JSON_UNESCAPED_UNICODE);
    `;
    const raw = execFileSync('php', ['-r', harness, PLATES_DIR], { encoding: 'utf8' });
    const rendered = JSON.parse(raw);

    assert.ok(rendered.stat.includes('qhr-stat-card--hero'));
    assert.ok(rendered.stat.includes('qhr-stat-card--dark'));
    assert.ok(rendered.stat.includes('&lt;b&gt;KPI&lt;/b&gt;'), 'XSS must be escaped via $this->e()');
    assert.ok(!rendered.stat.includes('<b>KPI</b>'));

    assert.ok(rendered.gauge.includes('role="meter"'));
    assert.ok(rendered.gauge.includes('aria-valuenow="84"'));

    assert.ok(rendered.trend.includes('qhr-trend-chart'));
    assert.ok(rendered.trend.includes('<table'));

    assert.ok(rendered.approval.includes('qhr-approval-card'));
    assert.ok(rendered.stages.includes('qhr-run-stages'));
    assert.ok(rendered.palette.includes('role="dialog"'));
  });
});
