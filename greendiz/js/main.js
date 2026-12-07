/**
 * Preloader — скрывается после загрузки видимой части (above the fold)
 */
(function () {
    const preloader = document.getElementById('preloader');
    if (!preloader) return;

    const MAX_WAIT = 3000;
    const MIN_DISPLAY = 500;
    const startTime = performance.now();
    let isHidden = false;

    function hidePreloader() {
        if (isHidden) return;
        isHidden = true;

        const elapsed = performance.now() - startTime;
        const remaining = Math.max(0, MIN_DISPLAY - elapsed);

        setTimeout(function () {
            preloader.classList.add('is-hidden');
            setTimeout(function () {
                preloader.remove();
            }, 500);
        }, remaining);
    }

    const fallbackTimer = setTimeout(hidePreloader, MAX_WAIT);

    function isInViewport(el) {
        const rect = el.getBoundingClientRect();
        const vh = window.innerHeight || document.documentElement.clientHeight;
        const vw = window.innerWidth || document.documentElement.clientWidth;
        return rect.top < vh && rect.bottom > 0 && rect.left < vw && rect.right > 0;
    }

    function collectVisibleResourcePromises() {
        const promises = [];

        document.querySelectorAll('img').forEach(function (img) {
            if (isInViewport(img) && !img.complete) {
                promises.push(new Promise(function (resolve) {
                    img.addEventListener('load', resolve, { once: true });
                    img.addEventListener('error', resolve, { once: true });
                }));
            }
        });

        document.querySelectorAll('section, header, footer, .hero, .banner, [class*="bg"]').forEach(function (el) {
            if (!isInViewport(el)) return;
            const style = window.getComputedStyle(el);
            const bgImage = style.backgroundImage;
            if (bgImage && bgImage !== 'none') {
                const urlMatch = bgImage.match(/url\(["']?([^"')]+)["']?\)/g);
                if (urlMatch) {
                    urlMatch.forEach(function (urlStr) {
                        const src = urlStr.replace(/url\(["']?/, '').replace(/["']?\)/, '');
                        const img = new Image();
                        promises.push(new Promise(function (resolve) {
                            img.onload = resolve;
                            img.onerror = resolve;
                            img.src = src;
                        }));
                    });
                }
            }
        });

        document.querySelectorAll('video').forEach(function (video) {
            if (isInViewport(video) && video.readyState < 3) {
                promises.push(new Promise(function (resolve) {
                    video.addEventListener('canplaythrough', resolve, { once: true });
                    video.addEventListener('error', resolve, { once: true });
                }));
            }
        });

        if (document.fonts && document.fonts.ready) {
            promises.push(document.fonts.ready);
        }

        return promises;
    }

    function init() {
        const promises = collectVisibleResourcePromises();

        if (promises.length === 0) {
            clearTimeout(fallbackTimer);
            hidePreloader();
            return;
        }

        Promise.all(promises).then(function () {
            clearTimeout(fallbackTimer);
            hidePreloader();
        });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();


/**
 * Cookie consent banner
 */
(function () {
    var notice = document.getElementById('cookie-notice');
    var acceptButton = document.getElementById('cookie-notice-accept');

    if (localStorage.getItem('cookie_notice_hidden') === '1') {
        if (notice) notice.style.display = 'none';
        return;
    }

    if (acceptButton) {
        acceptButton.addEventListener('click', function () {
            if (notice) notice.style.display = 'none';
            localStorage.setItem('cookie_notice_hidden', '1');
        });
    }
})();



jQuery(document).ready(function ($) {



    // ========== tooltip ==========

    $('.tooltip-container').on('mouseenter', function () {
        var $text = $(this).find('.tooltip-text');

        // 1. Сбрасываем стили перед расчетом
        $text.css({ 'left': '', 'right': '', 'transform': '' });

        // 2. Получаем координаты тултипа и размеры экрана
        var rect = $text[0].getBoundingClientRect();
        var windowWidth = $(window).width();

        // 3. Проверяем выход за ПРАВЫЙ край экрана
        if (rect.right > windowWidth) {
            var overflowRight = rect.right - windowWidth;
            // Сдвигаем тултип влево на величину выхода за экран + мелкий отступ 10px
            $text.css('transform', 'translateX(calc(-50% - ' + (overflowRight + 20) + 'px)) translateY(0)');
        }
        // 4. Проверяем выход за ЛЕВЫЙ край экрана
        else if (rect.left < 0) {
            var overflowLeft = Math.abs(rect.left);
            // Сдвигаем тултип вправо на величину выхода за экран + мелкий отступ 10px
            $text.css('transform', 'translateX(calc(-50% + ' + (overflowLeft + 20) + 'px)) translateY(0)');
        }
    });




    // ========== КАСТОМНЫЙ КУРСОР ==========
    var $cursor = $('<div class="custom-cursor"></div>').appendTo('body');
    var isTouch = window.matchMedia('(pointer: coarse)').matches;

    if (!isTouch) {
        // Движение курсора
        $(document).on('mousemove', function (e) {
            $cursor.css({
                left: e.clientX + 'px',
                top: e.clientY + 'px'
            });
        });

        // Универсальный hover с приоритетом цвета
        $(document).on('mouseenter', '[class*="cursor-hover"]', function () {
            var $el = $(this);

            // Сброс всех модификаторов
            $cursor.removeClass('is-hover is-hover--lime is-hover--blue is-hover--white');

            // Приоритет: конкретный цвет > базовый
            if ($el.hasClass('cursor-hover--lime')) {
                $cursor.addClass('is-hover--lime');
            } else if ($el.hasClass('cursor-hover--blue')) {
                $cursor.addClass('is-hover--blue');
            } else if ($el.hasClass('cursor-hover--white')) {
                $cursor.addClass('is-hover--white');
            } else if ($el.hasClass('cursor-hover')) {
                $cursor.addClass('is-hover');
            }
        }).on('mouseleave', '[class*="cursor-hover"]', function () {
            $cursor.removeClass('is-hover is-hover--lime is-hover--blue is-hover--white');
        });
    } else {
        $cursor.hide();
    }








    (function () {
    var $hero = $('#hero');

    if ($hero.length) {
        var $btn = $('#hero-btn');
        var $btnText = $('#hero-btn-text');
        var $btnIcon = $btn.find('.hero__btn-icon');
        var $title = $('#hero-title');
        var $bubble = $('#hero-bubble');
        var desktopMq = window.matchMedia('(min-width: 769px)');
        var isExpanded = false;

        setTimeout(function () {
            $btn.addClass('is-visible');
        }, 500);

        $btn.on('click', function (e) {
            e.preventDefault();
            e.stopImmediatePropagation();

            if (!desktopMq.matches && !isExpanded) {
                $title.addClass('is-hidden');
                $btnText.text('Подробнее');
                $btnIcon.addClass('is-fading');
                $btn.addClass('second-bg');
                $bubble.addClass('is-visible');
                isExpanded = true;
                e.stopPropagation();
                return;
            }

            var $target = desktopMq.matches ? $('#about') : $('#hero_name');
            if ($target.length) {
                $('html, body').animate({
                    scrollTop: $target.offset().top
                }, 800, 'swing');
            }
        });
    }

    if (typeof IntersectionObserver !== 'undefined') {
        $('.hero__name').each(function () {
            var $name = $(this);
            var $hand = $name.find('.hero__hand');
            if (!$hand.length) return;

            var handObserver = new IntersectionObserver(function (entries) {
                entries.forEach(function (entry) {
                    if (entry.isIntersecting && !$hand.hasClass('is-waving')) {
                        $hand.addClass('is-waving');
                        $hand.one('animationend webkitAnimationEnd', function () {
                            $(this).removeClass('is-waving');
                        });
                        handObserver.disconnect();
                    }
                });
            }, {
                threshold: 0.5
            });

            handObserver.observe($name[0]);
        });
    }
})();

    // ========== TOGGLE БЛОКА "ПОЧЕМУ Я" ==========
    var $aboutSection = $('.about');
    var $toggle = $('.about__toggle');
    var $extra = $('.about__extra');

    if ($toggle.length) {
        $toggle.on('click', function () {
            if (!$aboutSection.hasClass('is-expanded')) {
                $aboutSection.addClass('is-expanded');
                $toggle.attr('aria-expanded', 'true');
                $extra.attr('aria-hidden', 'false');
                return;
            }

            var $portfolio = $('#portfolio');
            if ($portfolio.length) {
                $('html, body').animate({
                    scrollTop: $portfolio.offset().top
                }, 800, 'swing');
            }
        });
    }

    // ========== FAQ ACCORDION ==========
    var $faqList = $('.faq__list');

    if ($faqList.length) {
        $faqList.on('click', '.faq__question-wrap', function () {
            var $btn = $(this);
            var $item = $btn.closest('.faq__item');
            var isOpen = $item.hasClass('is-open');

            // Закрыть остальные (классический аккордеон)
            $faqList.find('.faq__item.is-open').not($item).removeClass('is-open')
                .find('.faq__question-wrap').attr('aria-expanded', 'false');

            // Переключить текущий
            $item.toggleClass('is-open');
            $btn.attr('aria-expanded', String(!isOpen));
        });
    }


    // ========== POSTS ACCORDION ==========
    var $postsList = $('.posts__list');
    if ($postsList.length) {
        var $postItems = $postsList.find('.posts__item:not(.posts__item--all)');

        // Клик по ячейке — открыть, остальные закрыть
        $postItems.on('click', function (e) {
            var $this = $(this);
            // Если уже открыта или клик по ссылке/кнопке внутри — ничего не делаем
            if ($this.hasClass('is-open')) return;
            if ($(e.target).closest('a, button').length) return;

            $postItems.removeClass('is-open');
            $this.addClass('is-open');
        });

        // Стрелки
        $('.posts__arrow--prev').on('click', function () {
            var $open = $postItems.filter('.is-open');
            var idx = $postItems.index($open);
            var nextIdx = idx > 0 ? idx - 1 : $postItems.length - 1;
            $postItems.removeClass('is-open');
            $postItems.eq(nextIdx).addClass('is-open');
        });

        $('.posts__arrow--next').on('click', function () {
            var $open = $postItems.filter('.is-open');
            var idx = $postItems.index($open);
            var nextIdx = idx < $postItems.length - 1 ? idx + 1 : 0;
            $postItems.removeClass('is-open');
            $postItems.eq(nextIdx).addClass('is-open');
        });
    }



    // ========== SLICK SLIDER INIT ==========
    if (typeof $.fn.slick !== 'undefined') {

        // 1. Слайдер .js-slick-slider
        $('.js-slick-slider').each(function () {
            var $slider = $(this);
            var $section = $slider.closest('section');
            var prevArrow = $section.find('.reviews__arrow--prev, .slider__arrow--prev');
            var nextArrow = $section.find('.reviews__arrow--next, .slider__arrow--next');

            try {
                $slider.slick({
                    slidesToShow: 3,
                    slidesToScroll: 1,
                    arrows: true,
                    dots: true,
                    infinite: true,
                    speed: 500,
                    cssEase: 'cubic-bezier(0.4, 0, 0.2, 1)',
                    prevArrow: prevArrow.length ? prevArrow : undefined, // если не найдены, Slick создаст свои
                    nextArrow: nextArrow.length ? nextArrow : undefined,
                    responsive: [
                        { breakpoint: 1100, settings: { slidesToShow: 2 } },
                        { breakpoint: 768, settings: { slidesToShow: 1, adaptiveHeight: true } }
                    ]
                });
            } catch (e) {
                console.warn('Slick init failed for .js-slick-slider:', e);
            }
        });

        // 2. Слайдер .another__slider
        var $anotherSlider = $('.another__slider');
        if ($anotherSlider.length) {
            try {
                $anotherSlider.slick({
                    mobileFirst: true,
                    slidesToShow: 1,
                    slidesToScroll: 1,
                    arrows: true,
                    prevArrow: '.another__arrow--prev',   // лучше использовать селекторы
                    nextArrow: '.another__arrow--next',
                    dots: true,
                    infinite: true,
                    responsive: [
                        { breakpoint: 769, settings: { slidesToShow: 2 } },
                        { breakpoint: 1101, settings: { slidesToShow: 3 } }
                    ]
                });
            } catch (e) {
                console.warn('Slick init failed for .another__slider:', e);
            }
        }

    } else {
        console.warn('Slick plugin is not loaded.');
    }




    // ========== PROCESS SCROLL ANIMATION ==========
    var $process = $('.process');
    if ($process.length) {
        var $steps = $process.find('.process__step');
        var $results = $process.find('.process__step-result');
        var $indicator = $process.find('.process__indicator');
        var $lineProgress = $process.find('.process__line-progress');
        var $cta = $process.find('.process__cta');
        var totalSteps = $steps.length;

        var INDICATOR_HALF = 8;

        // Стартовое состояние
        $indicator.css('opacity', '0');

        function updateIndicator(resultIndex) {
            if (resultIndex < 0) {
                $indicator.css('opacity', '0');
                $lineProgress.css('height', '0px').removeClass('is-complete');
                $process.find('.process__line').removeClass('is-complete');
                $process.removeClass('is-complete');
                return;
            }

            var $targetResult = $results.eq(resultIndex);
            var resultTop = $targetResult.offset().top;
            var resultHeight = $targetResult.outerHeight();
            var resultCenter = resultTop + resultHeight / 2;
            var trackTop = $process.find('.process__track').offset().top;
            var indicatorTop = resultCenter - trackTop - INDICATOR_HALF;

            var wasHidden = parseFloat($indicator.css('opacity')) === 0;

            if (wasHidden) {
                // Первое появление — top без анимации, только opacity
                $indicator.addClass('no-transition');
                $indicator.css('top', indicatorTop + 'px');
                void $indicator[0].offsetWidth; // force reflow
                $indicator.removeClass('no-transition');
                $indicator.css('opacity', '1');
            } else {
                $indicator.css({
                    'top': indicatorTop + 'px',
                    'opacity': '1'
                });
            }

            $lineProgress.css('height', (indicatorTop + INDICATOR_HALF) + 'px');

            if (resultIndex === totalSteps - 1) {
                $process.addClass('is-complete');
                $lineProgress.addClass('is-complete');
                $process.find('.process__line').addClass('is-complete');
            } else {
                $process.removeClass('is-complete');
                $lineProgress.removeClass('is-complete');
                $process.find('.process__line').removeClass('is-complete');
            }
        }

        function checkSteps() {
            // Триггер на 75% высоты экрана — шаги появляются раньше центра
            var viewportTrigger = $(window).scrollTop() + $(window).height() * 0.75;
            var lastResultIndex = -1;

            $steps.each(function (index) {
                var $step = $(this);
                var $result = $results.eq(index);
                var stepTop = $step.offset().top;

                if (stepTop < viewportTrigger) {
                    if (!$step.hasClass('is-visible')) {
                        $step.addClass('is-visible');
                    }
                    if (!$result.hasClass('is-visible')) {
                        $result.addClass('is-visible');
                    }
                    lastResultIndex = index;
                } else {
                    if ($step.hasClass('is-visible')) {
                        $step.removeClass('is-visible');
                    }
                    if ($result.hasClass('is-visible')) {
                        $result.removeClass('is-visible');
                    }
                }
            });

            updateIndicator(lastResultIndex);

            var allVisible = $results.filter('.is-visible').length === totalSteps;
            if (allVisible && !$cta.hasClass('is-visible')) {
                $cta.addClass('is-visible');
            } else if (!allVisible && $cta.hasClass('is-visible')) {
                $cta.removeClass('is-visible');
            }
        }

        updateIndicator(-1);

        var scrollTimer;
        $(window).on('scroll.process', function () {
            clearTimeout(scrollTimer);
            scrollTimer = setTimeout(checkSteps, 30);
        });

        $(window).on('resize.process', function () {
            clearTimeout(scrollTimer);
            scrollTimer = setTimeout(checkSteps, 100);
        });

        checkSteps();
    }


    // ========== FLUENT FORM SUCCESS ==========
    $(document).on('fluentform_submission_success', function (e, response) {
        var $right = $('.contact__right');
        var $formWrap = $right.find('.contact__form-wrap');
        var $success = $right.find('.contact__success');

        $formWrap.addClass('is-hidden');
        void $success[0].offsetWidth;
        $success.addClass('is-visible');
    });






    // ========== FIXED BUTTONS ==========
    var $fixedButtons = $('#fixedButtons');
    var $fixedToggle = $('#fixedToggle');
    var $fixedScroll = $('#fixedScroll');
    var $scrollBar = $('.fixed-buttons__scroll-bar');

    if ($fixedButtons.length) {
        // Показать/скрыть при скролле
        var scrollThreshold = 400;

        function toggleFixedButtons() {
            var scrollTop = $(window).scrollTop();
            if (scrollTop > scrollThreshold) {
                $fixedButtons.addClass('is-visible');
            } else {
                $fixedButtons.removeClass('is-visible');
                // Закрываем меню при скрытии
                $fixedButtons.removeClass('is-open');
                $fixedToggle.attr('aria-expanded', 'false');
            }
        }

        $(window).on('scroll.fixedButtons', function () {
            requestAnimationFrame(toggleFixedButtons);
        });
        toggleFixedButtons();

        // Тоггл меню
        $fixedToggle.on('click', function () {
            var isOpen = $fixedButtons.hasClass('is-open');
            if (isOpen) {
                $fixedButtons.removeClass('is-open');
                $fixedToggle.attr('aria-expanded', 'false');
                $('#fixedMenu').attr('aria-hidden', 'true');
            } else {
                $fixedButtons.addClass('is-open');
                $fixedToggle.attr('aria-expanded', 'true');
                $('#fixedMenu').attr('aria-hidden', 'false');
            }
        });

        // Скролл наверх
        $fixedScroll.on('click', function () {
            $('html, body').animate({
                scrollTop: 0
            }, 1200, 'swing');
        });

        // Круговой прогресс
        function updateScrollProgress() {
            var scrollTop = $(window).scrollTop();
            var docHeight = $(document).height() - $(window).height();
            var progress = scrollTop / docHeight;
            var circumference = 2 * Math.PI * 26; // r=26
            var offset = circumference - (progress * circumference);
            $scrollBar.css('stroke-dashoffset', offset);
        }

        $(window).on('scroll.fixedProgress', function () {
            requestAnimationFrame(updateScrollProgress);
        });
        updateScrollProgress();
    }





    // ========== ПЛАВНЫЙ СКРОЛЛ К ЯКОРЯМ ==========
    $('a[href^="#"]').on('click', function (e) {
        var target = $(this.getAttribute('href'));
        if (target.length) {
            e.preventDefault();
            $('html, body').animate({
                scrollTop: target.offset().top
            }, 1200, 'swing');
        }
    });





    // ========== HEADER SCROLL + FIXED MENU BUTTON ==========
    var $header = document.getElementById('site-header');
    if ($header) {
        var headerObserver = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (!entry.isIntersecting) {
                    $('body').addClass('is-scrolled');
                } else {
                    $('body').removeClass('is-scrolled');
                }
            });
        }, { threshold: 0, rootMargin: '-1px 0px 0px 0px' });

        headerObserver.observe($header);
    }

    // ========== MENU OVERLAY ==========
    var $menuOverlay = $('#menu-overlay');
    var $menuToggles = $('#menu-toggle, #menu-toggle-fixed');
    var $menuClose = $('#menu-close');

    function openMenu() {
        $menuOverlay.addClass('is-open').attr('aria-hidden', 'false');
        $('body').addClass('menu-is-open');
        $menuToggles.attr('aria-expanded', 'true');
    }

    function closeMenu() {
        $menuOverlay.removeClass('is-open').attr('aria-hidden', 'true');
        $('body').removeClass('menu-is-open');
        $menuToggles.attr('aria-expanded', 'false');
    }

    $menuToggles.on('click', function (e) {
        e.preventDefault();
        if ($menuOverlay.hasClass('is-open')) {
            closeMenu();
        } else {
            openMenu();
        }
    });

    $menuClose.on('click', function (e) {
        e.preventDefault();
        closeMenu();
    });

    // Закрытие по Escape
    $(document).on('keydown', function (e) {
        if (e.key === 'Escape' && $menuOverlay.hasClass('is-open')) {
            closeMenu();
        }
    });

    // Закрытие по клику на ссылку-якорь
    $menuOverlay.find('a[href^="#"]').on('click', function () {
        closeMenu();
    });
});