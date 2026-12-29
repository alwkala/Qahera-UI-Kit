<?php
$stages = $stages ?? [];
$label = $label ?? 'Execution stages';
$tone = $tone ?? 'info';
$completed = count(array_filter($stages, fn($s) => ($s['status'] ?? '') === 'completed'));
$total = max(1, count($stages));
$pct = round(($completed / $total) * 100);
$map = ['completed' => 'مكتمل', 'running' => 'قيد التشغيل', 'pending' => 'بالانتظار', 'failed' => 'فشل'];
?>
<div class="qhr-run-stages" role="progressbar" aria-label="<?= $this->e($label) ?>" aria-valuenow="<?= $completed ?>" aria-valuemin="0" aria-valuemax="<?= $total ?>" aria-valuetext="<?= $completed ?> of <?= $total ?> stages completed (<?= $pct ?>%)" data-tone="<?= $this->e($tone) ?>">
  <ol class="qhr-run-stages__list">
    <?php foreach ($stages as $s): $st = $s['status'] ?? 'pending'; ?>
      <li class="qhr-run-stages__stage" data-status="<?= $this->e($st) ?>">
        <span><?= $this->e($s['label'] ?? '') ?></span>
        <span class="qhr-run-stages__status"><?= $this->e($s['statusLabel'] ?? ($map[$st] ?? $st)) ?></span>
      </li>
    <?php endforeach; ?>
  </ol>
</div>
