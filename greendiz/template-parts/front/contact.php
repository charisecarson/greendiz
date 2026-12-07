<?php
$phone    = get_field('phone', get_option('page_on_front'));
$telegram = get_field('telegram', get_option('page_on_front'));
$max      = get_field('max', get_option('page_on_front'));
$email    = get_field('email', get_option('page_on_front'));
$behance  = get_field('behance', get_option('page_on_front'));
$dribbble = get_field('dribbble', get_option('page_on_front'));
$vk       = get_field('vk', get_option('page_on_front'));
?>

<section class="main_section contact" aria-label="Контакты" id="contact">
    <div class="container">
        <div class="contact__card">
            <div class="contact__left">

                <div class="section_head">
                    <div class="section_head__left">
                        <div class="contact__status">
                            <span class="contact__status-dot" aria-hidden="true"></span>
                            <span class="contact__status-text">Доступна для новых проектов</span>
                        </div>
                        <h2 class="section_title">Расскажите<br>о задаче</h2>
                    </div>
                </div>


                <div class="contact__text">
                    <p>Ниша, задача сайта, сроки, исходники. Написать просто «Нужен сайт!» тоже вариант. Пишите в форме или в один из мессенджеров.</p>
                </div>

                <?php if ($phone) : ?>
                    <div class="contact__group">
                        <span class="contact__label">Телефон</span>
                        <a href="tel:<?php echo preg_replace('/[^\d+]/', '', $phone); ?>" class="contact__link contact__link--phone">
                            <span class="contact__icon" aria-hidden="true"><span class="icon-phone"></span></span>
                            <?php echo esc_html($phone); ?>
                        </a>
                    </div>
                <?php endif; ?>

                <?php if ($telegram || $max) : ?>
                    <div class="contact__group">
                        <span class="contact__label">Мессенджеры</span>
                        <div class="contact__messengers">
                            <?php if ($telegram) : ?>
                                <a href="<?php echo $telegram; ?>" target="_blank" rel="noopener" class="contact__link">
                                    <span class="contact__icon contact__icon--telegram" aria-hidden="true"><span class="icon-tg"></span></span>
                                    Telegram
                                </a>
                            <?php endif; ?>
                            <?php if ($max) : ?>
                                <a href="<?php echo esc_url($max); ?>" target="_blank" rel="noopener" class="contact__link">
                                    <span class="contact__icon contact__icon--max" aria-hidden="true"><span class="icon-max"></span></span>
                                    MAX
                                </a>
                            <?php endif; ?>
                        </div>
                    </div>
                <?php endif; ?>

                <?php if ($email) : ?>
                    <div class="contact__group">
                        <span class="contact__label">Email</span>
                        <a href="mailto:<?php echo esc_attr($email); ?>" class="contact__link">
                            <span class="contact__icon" aria-hidden="true"><span class="icon-email"></span></span>
                            <?php echo esc_html($email); ?>
                        </a>
                    </div>
                <?php endif; ?>

                <?php if ($behance || $dribbble || $vk) : ?>
                    <div class="contact__socials">
                        <?php if ($behance) : ?>
                            <a href="<?php echo esc_url($behance); ?>" target="_blank" rel="noopener" class="arrow_btn contact__social-link">
                                <span class="icon-arrow-up-right"></span> Behance
                            </a>
                        <?php endif; ?>
                        <?php if ($dribbble) : ?>
                            <a href="<?php echo esc_url($dribbble); ?>" target="_blank" rel="noopener" class="arrow_btn contact__social-link">
                                <span class="icon-arrow-up-right"></span> Dribbble
                            </a>
                        <?php endif; ?>
                        <?php if ($vk) : ?>
                            <a href="<?php echo esc_url($vk); ?>" target="_blank" rel="noopener" class="arrow_btn contact__social-link">
                                <span class="icon-arrow-up-right"></span> VK
                            </a>
                        <?php endif; ?>
                    </div>
                <?php endif; ?>
            </div>

            <div class="contact__right">
                <div class="contact__form-wrap">
                    <h4><span class="contact__icon" aria-hidden="true"><span class="icon-chat"></span></span> Форма заявки</h4>
                    <?php echo do_shortcode('[fluentform id="1"]'); ?>
                </div>
                <div class="contact__success" aria-hidden="true">
                    <div class="contact__success-icon-wrap">
                        <img src="<?php echo get_template_directory_uri(); ?>/img/mail.svg" alt="" class="contact__success-mail">
                        <img src="<?php echo get_template_directory_uri(); ?>/img/arrow.svg" alt="" class="contact__success-arrow">
                        <img src="<?php echo get_template_directory_uri(); ?>/img/check.svg" alt="" class="contact__success-check">
                    </div>
                    <h3 class="contact__success-title">Письмо отправлено</h3>
                    <p class="contact__success-text">Спасибо за доверие! Свяжусь с вами в ближайшее время.</p>
                </div>
            </div>
        </div>
    </div>

    <div class="contact__decor contact__decor--top" aria-hidden="true">ДИЗАЙН</div>
    <div class="contact__decor contact__decor--bottom" aria-hidden="true">ВЁРСТКА</div>
</section>