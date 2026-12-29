<?php
$title = $title ?? '';
$body = $body ?? '';
$footer = $footer ?? '';
?>
<aside class="qhr-inspector-panel" aria-label="Inspector panel">
  <?php if (!empty($title)): ?><div class="qhr-inspector-panel__header"><h2 class="qhr-inspector-panel__title"><?= $this->e($title) ?></h2></div><?php endif; ?>
  <div class="qhr-inspector-panel__body"><?= $body ?></div>
  <?php if (!empty($footer)): ?><div class="qhr-inspector-panel__footer"><?= $footer ?></div><?php endif; ?>
</aside>
