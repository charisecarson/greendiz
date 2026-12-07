<?php
/**
 * Блок CTA (призыв к действию) для статьи
 */

$phone    = get_field('phone', get_option('page_on_front'));
$telegram = get_field('telegram', get_option('page_on_front'));
$max      = get_field('max', get_option('page_on_front'));

if ($phone || $telegram || $max) :
    $phone_href = $phone ? 'tel:' . preg_replace('/[^\d+]/', '', $phone) : '';
?>
    <section class="article__cta" aria-label="Связаться с нами">
        <h2 class="article__cta__title">Остались вопросы? <br>Давайте обсудим!</h2>

        <div class="article__cta__contacts">
            <?php if ($phone) : ?>
                <a href="<?php echo esc_attr($phone_href); ?>" class="phone">
                    <?php echo esc_html($phone); ?>
                </a>
            <?php endif; ?>
            <div class="button_group">
                <?php if ($telegram) : ?>
                    <a href="<?php echo esc_url($telegram); ?>" target="_blank" rel="noopener noreferrer" class="article__cta__link" aria-label="Telegram">
                        <span class="icon icon-tg" aria-hidden="true"></span>
                    </a>
                <?php endif; ?>

                <?php if ($max) : ?>
                    <a href="<?php echo esc_url($max); ?>" target="_blank" rel="noopener noreferrer" class="article__cta__link" aria-label="Max">
                        <span class="icon icon-max" aria-hidden="true"></span>
                    </a>
                <?php endif; ?>
            </div>
        </div>
    </section>
<?php endif; ?>