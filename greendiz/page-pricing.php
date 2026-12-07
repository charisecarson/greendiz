<?php
/**
 * Template Name: Страница с прайсом
 * 
 * Выводит блок pricing из главной страницы внутри шаблона страницы
 */

get_header();

// ── Получаем данные с главной страницы ──
$front_page_id = (get_option('show_on_front') === 'page') ? get_option('page_on_front') : 0;

$pricing_items = [];
if ($front_page_id && function_exists('get_field')) {
    $pricing_items = get_field('price', $front_page_id);
}

$popup_data = [];
if ($pricing_items) {
    foreach ($pricing_items as $i => $item) {
        $usluga   = $item['usluga']   ?? '';
        $sroki    = $item['sroki']    ?? '';
        $stoimost = $item['stoimost'] ?? '';
        $content  = $item['v_stoimost_raboty_vhodit'] ?? '';
        $primery  = $item['primery_sajtov'] ?? '';

        $popup_content = '';
        if (strpos($content, 'В стоимость') === false && strpos($content, 'входит') === false && !empty($content)) {
            $popup_content .= '<p><strong>В стоимость включено:</strong></p>';
        }
        $popup_content .= $content;

        $popup_data[$i] = [
            'title'   => $usluga,
            'time'    => $sroki,
            'price'   => $stoimost,
            'content' => $popup_content,
            'primery' => $primery,
        ];
    }
}

$audit_acf_content = ($front_page_id && function_exists('get_field')) ? get_field('audit', $front_page_id) : '';
$audit_cost        = ($front_page_id && function_exists('get_field')) ? get_field('audit_cost', $front_page_id) : '';

$popup_data['audit'] = [
    'title'   => 'Аудит сайта',
    'time'    => '3–5 дней',
    'price'   => $audit_cost ?: '5 000₽',
    'content' => $audit_acf_content ?: '',
    'primery' => '',
];
?>

<main class="site-main site-main--article site-main--page">
    <?php while (have_posts()) : the_post(); ?>
    <article class="article" id="page-<?php the_ID(); ?>">

        <!-- Шапка -->
        <header class="article__header">
            <div class="container">
                <?php if (function_exists('yoast_breadcrumb')) : ?>
                    <nav class="breadcrumbs">
                        <?php yoast_breadcrumb('', ''); ?>
                    </nav>
                <?php endif; ?>
                <h1 class="article__title"><?php the_title(); ?></h1>
            </div>
        </header>

        <!-- Контент + сайдбар -->
        <div class="article__body container">
            <div class="article__main">

                <!-- ═══ Pricing Block (данные с главной) ═══ -->
                <div class="article__content">
                    <section class="main_section pricing" id="pricing" aria-label="Стоимость">
                        <div class="container">

                            <div class="section_head pricing__head">
                                <div class="section_head__left">
                                    <div class="section_tag"><span>[</span> ориентировочный прайс <span>]</span></div>
                                    <h2 class="section_title">Стоимость</h2>
                                </div>
                                <div class="section_head__right">
                                    <p>Итоговая стоимость рассчитывается индивидуально, зависит от количества уникальных блоков и страниц, необходимость интеграций (платёжные системы, CRM, формы), а также формат контента: текст, видео, анимация, интерактив.</p>
                                </div>
                            </div>

                            <div class="pricing__grid">
                                <?php if ($pricing_items) : ?>
                                    <?php foreach ($pricing_items as $index => $item) :
                                        $class    = ($index < 2) ? 'pricing-card--large' : 'pricing-card--medium';
                                        $usluga   = $item['usluga']   ?? '';
                                        $sroki    = $item['sroki']    ?? '';
                                        $stoimost = $item['stoimost'] ?? '';
                                        $opisanie = $item['opisanie'] ?? '';
                                        $primery  = $item['primery'] ?? '';
                                    ?>
                                    <article class="pricing-card <?php echo esc_attr($class); ?>" data-popup="<?php echo esc_attr($index); ?>">
                                        <div class="pricing-card__header">
                                            <h3 class="pricing-card__name"><?php echo esc_html($usluga); ?></h3>
                                            <span class="pricing-card__time"><?php echo esc_html($sroki); ?></span>
                                        </div>
                                        <div class="pricing-card__body">
                                            <?php if ($primery) : ?>
                                                <div class="pricing-card__primery"><?php echo wp_kses_post($primery); ?></div>
                                            <?php endif; ?>
                                            <?php if ($opisanie) : ?>
                                                <div class="pricing-card__desc"><?php echo wp_kses_post($opisanie); ?></div>
                                            <?php endif; ?>
                                        </div>
                                        <div class="pricing-card__footer">
                                            <span class="pricing-card__price"><?php echo esc_html($stoimost); ?></span>
                                            <button type="button" class="pricing-card__link cursor-hover" data-popup-trigger="<?php echo esc_attr($index); ?>">Что входит в стоимость</button>
                                        </div>
                                    </article>
                                    <?php endforeach; ?>
                                <?php endif; ?>

                                <div class="pricing__extras">
                                    <div class="pricing__extra-item" data-popup="audit">
                                        <span class="pricing-card__name pricing__extra-name">Аудит сайта</span>
                                        <div class="pricing__extra-row">
                                            <span class="pricing-card__price pricing__extra-price"><?php echo esc_html($audit_cost); ?></span>
                                            <button type="button" class="pricing__extra-link cursor-hover" data-popup-trigger="audit">Подробнее</button>
                                        </div>
                                    </div>
                                    <a href="https://greendiz.ru/blog/obshhaya-informacziya/faq/" target="_blank" rel="noopener noreferrer" class="pricing__extra-btn pricing__extra-btn--arrow cursor-hover">
                                        <span>Подробнее о ценах</span>
                                        <span class="pricing__extra-arrow" aria-hidden="true">
                                            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="4" y1="12" x2="12" y2="4"/><polyline points="12 8 12 4 8 4"/></svg>
                                        </span>
                                    </a>
                                </div>
                            </div>

                            <div class="pricing__cta">
                                <p class="pricing__cta-text">Запутались в ценах и типах сайтов? <span>Давайте обсудим — <br>это бесплатно.</span></p>
                                <a href="#contact" class="pricing__cta-btn cursor-hover">обсудить сайт</a>
                            </div>
                        </div>
                    </section>

                    <!-- Popup -->
                    <div class="pricing-popup" id="pricing-popup" aria-hidden="true">
                        <div class="pricing-popup__overlay" data-popup-close></div>
                        <div class="pricing-popup__content">
                            <button class="pricing-popup__close cursor-hover" type="button" data-popup-close aria-label="Закрыть">
                                <div class="round">
                                    <span></span>
                                    <span></span>
                                </div>
                            </button>

                            <div class="pricing-popup__header">
                                <h3 class="pricing-popup__title" id="popup-title"></h3>
                                <div class="pricing-popup__meta">
                                    <span class="pricing-popup__time" id="popup-time"></span>
                                    <span class="pricing-popup__price" id="popup-price"></span>
                                </div>
                            </div>

                            <div class="pricing-popup__body" id="popup-body"></div>

                            <div class="pricing-popup__footer">
                                <a href="#" class="button pricing-popup__btn pricing-popup__btn--outline" id="popup-examples" target="_blank" rel="noopener noreferrer">Примеры сайтов</a>
                                <a href="#contact" class="button pricing-popup__btn pricing-popup__btn--primary" id="popup-cta" data-popup-close>Обсудить такой сайт</a>
                            </div>
                        </div>
                    </div>
                </div>
                <!-- ═══ /Pricing Block ═══ -->

                <?php get_template_part('template-parts/article-cta'); ?>

            </div>

            <?php get_template_part('template-parts/article-sidebar'); ?>
        </div>

    </article>
    <?php endwhile; ?>
</main>

<!-- Pricing Popup Data & Logic -->
<script>
var pricingPopupData = <?php echo json_encode($popup_data, JSON_UNESCAPED_UNICODE); ?>;
var popupKeys = Object.keys(pricingPopupData);
var currentPopupIndex = 0;

(function($) {
    var $popup = $('#pricing-popup');
    var $popupTitle = $('#popup-title');
    var $popupTime  = $('#popup-time');
    var $popupPrice = $('#popup-price');
    var $popupBody  = $('#popup-body');
    var $popupExamples = $('#popup-examples');
    var $popupCta = $('#popup-cta');
    var closeTimeout;

    if (!$popup.length || typeof pricingPopupData === 'undefined') return;

    function getScrollbarWidth() {
        return window.innerWidth - document.documentElement.clientWidth;
    }

    function openPopup(key) {
        clearTimeout(closeTimeout);
        var data = pricingPopupData[key];
        if (!data) return;

        currentPopupIndex = popupKeys.indexOf(key);
        if (currentPopupIndex === -1) currentPopupIndex = 0;

        $popupTitle.text(data.title);
        $popupTime.text(data.time);
        $popupPrice.text(data.price);
        $popupBody.html(data.content);

        if (data.primery) {
            $popupExamples.attr('href', data.primery).css('display', 'inline-flex');
        } else {
            $popupExamples.hide();
        }

        if (key === 'audit') {
            $popupCta.text('Заказать аудит');
        } else {
            $popupCta.text('Обсудить такой сайт');
        }

        var scrollWidth = getScrollbarWidth();
        $('body').addClass('popup-is-open').css({
            'overflow': 'hidden',
            'padding-right': scrollWidth > 0 ? scrollWidth + 'px' : ''
        });
        $popup.addClass('is-open').attr('aria-hidden', 'false');
    }

    function closePopup() {
        $popup.removeClass('is-open').attr('aria-hidden', 'true');
        closeTimeout = setTimeout(function() {
            if (!$popup.hasClass('is-open')) {
                $('body').removeClass('popup-is-open').css({
                    'overflow': '',
                    'padding-right': ''
                });
            }
        }, 300);
    }

    $(document).on('click', '[data-popup-trigger]', function () {
        var key = $(this).data('popup-trigger').toString();
        openPopup(key);
    });

    $(document).on('click', '[data-popup-close]', function () {
        closePopup();
    });

    $(document).on('keydown', function (e) {
        if (e.key === 'Escape' && $popup.hasClass('is-open')) {
            closePopup();
        }
    });

    $popup.on('click', function (e) {
        if ($(e.target).is('.pricing-popup__overlay')) {
            closePopup();
        }
    });

    var touchStartX = 0;
    $popup.on('touchstart', function(e) {
        touchStartX = e.changedTouches[0].screenX;
    });
    $popup.on('touchend', function(e) {
        var touchEndX = e.changedTouches[0].screenX;
        if (touchEndX < touchStartX - 50) {
            closePopup();
        }
    });

})(jQuery);
</script>

<!-- Table wrap + FAQ (из page.php) -->
<script>
jQuery(function($) {
    $('.article__text table, .article__content table').each(function() {
        $(this).wrap('<div class="table-responsive"></div>');
    });
});

(function($) {
    'use strict';
    $(document).ready(function() {
        $('.article_faq_question').on('click', function() {
            var $btn = $(this);
            var $answer = $btn.next('.article_faq_answer');
            var isOpen = $answer.is(':visible');

            $btn.attr('aria-expanded', !isOpen);
            $answer.slideToggle(250);

            var $icon = $btn.find('.article_faq_icon');
            if ($icon.length) {
                $icon.toggleClass('article_faq_icon--open');
            }
        });
    });
})(jQuery);
</script>

<?php get_footer(); ?>