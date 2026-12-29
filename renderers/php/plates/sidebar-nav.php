<?php
$brand = $brand ?? '';
$groups = $groups ?? [];
$footer = $footer ?? '';
?>
<nav class="qhr-sidebar-nav" aria-label="Workspace navigation">
  <?php if (!empty($brand)): ?><div class="qhr-sidebar-nav__brand"><?= $brand ?></div><?php endif; ?>
  <?php foreach ($groups as $group): ?>
    <div class="qhr-sidebar-nav__group">
      <?php if (!empty($group['label'])): ?><div class="qhr-sidebar-nav__label"><?= $this->e($group['label']) ?></div><?php endif; ?>
      <ul class="qhr-sidebar-nav__list">
        <?php foreach ($group['items'] ?? [] as $item): ?>
          <li>
            <a href="<?= $this->e($item['href'] ?? '#') ?>" class="qhr-sidebar-nav__item<?= !empty($item['active']) ? ' is-active' : '' ?>" <?= !empty($item['active']) ? 'aria-current="page"' : '' ?>>
              <span><?= $this->e($item['label'] ?? '') ?></span>
              <?= $item['badge'] ?? '' ?>
            </a>
          </li>
        <?php endforeach; ?>
      </ul>
    </div>
  <?php endforeach; ?>
  <?php if (!empty($footer)): ?><div class="qhr-sidebar-nav__footer"><?= $footer ?></div><?php endif; ?>
</nav>
