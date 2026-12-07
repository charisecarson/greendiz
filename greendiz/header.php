<!DOCTYPE html>
<html <?php language_attributes(); ?>>

<head>
    <!-- Google tag (gtag.js) -->
    <script async src="https://www.googletagmanager.com/gtag/js?id=G-11KDBN9Z2P"></script>
    <script>
        window.dataLayer = window.dataLayer || [];

        function gtag() {
            dataLayer.push(arguments);
        }
        gtag('js', new Date());

        gtag('config', 'G-11KDBN9Z2P');
    </script>


    <meta name="yandex-verification" content="19120eb690559744" />

    <!-- Yandex.Metrika counter -->
    <script type="text/javascript">
        (function(m, e, t, r, i, k, a) {
            m[i] = m[i] || function() {
                (m[i].a = m[i].a || []).push(arguments)
            };
            m[i].l = 1 * new Date();
            for (var j = 0; j < document.scripts.length; j++) {
                if (document.scripts[j].src === r) {
                    return;
                }
            }
            k = e.createElement(t), a = e.getElementsByTagName(t)[0], k.async = 1, k.src = r, a.parentNode.insertBefore(k, a)
        })(window, document, 'script', 'https://mc.yandex.ru/metrika/tag.js', 'ym');

        ym(21215953, 'init', {
            clickmap: true,
            referrer: document.referrer,
            url: location.href,
            accurateTrackBounce: true,
            trackLinks: true
        });
    </script>
    <noscript>
        <div><img src="https://mc.yandex.ru/watch/21215953" style="position:absolute; left:-9999px;" alt="" /></div>
    </noscript>
    <!-- /Yandex.Metrika counter -->




    <meta charset="<?php bloginfo('charset'); ?>">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <link rel="profile" href="https://gmpg.org/xfn/11">
    <?php wp_head(); ?>
</head>

<body <?php body_class(); ?>>
    <?php get_template_part('template-parts/preloader'); ?>

    <?php
    $header_type = get_field('header_type') ?: 'dark';
    $header_class = 'site-header--' . esc_attr($header_type);

    // Контакты с главной страницы
    $front_page_id = get_option('page_on_front');
    $phone         = get_field('phone', $front_page_id);
    $telegram      = get_field('telegram', $front_page_id);
    $max           = get_field('max', $front_page_id);
    ?>

    <header class="site-header <?php echo $header_class; ?>" id="site-header">
        <div class="container">
            <div class="site-header__inner">

                <!-- Логотип -->
                <a href="<?php echo esc_url(home_url('/')); ?>" class="site-header__logo" aria-label="Greendiz — на главную">
                    <img src="<?php echo get_template_directory_uri(); ?>/img/logo.svg" alt="Greendiz" width="120" height="40">
                </a>

                <!-- Статус -->
                <div class="site-header__status">
                    <span class="site-header__status-dot" aria-hidden="true"></span>
                    <span class="site-header__status-text">Доступна для новых проектов</span>
                </div>

                <!-- Контакты и меню -->
                <div class="site-header__contacts">
                    <?php if ($phone) : ?>
                        <a href="tel:<?php echo esc_attr(preg_replace('/[^\d+]/', '', $phone)); ?>" class="site-header__phone"><?php echo esc_html($phone); ?></a>
                    <?php endif; ?>

                    <?php if ($telegram) : ?>
                        <a href="<?php echo $telegram; ?>" target="_blank" rel="noopener noreferrer" class="site-header__icon" aria-label="Telegram">
                            <img src="<?php echo get_template_directory_uri(); ?>/img/telegram.svg" alt="" width="20" height="20">
                        </a>
                    <?php endif; ?>

                    <?php if ($max) : ?>
                        <a href="<?php echo esc_url($max); ?>" target="_blank" rel="noopener noreferrer" class="site-header__icon" aria-label="MAX">
                            <img src="<?php echo get_template_directory_uri(); ?>/img/max.svg" alt="" width="20" height="20">
                        </a>
                    <?php endif; ?>

                    <button class="site-header__menu-btn cursor-hover" id="menu-toggle" type="button" aria-label="Открыть меню" aria-expanded="false">
                        <span class="site-header__menu-lines" aria-hidden="true">
                            <span></span>
                            <span></span>
                            <span></span>
                        </span>
                    </button>
                </div>

            </div>
        </div>
    </header>

    <!-- Фиксированная кнопка меню при скролле -->
    <button class="site-header__menu-btn site-header__menu-btn--fixed cursor-hover" id="menu-toggle-fixed" type="button" aria-label="Открыть меню" aria-expanded="false">
        <span class="site-header__menu-lines" aria-hidden="true">
            <span></span>
            <span></span>
            <span></span>
        </span>
    </button>

    <!-- Оверлей меню -->
    <div class="menu-overlay" id="menu-overlay" aria-hidden="true">
        <div class="menu-overlay__bg" aria-hidden="true"></div>

        <div class="menu-overlay__content">
            <button class="menu-overlay__close cursor-hover" id="menu-close" type="button" aria-label="Закрыть меню">
                <span></span>
                <span></span>
            </button>

            <nav class="menu-overlay__nav" aria-label="Основная навигация">
                <a href="#about" class="menu-overlay__link">Обо мне</a>
                <a href="<?php echo esc_url(home_url('/portfolio/')); ?>" class="menu-overlay__link">Портфолио</a>
                <a href="<?php echo esc_url(home_url()); ?>#pricing" class="menu-overlay__link">Стоимость</a>
                <a href="<?php echo esc_url(get_permalink(get_option('page_for_posts')) ?: home_url('/blog/')); ?>" class="menu-overlay__link">Полезные статьи</a>
            </nav>

            <div class="menu__contacts">
                <?php if ($phone) : ?>
                    <a href="tel:<?php echo preg_replace('/[^\d+]/', '', $phone); ?>" class="phone">
                        <?php echo esc_html($phone); ?>
                    </a>
                <?php endif; ?>

                <div class="group">
                    <?php if ($telegram) : ?>
                        <a href="<?php echo $telegram; ?>" target="_blank" rel="noopener noreferrer">
                            <span class="site-footer__contact-icon"><span class="icon-tg"></span></span>
                        </a>
                    <?php endif; ?>

                    <?php if ($max) : ?>
                        <a href="<?php echo esc_url($max); ?>" target="_blank" rel="noopener noreferrer">
                            <span class="site-footer__contact-icon"><span class="icon-max"></span></span>
                        </a>
                    <?php endif; ?>

                    <a href="https://greendiz.ru/contacts/" target="_blank" rel="noopener noreferrer" class="link">
                        Все контакты
                    </a>
                </div>
            </div>


        </div>
    </div>