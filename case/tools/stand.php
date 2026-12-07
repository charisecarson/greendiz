<?php
// Стенд для проверки шаблона вне WordPress. Запуск: php -S 127.0.0.1:8099 -t . ; открыть /case/tools/stand.php
$T = '/greendiz';
function get_template_directory_uri() { global $T; return $T; }
function get_field($k) { return $k === 'shablon_stranicy' ? 'vdoh' : null; }
$GLOBALS['mock_tags'] = array('UX/UI', 'иллюстрация', 'PWA', 'mobile first', 'ментальное здоровье');
$GLOBALS['mock_tag_i'] = -1;
function have_rows($k) {
    if ($k !== 'tegi') return false;
    return ($GLOBALS['mock_tag_i'] + 1) < count($GLOBALS['mock_tags']);
}
function the_row() { $GLOBALS['mock_tag_i']++; }
function get_sub_field($k) { return $k === 'item' ? $GLOBALS['mock_tags'][$GLOBALS['mock_tag_i']] : ''; }
function yoast_breadcrumb($b = '', $a = '') {
    echo '<span><span><a href="#">Главная</a></span> <div>—</div> <span><a href="#">Портфолио</a></span> <div>—</div> <span class="breadcrumb_last"><strong>Вдох с котом</strong></span></span>';
}
function get_header() { global $T; ?><!DOCTYPE html><html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="stylesheet" href="<?= $T ?>/style.css"><link rel="stylesheet" href="<?= $T ?>/css/portfolio.css"><link rel="stylesheet" href="<?= $T ?>/css/blog.css"><link rel="stylesheet" href="<?= $T ?>/css/single/vdoh.css"></head>
<body class="single single-portfolio wp-theme-greendiz">
<header class="site-header site-header--dark" id="site-header">
    <div class="container">
        <div class="site-header__inner">
            <a href="#" class="site-header__logo" aria-label="Greendiz — на главную"><img src="<?= $T ?>/img/logo.svg" alt="Greendiz" width="120" height="40"></a>
            <div class="site-header__status"><span class="site-header__status-dot" aria-hidden="true"></span><span class="site-header__status-text">Доступна для новых проектов</span></div>
            <div class="site-header__contacts">
                <a href="tel:+79256201037" class="site-header__phone">+7 [925] 620-10-37</a>
                <a href="#" class="site-header__icon" aria-label="Telegram"><img src="<?= $T ?>/img/telegram.svg" alt="" width="20" height="20"></a>
                <a href="#" class="site-header__icon" aria-label="MAX"><img src="<?= $T ?>/img/max.svg" alt="" width="20" height="20"></a>
                <button class="site-header__menu-btn" id="menu-toggle" type="button" aria-label="Открыть меню"><span class="site-header__menu-lines" aria-hidden="true"><span></span><span></span><span></span></span></button>
            </div>
        </div>
    </div>
</header><?php }
function esc_url($u) { return htmlspecialchars($u, ENT_QUOTES); }
function esc_attr($u) { return htmlspecialchars($u, ENT_QUOTES); }
function esc_html($u) { return htmlspecialchars($u, ENT_QUOTES); }
function is_singular() { return true; }
$GLOBALS['did'] = 0;
function did_action($n) { return $GLOBALS['did']; }
get_header(); $GLOBALS['did'] = 1;
include __DIR__ . '/../../greendiz/template-parts/portfolio/portfolio-vdoh.php';
?><footer class="site-footer"><div class="container"><p style="padding:24px 0;margin:0">footer (1400px .container)</p></div></footer><script src="<?= $T ?>/js/vdoh.js"></script></body></html>
