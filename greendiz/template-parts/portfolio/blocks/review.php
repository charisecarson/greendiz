<?php
/**
 * Блок отзыва заказчика для кейсов портфолио.
 * Данные берутся из поля ACF 'otzyv' текущего поста.
 * 
 * @param string $wrapper_class  – класс(ы) для внешнего контейнера (передаётся через set_query_var).
 */

// Получаем класс контейнера (по умолчанию 'case_otzyv')
$wrapper_class = get_query_var('review_wrapper_class', 'case_otzyv');

// Получаем данные отзыва из ACF
$otzyv = get_field('otzyv');
if ( empty( $otzyv ) ) {
    return; // если отзыва нет – ничего не выводим
}

$text        = $otzyv['otzyv'] ?? '';
$fio         = $otzyv['fio'] ?? '';
$dolzhnost   = $otzyv['dolzhnost'] ?? '';
$foto        = $otzyv['foto'] ?? null;
$foto_id     = is_array( $foto ) ? $foto['ID'] : 0;
?>

<div class="<?php echo esc_attr( $wrapper_class ); ?>" itemscope itemtype="https://schema.org">
    
    <div itemprop="itemReviewed" itemscope itemtype="https://schema.org">
        <meta itemprop="name" content="<?php echo esc_attr( get_the_title() ); ?>">
        <meta itemprop="url" content="<?php echo esc_url( get_permalink() ); ?>">
    </div>

    <div class="text">
        <div class="sub">отзыв заказчика</div>
        <div class="reviewBody" itemprop="reviewBody">
            <?php echo esc_html( $text ); ?>
        </div>
    </div>
    
    <div class="who_img">
        <?php if ( $foto_id ) : ?>
            <?php echo wp_get_attachment_image( $foto_id, 'thumbnail', false, array( 'alt' => esc_attr( $fio ), 'itemprop' => 'image' ) ); ?>
        <?php endif; ?>
        <div class="who">
            <div class="fio" itemprop="author" itemscope itemtype="https://schema.org">
                <span itemprop="name"><?php echo esc_html( $fio ); ?></span>
                <!-- Должность (jobTitle) теперь корректно передается роботу ВНУТРИ Person -->
                <meta itemprop="jobTitle" content="<?php echo esc_attr( $dolzhnost ); ?>">
            </div>
            <!-- Отображение должности для обычных пользователей сайта -->
            <div class="dolzhnost"><?php echo esc_html( $dolzhnost ); ?></div>
        </div>
    </div>
</div>