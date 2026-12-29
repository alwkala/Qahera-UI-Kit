<?php
/**
 * Qahera UI Kit — Plates Template Partial: Watermark
 *
 * @var League\Plates\Template\Template $this
 * @var string $position (center|top-start|bottom-end)
 * @var bool $spin
 * @var string|null $svg
 * @var string $extraClass
 */
$position = $position ?? 'center';
$spin = !empty($spin);
$svg = $svg ?? '';
$extraClass = $extraClass ?? '';
?>
<div class="qhr-watermark qhr-watermark--<?= $this->e($position) ?><?= $spin ? ' qhr-watermark--spin' : '' ?> <?= $this->e($extraClass) ?>" role="presentation" aria-hidden="true">
  <?php if (!empty($svg)): ?>
    <?= $svg ?>
  <?php else: ?>
    <svg class="qhr-watermark-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1">
      <circle cx="12" cy="12" r="9" />
      <path d="M12 3v18M3 12h18" />
    </svg>
  <?php endif; ?>
</div>
