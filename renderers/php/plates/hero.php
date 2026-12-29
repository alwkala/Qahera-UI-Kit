<?php
/**
 * Qahera UI Kit — Plates Template Partial: Hero
 *
 * @var League\Plates\Template\Template $this
 * @var string $variant (default|centered|cinematic)
 * @var string|null $eyebrow
 * @var string|null $title
 * @var string|null $lead
 * @var string|null $actions
 * @var string|null $art
 * @var string $extraClass
 */
$variant = $variant ?? 'default';
$eyebrow = $eyebrow ?? '';
$title = $title ?? '';
$lead = $lead ?? '';
$actions = $actions ?? '';
$art = $art ?? '';
$extraClass = $extraClass ?? '';
$variantClass = $variant !== 'default' ? ' qhr-hero--' . $this->e($variant) : '';
?>
<?php if ($variant === 'cinematic'): ?>
<section class="qhr-hero qhr-hero--cinematic <?= $this->e($extraClass) ?>" role="region" aria-label="Hero section">
  <?php if (!empty($art)): ?><div class="qhr-hero-canvas"><?= $art ?></div><?php endif; ?>
  <div class="qhr-hero-scrim" aria-hidden="true"></div>
  <div class="qhr-hero-grid">
    <div class="qhr-hero-focal-void" aria-hidden="true"></div>
    <div class="qhr-hero-dossier">
      <?= $eyebrow ?>
      <?php if (!empty($title)): ?><h1 class="qhr-hero-title"><?= $this->e($title) ?></h1><?php endif; ?>
      <?php if (!empty($lead)): ?><p class="qhr-hero-lead"><?= $this->e($lead) ?></p><?php endif; ?>
      <?php if (!empty($actions)): ?><div class="qhr-hero-actions"><?= $actions ?></div><?php endif; ?>
    </div>
  </div>
</section>
<?php else: ?>
<section class="qhr-hero<?= $variantClass ?> <?= $this->e($extraClass) ?>" role="region" aria-label="Hero section">
  <div class="qhr-hero-container">
    <div class="qhr-hero-content">
      <?= $eyebrow ?>
      <?php if (!empty($title)): ?><h1 class="qhr-hero-title"><?= $this->e($title) ?></h1><?php endif; ?>
      <?php if (!empty($lead)): ?><p class="qhr-hero-lead"><?= $this->e($lead) ?></p><?php endif; ?>
      <?php if (!empty($actions)): ?><div class="qhr-hero-actions"><?= $actions ?></div><?php endif; ?>
    </div>
    <?php if (!empty($art)): ?><div class="qhr-hero-art"><?= $art ?></div><?php endif; ?>
  </div>
</section>
<?php endif; ?>
