<?php
$phone    = get_field('phone', get_option('page_on_front'));
$telegram = get_field('telegram', get_option('page_on_front'));
$max      = get_field('max', get_option('page_on_front'));
$email    = get_field('email', get_option('page_on_front'));
$behance  = get_field('behance', get_option('page_on_front'));
$dribbble = get_field('dribbble', get_option('page_on_front'));
$vk       = get_field('vk', get_option('page_on_front'));
?>

<footer class="site-footer">
    <div class="container">
        <div class="site-footer__grid">

            <!-- Колонка 1: Логотип + статус -->
            <div class="site-footer__brand">
                <a href="<?php echo esc_url(home_url('/')); ?>" class="site-footer__logo">
                    <img src="<?php echo esc_url(get_template_directory_uri() . '/img/logo.svg'); ?>" alt="<?php bloginfo('name'); ?>">
                </a>

                <div class="site-footer__status">
                    <span class="site-footer__status-dot"></span>
                    <span class="site-footer__status-text">Доступна для новых проектов</span>
                </div>

                <!-- Кнопка «Виртуальный офис» -->
                <div class="site-footer__office">
                    <a href="https://office.greendiz.ru/" target="_blank" rel="noopener noreferrer" class="site-footer__office-btn">
                        <span class="icon-arrow-up-right"></span> Онлайн-офис
                    </a>
                </div>
            </div>

            <!-- Колонка 2: Навигация (только десктоп) -->
            <nav class="site-footer__nav" aria-label="Навигация в футере">
                <ul class="site-footer__menu">
                    <li><a href="<?php echo esc_url(home_url('/')); ?>">Обо мне</a></li>
                    <li><a href="https://psy.greendiz.ru/" target="_blank" rel="noopener" class="site-footer__link--accent">Сайты для психологов ↗</a></li>
                    <li><a href="<?php echo esc_url(home_url('/portfolio/')); ?>">Портфолио</a></li>
                    <li><a href="<?php echo esc_url(home_url('/blog/obshhaya-informacziya/faq/')); ?>">FAQ</a></li>
                    <li><a href="<?php echo esc_url(home_url('/blog/')); ?>">Полезные статьи</a></li>
                </ul>
            </nav>

            <!-- Колонка 3: Контакты -->
            <div class="site-footer__contacts">
                <?php if ($phone) : ?>
                    <a href="tel:<?php echo preg_replace('/[^\d+]/', '', $phone); ?>" class="site-footer__contact">
                        <span class="site-footer__contact-icon"><span class="icon-phone"></span></span>
                        <?php echo esc_html($phone); ?>
                    </a>
                <?php endif; ?>

                <?php if ($email) : ?>
                    <a href="mailto:<?php echo esc_attr($email); ?>" class="site-footer__contact">
                        <span class="site-footer__contact-icon"><span class="icon-email"></span></span>
                        <?php echo esc_html($email); ?>
                    </a>
                <?php endif; ?>

                <?php if ($telegram) : ?>
                    <a href="<?php echo $telegram; ?>" target="_blank" rel="noopener noreferrer" class="site-footer__contact">
                        <span class="site-footer__contact-icon"><span class="icon-tg"></span></span>
                        Telegram
                    </a>
                <?php endif; ?>

                <?php if ($max) : ?>
                    <a href="<?php echo esc_url($max); ?>" target="_blank" rel="noopener noreferrer" class="site-footer__contact">
                        <span class="site-footer__contact-icon"><span class="icon-max"></span></span>
                        MAX
                    </a>
                <?php endif; ?>

                <!-- Соцсети -->
                <div class="site-footer__socials">
                    <?php if ($behance) : ?>
                        <a href="<?php echo esc_url($behance); ?>" target="_blank" rel="noopener noreferrer" class="site-footer__social">
                            <span class="icon-arrow-up-right"></span> Behance
                        </a>
                    <?php endif; ?>
                    <?php if ($dribbble) : ?>
                        <a href="<?php echo esc_url($dribbble); ?>" target="_blank" rel="noopener noreferrer" class="site-footer__social">
                            <span class="icon-arrow-up-right"></span> Dribbble
                        </a>
                    <?php endif; ?>
                    <?php if ($vk) : ?>
                        <a href="<?php echo esc_url($vk); ?>" target="_blank" rel="noopener noreferrer" class="site-footer__social">
                            <span class="icon-arrow-up-right"></span> VK
                        </a>
                    <?php endif; ?>
                </div>
            </div>



        </div>

        <!-- Нижняя строка -->
        <div class="site-footer__bottom">
            <p class="site-footer__copy">Все права защищены © <?php echo date('Y'); ?></p>
            <div class="site-footer__legal">
                <a href="<?php echo esc_url(home_url('/privacy-policy/')); ?>" class="site-footer__privacy">Политика обработки ПДн</a>
                <button type="button" class="site-footer__privacy site-footer__cookie-btn" data-cookie-settings>Настройки cookie</button>
            </div>
        </div>
    </div>
</footer>

<?php get_template_part('template-parts/fixed-buttons'); ?>
<?php wp_footer(); ?>

</body>

</html>