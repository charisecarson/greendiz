<?php
// Стенд для проверки шаблона вне WordPress. Запуск: php -S 127.0.0.1:8099 -t . ; открыть /case/tools/stand.php
$T = '/greendiz';
function get_template_directory_uri() { global $T; return $T; }
function get_field($k) { return $k === 'shablon_stranicy' ? 'vdoh' : null; }
function get_header() { global $T; ?><!DOCTYPE html><html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="stylesheet" href="<?= $T ?>/style.css"><link rel="stylesheet" href="<?= $T ?>/css/portfolio.css"><link rel="stylesheet" href="<?= $T ?>/css/single/vdoh.css"></head>
<body class="single-portfolio"><header class="site-header site-header--dark"><div class="container"><img src="<?= $T ?>/img/logo.svg" alt="Greendiz" width="120" height="40"></div></header><?php }
function esc_url($u) { return htmlspecialchars($u, ENT_QUOTES); }
function esc_attr($u) { return htmlspecialchars($u, ENT_QUOTES); }
function esc_html($u) { return htmlspecialchars($u, ENT_QUOTES); }
function is_singular() { return true; }
$GLOBALS['did'] = 0;
function did_action($n) { return $GLOBALS['did']; }
get_header(); $GLOBALS['did'] = 1;
include __DIR__ . '/../../greendiz/template-parts/portfolio/portfolio-vdoh.php';
?><footer style="background:#212121;color:#fff;padding:24px">footer</footer><script src="<?= $T ?>/js/vdoh.js"></script></body></html>
