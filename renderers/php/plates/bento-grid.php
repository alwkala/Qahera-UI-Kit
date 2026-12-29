<?php
$content = $content ?? '';
$label = $label ?? 'Dashboard grid';
?>
<section class="qhr-bento-grid" role="region" aria-label="<?= $this->e($label) ?>"><?= $content ?></section>
