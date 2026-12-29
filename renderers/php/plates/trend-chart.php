<?php
$title = $title ?? '';
$summary = $summary ?? '';
$points = $points ?? [];
$showTable = !empty($showTable);
$tone = $tone ?? 'info';
$vals = array_column($points, 'value');
$min = $vals ? min($vals) : 0;
$max = $vals ? max($vals) : 1;
$range = ($max - $min) ?: 1;
$count = count($points);
$coords = [];
foreach ($points as $i => $pt) {
    $x = $count > 1 ? ($i / ($count - 1)) * 100 : 50;
    $y = 90 - ((($pt['value'] ?? 0) - $min) / $range) * 80;
    $coords[] = round($x, 1) . ',' . round($y, 1);
}
?>
<figure class="qhr-trend-chart" data-tone="<?= $this->e($tone) ?>" aria-label="<?= $this->e($title) ?>">
  <div class="qhr-trend-chart__header"><h3 class="qhr-trend-chart__title"><?= $this->e($title) ?></h3></div>
  <figcaption class="qhr-trend-chart__summary"><?= $this->e($summary) ?></figcaption>
  <svg class="qhr-trend-chart__svg" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
    <polyline fill="none" stroke="currentColor" stroke-width="2.5" points="<?= implode(' ', $coords) ?>" />
  </svg>
  <table class="<?= $showTable ? 'qhr-trend-chart__table' : 'sr-only' ?>">
    <thead><tr><th>الفترة</th><th>القيمة</th></tr></thead>
    <tbody>
      <?php foreach ($points as $pt): ?>
        <tr><td><?= $this->e($pt['label'] ?? '') ?></td><td><?= $this->e((string)($pt['value'] ?? '')) ?></td></tr>
      <?php endforeach; ?>
    </tbody>
  </table>
</figure>
