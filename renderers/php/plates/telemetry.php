<?php
/**
 * Qahera UI Kit — Plates Template Partial: Telemetry
 *
 * @var League\Plates\Template\Template $this
 * @var string $variant (default|pillars)
 * @var array $items
 * @var string $extraClass
 */
$variant = $variant ?? 'default';
$items = $items ?? [];
$extraClass = $extraClass ?? '';
$variantClass = $variant !== 'default' ? ' qhr-telemetry--' . $this->e($variant) : '';
?>
<section class="qhr-telemetry<?= $variantClass ?> <?= $this->e($extraClass) ?>" role="region" aria-label="Telemetry data and statistical metrics">
  <?php foreach ($items as $item): ?>
    <div class="qhr-telemetry-item">
      <div class="qhr-telemetry-value"><?= $this->e($item['value'] ?? '') ?></div>
      <div class="qhr-telemetry-label"><?= $this->e($item['label'] ?? '') ?></div>
      <?php if (!empty($item['meta'])): ?>
        <div class="qhr-telemetry-meta"><?= $this->e($item['meta']) ?></div>
      <?php endif; ?>
    </div>
  <?php endforeach; ?>
</section>
