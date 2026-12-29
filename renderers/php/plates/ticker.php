<?php
/**
 * Qahera UI Kit — Plates Template Partial: Ticker
 *
 * @var League\Plates\Template\Template $this
 * @var array $items
 * @var string $extraClass
 */
$items = $items ?? [];
$extraClass = $extraClass ?? '';
?>
<section class="qhr-ticker <?= $this->e($extraClass) ?>" role="region" aria-label="Continuous announcement ticker" aria-live="off">
  <div class="qhr-ticker-wrap">
    <div class="qhr-ticker-track">
      <?php foreach ($items as $item): ?>
        <span class="qhr-ticker-item">
          <span class="qhr-ticker-dot" aria-hidden="true"></span>
          <span><?= $this->e(is_array($item) ? ($item['text'] ?? '') : (string)$item) ?></span>
          <?php if (is_array($item) && !empty($item['meta'])): ?>
            <span class="qhr-ticker-meta"><?= $this->e($item['meta']) ?></span>
          <?php endif; ?>
        </span>
      <?php endforeach; ?>
    </div>
  </div>
</section>
