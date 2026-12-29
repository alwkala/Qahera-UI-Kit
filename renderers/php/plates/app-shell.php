<?php
$sidebar = $sidebar ?? '';
$header = $header ?? '';
$inspector = $inspector ?? '';
$content = $content ?? '';
$collapsed = !empty($collapsed);
$classes = 'qhr-app-shell' . (!empty($inspector) ? ' qhr-app-shell--with-inspector' : '') . ($collapsed ? ' qhr-app-shell--collapsed' : '');
?>
<div class="<?= $classes ?>">
  <?php if (!empty($sidebar)): ?><div class="qhr-app-shell__sidebar"><?= $sidebar ?></div><?php endif; ?>
  <?php if (!empty($header)): ?><header class="qhr-app-shell__header"><?= $header ?></header><?php endif; ?>
  <main class="qhr-app-shell__main"><?= $content ?></main>
  <?php if (!empty($inspector)): ?><div class="qhr-app-shell__inspector"><?= $inspector ?></div><?php endif; ?>
</div>
