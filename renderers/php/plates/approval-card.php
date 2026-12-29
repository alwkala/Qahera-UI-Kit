<?php
$title = $title ?? '';
$body = $body ?? '';
$meta = $meta ?? '';
$badge = $badge ?? '';
$actions = $actions ?? '';
$tone = $tone ?? 'warning';
?>
<article class="qhr-approval-card" data-tone="<?= $this->e($tone) ?>" aria-label="Approval request">
  <div class="qhr-approval-card__header"><h3 class="qhr-approval-card__title"><?= $this->e($title) ?></h3><?= $badge ?></div>
  <?php if (!empty($body)): ?><div class="qhr-approval-card__body"><?= $body ?></div><?php endif; ?>
  <?php if (!empty($meta)): ?><div class="qhr-approval-card__meta"><?= $this->e($meta) ?></div><?php endif; ?>
  <?php if (!empty($actions)): ?><div class="qhr-approval-card__actions"><?= $actions ?></div><?php endif; ?>
</article>
