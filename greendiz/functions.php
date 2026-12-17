<?php
if (!defined('ABSPATH')) {
    exit;
}

define('GREENDIZ_VERSION', '1.4');

add_action('after_setup_theme', function () {
    load_theme_textdomain('greendiz', get_template_directory() . '/languages');
    add_theme_support('post-thumbnails');
    add_theme_support('title-tag');
    add_theme_support('html5', array(
        'search-form',
        'comment-form',
        'comment-list',
        'gallery',
        'caption',
        'script',
        'style'
    ));
    register_nav_menus(array(
        'primary' => __('Primary Menu', 'greendiz')
    ));
});

add_filter('use_block_editor_for_post', '__return_false', 10);
add_filter('use_block_editor_for_post_type', '__return_false', 10);


/**
 * Проверяет, что текущая страница использует шаблон page-vibe.php.
 * Работает надёжно (не зависит от того, когда именно вызвана).
 */
function greendiz_is_vibe_landing() {
    if (!is_page()) {
        return false;
    }

    $post_id = get_queried_object_id();
    if (!$post_id) {
        return false;
    }

    return get_page_template_slug($post_id) === 'page-vibe.php';
}


add_action('wp_enqueue_scripts', function () {

    // ==========================================================
    // Вайб-лендинг (page-vibe.php) — грузим ТОЛЬКО свои ассеты.
    // Все остальные стили и скрипты темы на этой странице отключены.
    // ==========================================================
    if (greendiz_is_vibe_landing()) {
        wp_enqueue_style(
            'greendiz-vibe-landing',
            get_template_directory_uri() . '/css/vibe_landing.css',
            array(),
            GREENDIZ_VERSION
        );

        wp_enqueue_script(
            'greendiz-vibe-landing',
            get_template_directory_uri() . '/js/vibe_landing.js',
            array(),
            GREENDIZ_VERSION,
            true
        );

        wp_enqueue_script(
            'greendiz-cookie-consent',
            get_template_directory_uri() . '/js/cookie-consent.js',
            array(),
            GREENDIZ_VERSION,
            true
        );

        return;
    }

    // ===== Базовые стили, нужны везде =====
    wp_enqueue_style(
        'greendiz-style',
        get_stylesheet_uri(),
        array(),
        GREENDIZ_VERSION
    );
    wp_enqueue_style(
        'icomoon',
        get_template_directory_uri() . '/fonts/icomoon/style.css',
        array(),
        GREENDIZ_VERSION
    );

    // ===== Slick Slider  =====
    if (is_front_page()) {
        wp_enqueue_style(
            'slick-css',
            get_template_directory_uri() . '/css/slick.css',
            array(),
            '1.8.1'
        );
        wp_enqueue_script(
            'slick-js',
            get_template_directory_uri() . '/js/slick.js',
            array('jquery'),
            '1.8.1',
            true
        );
    }

    // ===== portfolio.css =====
    if (is_singular('portfolio') || is_post_type_archive('portfolio') || is_page_template('template-parts/portfolio/portfolio-*.php')) {
        wp_enqueue_style(
            'greendiz-portfolio',
            get_template_directory_uri() . '/css/portfolio.css',
            array('greendiz-style'),
            GREENDIZ_VERSION
        );
    }

    // ===== main.css =====
    if (is_page_template('page-front.php')) {
        wp_enqueue_style(
            'greendiz-main',
            get_template_directory_uri() . '/css/main.css',
            array('greendiz-style'),
            GREENDIZ_VERSION
        );
    }

    // ===== contacts.css =====
    if (is_page('contacts') || is_page_template('page-contacts.php')) {
        wp_enqueue_style(
            'greendiz-contacts',
            get_template_directory_uri() . '/css/contacts.css',
            array('greendiz-style'),
            GREENDIZ_VERSION
        );
    }

    // ===== blog.css =====
    if (is_single() || is_archive() || is_home() || is_search() || ( is_page() && ! is_page_template() && ! is_page('contacts') )) {
        wp_enqueue_style(
            'greendiz-blog',
            get_template_directory_uri() . '/css/blog.css',
            array('greendiz-style'),
            GREENDIZ_VERSION
        );
    }

    // ===== Основной JS =====
    wp_enqueue_script(
        'greendiz-main',
        get_template_directory_uri() . '/js/main.js',
        array('jquery'),
        GREENDIZ_VERSION,
        true
    );

    // ===== Cookie Consent + Opt-in Yandex.Metrika =====
    wp_enqueue_script(
        'greendiz-cookie-consent',
        get_template_directory_uri() . '/js/cookie-consent.js',
        array(),
        GREENDIZ_VERSION,
        true
    );


});


/**
 * Cookie consent banner
 */
function my_cookie_notice() {
    ?>
    <div id="cookie-notice" class="cookie-notice" role="region" aria-label="Уведомление о cookie" hidden>
        <p class="cookie-notice__text">Сайт использует cookie и Яндекс.Метрику</p>
        <p class="cookie-notice__links">
            <a href="<?php echo esc_url(home_url('/analytics-consent/')); ?>" target="_blank" rel="noopener noreferrer">Согласие</a>
            <span aria-hidden="true"> · </span>
            <a href="<?php echo esc_url(home_url('/privacy-policy/')); ?>" target="_blank" rel="noopener noreferrer">Политика</a>
        </p>
        <div class="cookie-notice__actions">
            <button type="button" id="cookie-notice-accept" class="cookie-notice__btn cookie-notice__btn--accept">Принять</button>
            <button type="button" id="cookie-notice-reject" class="cookie-notice__btn cookie-notice__btn--reject">Отказаться</button>
        </div>
    </div>
    <?php
}
add_action( 'wp_footer', 'my_cookie_notice' );




// Убираем префиксы типа "Рубрика:", "Метка:" и т.п. из заголовков архивов
add_filter( 'get_the_archive_title', function( $title ) {
    // Удаляем всё до двоеточия и пробела
    return preg_replace( '~^[^:]+: ~', '', $title );
} );




/**
 * ============================================================
 * GreenDiz — Global SEO, GEO, Author & Dynamic OG Image
 * ============================================================
 */

/**
 * 1. Глобальные метатеги: GEO, авторство, rel="me", Schema.org Person
 *    Выводятся на ВСЕХ страницах сайта. Приоритет 5 — раньше Yoast.
 */
add_action('wp_footer', 'greendiz_global_seo_meta', 5);

function greendiz_global_seo_meta()
{
    // Контакты с главной страницы (ACF)
    $phone    = get_field('phone', get_option('page_on_front'));
    $telegram = get_field('telegram', get_option('page_on_front'));
    $email    = get_field('email', get_option('page_on_front'));
    $behance  = get_field('behance', get_option('page_on_front'));
    $dribbble = get_field('dribbble', get_option('page_on_front'));
    $vk       = get_field('vk', get_option('page_on_front'));
    $max      = get_field('max', get_option('page_on_front')); // может быть URL

    // Ссылки для rel="me" и sameAs
    $socials = array_values(array_filter([
        'https://greendiz.ru',
        $vk,
        $telegram,
        $behance,
        $dribbble,
        (filter_var($max, FILTER_VALIDATE_URL) ? $max : ''),
    ]));

    $geo_placename = 'Королёв, Московская область, Россия';

    echo "\n<!-- GreenDiz Global SEO -->\n";

    /* ---- GEO ---- */
    echo '<meta name="geo.placename" content="' . esc_attr($geo_placename) . '" />' . "\n";
    echo '<meta name="geo.region"    content="RU-MOS" />' . "\n";
    echo '<meta name="geo.position"  content="55.9167;37.8667" />' . "\n";
    echo '<meta name="ICBM"          content="55.9167, 37.8667" />' . "\n";

    /* ---- Авторство ---- */
    echo '<meta name="author"    content="Анастасия Гриндиз" />' . "\n";
    echo '<meta name="designer"  content="Анастасия Гриндиз, GreenDiz" />' . "\n";
    echo '<meta name="copyright" content="Анастасия Гриндиз, GreenDiz" />' . "\n";
    if ($email) {
        echo '<meta name="reply-to" content="' . esc_attr($email) . '" />' . "\n";
    }
    echo '<link rel="author" href="https://greendiz.ru" />' . "\n";

    /* ---- rel="me" — привязка соцсетей к сайту (E-E-A-T) ---- */
    foreach ($socials as $link) {
        echo '<link rel="me" href="' . esc_url($link) . '" />' . "\n";
    }

    /* ---- Schema.org Person (веб-дизайнер) ---- */
    $schema_person = [
        '@context'      => 'https://schema.org',
        '@type'         => 'Person',
        '@id'           => 'https://greendiz.ru/#/schema/person/webdesigner',
        'name'          => 'Анастасия Гриндиз',
        'alternateName' => 'GreenDiz',
        'jobTitle'      => 'UI/UX-дизайнер, frontend-разработчик',
        'url'           => 'https://greendiz.ru',
        'email'         => $email ?: null,
        'telephone'     => $phone ?: null,
        'address'       => [
            '@type'           => 'PostalAddress',
            'addressLocality' => 'Королёв',
            'addressRegion'   => 'Московская область',
            'addressCountry'  => 'RU'
        ],
        'sameAs'        => $socials,
        'worksFor'      => [
            '@type' => 'Organization',
            'name'  => 'GreenDiz',
            'url'   => 'https://greendiz.ru'
        ]
    ];

    // Убираем пустые ключи
    $schema_person = array_filter($schema_person, function ($v) {
        return $v !== null;
    });

    echo '<script type="application/ld+json">'
        . wp_json_encode($schema_person, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES)
        . '</script>' . "\n";

    echo "<!-- /GreenDiz Global SEO -->\n";
}




/**
 * 3. OG-автор и рубрика для одиночных записей (single post / page / portfolio)
 *    Выводится только на страницах отдельных работ/статей.
 */
add_action('wp_head', 'greendiz_article_og_meta', 6);

function greendiz_article_og_meta()
{
    if (!is_singular()) {
        return;
    }

    $post_type = get_post_type();
    $section   = 'Портфолио'; // по умолчанию

    $map = [
        'portfolio' => 'Портфолио',
        'post'      => 'Блог',
        'page'      => 'Услуги',
    ];
    $section = isset($map[$post_type]) ? $map[$post_type] : 'Статья';


    echo '<meta property="article:author"  content="Анастасия Гриндиз" />' . "\n";
    echo '<meta property="article:section" content="' . esc_attr($section) . '" />' . "\n";
}








/**
 * Подключает стили для одиночного портфолио на основе значения ACF-поля "shablon_stranicy".
 * Файл стилей ищется в /css/single/{shablon_stranicy}.css.
 * Если поле не заполнено или файл отсутствует — стиль не подключается.
 */
function portfolio_single_enqueue_styles()
{
    // Работаем только на странице одиночного портфолио
    if (! is_singular('portfolio')) {
        return;
    }

    // Убедимся, что ACF активно
    if (! function_exists('get_field')) {
        return;
    }

    $template = get_field('shablon_stranicy');
    if (empty($template)) {
        return;
    }

    $template_slug = sanitize_file_name($template);
    $css_relative  = '/css/single/' . $template_slug . '.css';
    $css_full_path = get_template_directory() . $css_relative;

    // Подключаем файл, только если он существует
    if (file_exists($css_full_path)) {
        wp_enqueue_style(
            'portfolio-single-' . $template_slug,
            get_template_directory_uri() . $css_relative,
            array('greendiz-style', 'greendiz-portfolio'), // зависимости
            filemtime($css_full_path) // версия по времени изменения файла
        );
    }
}
add_action('wp_enqueue_scripts', 'portfolio_single_enqueue_styles');


/**
 * Скрипт кейса «Вдох с котом» — только для этого шаблона.
 */
add_action('wp_enqueue_scripts', function () {
    if (! is_singular('portfolio') || ! function_exists('get_field') || get_field('shablon_stranicy') !== 'vdoh') {
        return;
    }
    $rel  = '/js/vdoh.js';
    $path = get_template_directory() . $rel;
    if (file_exists($path)) {
        wp_enqueue_script('portfolio-vdoh', get_template_directory_uri() . $rel, array(), filemtime($path), true);
    }
});
