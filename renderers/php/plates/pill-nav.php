<?php
$items = $items ?? [];
?>
<nav class="qhr-pill-nav" aria-label="View switcher">
  <?php foreach ($items as $item): ?>
    <a href="<?= $this->e($item['href'] ?? '#') ?>" class="qhr-pill-nav__item<?= !empty($item['active']) ? ' is-active' : '' ?>" <?= !empty($item['active']) ? 'aria-current="page"' : '' ?>><?= $this->e($item['label'] ?? '') ?></a>
  <?php endforeach; ?>
</nav>
