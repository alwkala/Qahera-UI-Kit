<?php
$placeholder = $placeholder ?? 'بحث في الأوامر...';
$items = $items ?? [];
?>
<div class="qhr-command-palette" role="dialog" aria-modal="true" aria-label="Command palette" hidden>
  <div class="qhr-command-palette__dialog">
    <input type="text" role="combobox" aria-expanded="true" aria-controls="qhr-command-listbox" class="qhr-command-palette__input" placeholder="<?= $this->e($placeholder) ?>">
    <ul id="qhr-command-listbox" role="listbox" class="qhr-command-palette__list">
      <?php foreach ($items as $idx => $item): ?>
        <li role="option" aria-selected="<?= $idx === 0 ? 'true' : 'false' ?>" class="qhr-command-palette__item">
          <span><?= $this->e($item['label'] ?? '') ?></span>
          <?php if (!empty($item['shortcut'])): ?><kbd class="qhr-kbd"><?= $this->e($item['shortcut']) ?></kbd><?php endif; ?>
        </li>
      <?php endforeach; ?>
    </ul>
    <div class="qhr-command-palette__footer"><span>↑↓ تنقل</span><span>↵ تأكيد</span><span>Esc إغلاق</span></div>
  </div>
</div>
