<?php $hero_img = get_template_directory_uri() . '/img/'; ?>
<section class="hero" id="hero">
    <div class="hero__inner">
        <div class="hero__stage">
            <div class="hero__arch">
                <picture>
                    <source media="(min-width: 769px)" srcset="<?php echo esc_url($hero_img . 'photo_main.png'); ?>">
                    <img class="hero__photo" src="<?php echo esc_url($hero_img . 'photo_main_mob.jpg'); ?>" alt="Анастасия Гриндиз" loading="eager" fetchpriority="high">
                </picture>
            </div>

            <h1 class="hero__title" id="hero-title">
                <span class="hero__title-line">Сайт</span>
                <span class="hero__title-line hero__title-line--accent">решает задачи</span>
                <span class="hero__title-line">бизнеса.</span>
            </h1>

            <div class="hero__bubble" id="hero-bubble">
                <p>Хороший сайт помогает найти вас в&nbsp;интернете: через поиск, карты, ИИ-ответы. Убеждает выбрать именно вас и&nbsp;легко ведёт к&nbsp;заказу.</p>
                <p>Правильный сайт&nbsp;— не&nbsp;просто красивая визитка, а&nbsp;крутой инструмент продаж.</p>
                <svg class="hero__bubble-tail" width="43" height="39" viewBox="0 0 43 39" aria-hidden="true">
                    <path d="M43 39C43 39 24 36 13.5 24.5C3 13 0 0 0 0L33 0C33 0 30 14 32 22C34 30 43 39 43 39Z" fill="currentColor"/>
                </svg>
            </div>

            <a href="#about" class="hero__btn cursor-hover" id="hero-btn">
                <span class="hero__btn-icon" aria-hidden="true"></span>
                <span class="hero__btn-text" id="hero-btn-text">Как именно?</span>
            </a>
        </div>

        <div class="hero__name" id="hero_name">
            <span class="hero__hand" aria-hidden="true"></span>
            <div>
                <span class="hero__name-text">Анастасия Гриндиз,</span>
                <span class="hero__role">UI/UX-дизайнер, frontend-разработчик</span>
            </div>
        </div>

        <nav class="hero__nav" aria-label="Быстрая навигация">
            <a href="#about" class="hero__nav-link">Обо мне</a>
            <a href="#portfolio" class="hero__nav-link">Кейсы</a>
            <a href="#process" class="hero__nav-link">Услуги</a>
            <a href="#pricing" class="hero__nav-link">Стоимость</a>
        </nav>
    </div>
</section>
