<?php
$pricing_items = get_field('price');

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

// Данные аудита: content берём из ACF-поля audit (WYSIWYG)
$audit_acf_content = get_field('audit');
$audit_cost = get_field('audit_cost');

$popup_data['audit'] = [
    'title'   => 'Аудит сайта',
    'time'    => '3–5 дней',
    'price'   => $audit_cost ?: '5 000₽',
    'content' => $audit_acf_content ?: '',
    'primery' => '',
];
?>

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
                    $primery = $item['primery'] ?? '';
                ?>
                    <article class="pricing-card <?php echo esc_attr($class); ?>" data-popup="<?php echo esc_attr($index); ?>">
                        <div class="pricing-card__main">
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
                        </div>

                        <div class="pricing-card__mobile-details">
                            <?php if (!empty($popup_data[$index]['content'])) : ?>
                                <div class="pricing-popup__body"><?php echo wp_kses_post($popup_data[$index]['content']); ?></div>
                            <?php endif; ?>
                            <?php if (!empty($popup_data[$index]['primery'])) : ?>
                                <a href="<?php echo esc_url($popup_data[$index]['primery']); ?>" target="_blank" rel="noopener noreferrer" class="button pricing-popup__btn pricing-popup__btn--outline">Примеры сайтов</a>
                            <?php endif; ?>
                            <a href="#contact" class="button pricing-popup__btn pricing-popup__btn--primary mobile-details-close">Обсудить такой сайт</a>
                            <div class="css-barcode"></div>
                        </div>

                    </article>
                <?php endforeach; ?>
            <?php endif; ?>

            <div class="pricing__extras">
                <div class="pricing__extra-item" data-popup="audit">
                    <div class="pricing__extra__main">
                        <span class="pricing-card__name pricing__extra-name">Аудит сайта</span>
                        <div class="pricing__extra-row">
                            <span class="pricing-card__price pricing__extra-price"><?php echo esc_html($audit_cost); ?></span>
                            <button type="button" class="pricing__extra-link cursor-hover" data-popup-trigger="audit">Подробнее</button>
                        </div>
                    </div>


                    <div class="pricing-card__mobile-details">
                        <?php if (!empty($popup_data['audit']['content'])) : ?>
                            <div class="pricing-popup__body"><?php echo wp_kses_post($popup_data['audit']['content']); ?></div>
                        <?php endif; ?>
                        <a href="#contact" class="button pricing-popup__btn pricing-popup__btn--primary mobile-details-close">Заказать аудит</a>
                    </div>
                </div>
                <a href="https://greendiz.ru/blog/obshhaya-informacziya/faq/" target="_blank" rel="noopener noreferrer" class="pricing__extra-btn pricing__extra-btn--arrow cursor-hover">
                    <span>Подробнее о ценах</span>
                    <span class="pricing__extra-arrow" aria-hidden="true">
                        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                            <line x1="4" y1="12" x2="12" y2="4" />
                            <polyline points="12 8 12 4 8 4" />
                        </svg>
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

<script>
    var pricingPopupData = <?php echo json_encode($popup_data, JSON_UNESCAPED_UNICODE); ?>;
    var popupKeys = Object.keys(pricingPopupData);
    var currentPopupIndex = 0;

    (function($) {
        var $popup = $('#pricing-popup');
        var $popupTitle = $('#popup-title');
        var $popupTime = $('#popup-time');
        var $popupPrice = $('#popup-price');
        var $popupBody = $('#popup-body');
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

        // Функция сброса текста кнопок на исходные значения
        function resetMobilePopupTexts() {
            $('[data-popup-trigger]').each(function() {
                var $btn = $(this);
                var original = $btn.data('original-text');
                if (original) {
                    $btn.text(original);
                }
            });
        }

        // Закрыть все мобильные блоки и сбросить тексты
        function closeAllMobileDetails() {
            $('.pricing-card__mobile-details').slideUp(300);
            resetMobilePopupTexts();
        }

        // Обработчик клика по триггерам (кнопкам "Что входит в стоимость" и "Подробнее")
        $(document).on('click', '[data-popup-trigger]', function(e) {
            if (window.innerWidth <= 768) {
                e.preventDefault();
                var $trigger = $(this);

                // Сохраняем исходный текст при первом использовании
                if (!$trigger.data('original-text')) {
                    $trigger.data('original-text', $trigger.text());
                }

                var $card = $trigger.closest('.pricing-card, .pricing__extra-item');
                if (!$card.length) return;
                var $details = $card.find('.pricing-card__mobile-details');
                if (!$details.length) return;

                var wasVisible = $details.is(':visible');

                // Закрываем все блоки и сбрасываем тексты
                closeAllMobileDetails();

                if (!wasVisible) {
                    // Открываем целевой блок и меняем текст кнопки
                    $details.slideDown(300);
                    $trigger.text('Свернуть');
                }
            } else {
                var key = $(this).data('popup-trigger').toString();
                openPopup(key);
            }
        });

        // Обработчик закрытия по кнопке внутри блока (например, "Обсудить такой сайт")
        $(document).on('click', '.mobile-details-close', function() {
            closeAllMobileDetails();
        });

        // Десктопный попап: закрытие по оверлею, крестику, Escape и свайпу
        $(document).on('click', '[data-popup-close]', function() {
            closePopup();
        });

        $(document).on('keydown', function(e) {
            if (e.key === 'Escape' && $popup.hasClass('is-open')) {
                closePopup();
            }
        });

        $popup.on('click', function(e) {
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

        // При ресайзе на десктоп скрываем мобильные блоки и сбрасываем тексты
        $(window).on('resize', function() {
            if (window.innerWidth > 768) {
                $('.pricing-card__mobile-details').hide();
                resetMobilePopupTexts();
            }
        });

    })(jQuery);
</script>