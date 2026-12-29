<?php
$label = $label ?? '';
$value = $value ?? '';
$delta = $delta ?? '';
$meta = $meta ?? '';
$layout = $layout ?? 'default';
$surface = $surface ?? 'default';
$tone = $tone ?? 'neutral';
$classes = 'qhr-stat-card' . ($layout !== 'default' ? ' qhr-stat-card--' . $this->e($layout) : '') . ($surface === 'dark' ? ' qhr-stat-card--dark' : '');
?>
<section class="<?= $classes ?>" role="region" aria-label="Key metric" data-tone="<?= $this->e($tone) ?>">
  <div class="qhr-stat-card__label"><?= $this->e($label) ?></div>
  <div class="qhr-stat-card__value"><?= $this->e($value) ?></div>
  <?php if (!empty($delta)): ?><div class="qhr-stat-card__delta"><?= $this->e($delta) ?></div><?php endif; ?>
  <?php if (!empty($meta)): ?><div class="qhr-stat-card__meta"><?= $this->e($meta) ?></div><?php endif; ?>
</section>
