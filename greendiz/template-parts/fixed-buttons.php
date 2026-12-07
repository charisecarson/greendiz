<?php
$phone    = get_field('phone', get_option('page_on_front'));
$telegram = get_field('telegram', get_option('page_on_front'));
$max      = get_field('max', get_option('page_on_front'));
$email    = get_field('email', get_option('page_on_front'));
?>

<div class="fixed-buttons" id="fixedButtons" aria-label="Быстрые действия">
    <!-- Белые кнопки-ссылки (появляются при открытии) -->
    <div class="fixed-buttons__menu" id="fixedMenu" aria-hidden="true">
        <?php if ($telegram) : ?>
            <a href="<?php echo $telegram; ?>" target="_blank" rel="noopener" class="fixed-buttons__menu-item" aria-label="Telegram">
                <span class="icon-tg"></span>
            </a>
        <?php endif; ?>

        <?php if ($max) : ?>
            <a href="<?php echo esc_url($max); ?>" target="_blank" rel="noopener" class="fixed-buttons__menu-item" aria-label="MAX">
                <span class="icon-max"></span>
            </a>
        <?php endif; ?>

        <?php if ($phone) : ?>
            <a href="tel:<?php echo preg_replace('/[^\d+]/', '', $phone); ?>" class="fixed-buttons__menu-item" aria-label="Телефон">
                <span class="icon-phone"></span>
            </a>
        <?php endif; ?>

        <?php if ($email) : ?>
            <a href="mailto:<?php echo esc_attr($email); ?>" class="fixed-buttons__menu-item" aria-label="Email">
                <span class="icon-email"></span>
            </a>
        <?php endif; ?>
    </div>

    <!-- Основные кнопки -->
    <div class="fixed-buttons__main">
        <!-- Кнопка чата/меню -->
        <button class="fixed-buttons__toggle" id="fixedToggle" type="button" aria-expanded="false" aria-controls="fixedMenu">
            <span class="fixed-buttons__toggle-icon fixed-buttons__toggle-icon--chat" aria-hidden="true">
                <img src="<?php echo get_template_directory_uri(); ?>/img/mess.svg">
        </span>
            <span class="fixed-buttons__toggle-icon fixed-buttons__toggle-icon--close" aria-hidden="true">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
            </span>
        </button>

        <!-- Кнопка скролла наверх -->
        <button class="fixed-buttons__scroll" id="fixedScroll" type="button" aria-label="Наверх">
            <svg class="fixed-buttons__scroll-arrow" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="19" x2="12" y2="5"></line><polyline points="5 12 12 5 19 12"></polyline></svg>
            <!-- Круговой прогресс -->
            <svg class="fixed-buttons__scroll-progress" viewBox="0 0 56 56" aria-hidden="true">
                <circle class="fixed-buttons__scroll-track" cx="28" cy="28" r="26" fill="none" stroke="rgba(0,0,0,0.2)" stroke-width="2"/>
                <circle class="fixed-buttons__scroll-bar" cx="28" cy="28" r="26" fill="none" stroke="var(--color-gray-3-2)" stroke-width="2" stroke-linecap="round" transform="rotate(-90 28 28)" stroke-dasharray="163.36" stroke-dashoffset="163.36"/>
            </svg>
        </button>
    </div>
</div>