<?php
$label = $label ?? '';
$value = (float)($value ?? 0);
$min = (float)($min ?? 0);
$max = (float)($max ?? 100);
$unit = $unit ?? '%';
$tone = $tone ?? 'info';
$clamped = max($min, min($max, $value));
$pct = $max > $min ? (($clamped - $min) / ($max - $min)) * 100 : 0;
$valuetext = "{$clamped}{$unit} ({$min}-{$max})";
?>
<div class="qhr-gauge qhr-gauge--<?= $this->e($tone) ?>" role="meter" aria-label="<?= $this->e($label) ?>" aria-valuenow="<?= $clamped ?>" aria-valuemin="<?= $min ?>" aria-valuemax="<?= $max ?>" aria-valuetext="<?= $this->e($valuetext) ?>">
  <div class="qhr-gauge__header">
    <span class="qhr-gauge__label"><?= $this->e($label) ?></span>
    <span class="qhr-gauge__value"><?= $clamped ?><?= $this->e($unit) ?></span>
  </div>
  <div class="qhr-gauge__track" aria-hidden="true"><div class="qhr-gauge__fill" style="inline-size: <?= round($pct, 1) ?>%;"></div></div>
  <span class="sr-only"><?= $this->e($label) ?>: <?= $this->e($valuetext) ?></span>
</div>
