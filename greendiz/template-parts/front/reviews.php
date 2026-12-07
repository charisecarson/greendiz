<?php
$reviews_list = get_field('reviews_list');

if ($reviews_list && is_array($reviews_list) && count($reviews_list) >= 1) :
?>

    <section class="main_section reviews" aria-label="Отзывы клиентов">
        <div class="container">

            <div class="section_head">
                <div class="section_head__left">
                    <div class="section_tag"><span>[</span> отзывы <span>]</span></div>
                    <h2 class="section_title">Что говорят клиенты</h2>
                </div>
                <div class="reviews__arrows cursor-hover">
                    <button class="reviews__arrow reviews__arrow--prev" type="button" aria-label="Предыдущий отзыв">
                        <svg width="80" height="12" viewBox="0 0 80 12" fill="none" stroke="currentColor" stroke-width="1" stroke-linecap="round" stroke-linejoin="round">
                            <line x1="2" y1="6" x2="80" y2="6"></line>
                            <path d="M6 1L1 6L6 11"></path>
                        </svg>
                    </button>
                    <button class="reviews__arrow reviews__arrow--next cursor-hover" type="button" aria-label="Следующий отзыв">
                        <svg width="80" height="12" viewBox="0 0 80 12" fill="none" stroke="currentColor" stroke-width="1" stroke-linecap="round" stroke-linejoin="round">
                            <line x1="0" y1="6" x2="78" y2="6"></line>
                            <path d="M74 1L79 6L74 11"></path>
                        </svg>
                    </button>
                </div>
            </div>

            <div class="reviews__slider js-slick-slider">
                <?php foreach ($reviews_list as $case_item) :
                    // Нормализуем получение ID кейса (поддержка как объектов WP_Post, так и числовых ID)
                    if ($case_item instanceof WP_Post) {
                        $case_id = $case_item->ID;
                    } elseif (is_numeric($case_item)) {
                        $case_id = intval($case_item);
                    } else {
                        continue;
                    }

                    // Получаем группу полей отзыва для данного кейса
                    $review_group = get_field('otzyv', $case_id);
                    if (!$review_group) continue;

                    $text     = $review_group['otzyv'] ?? '';
                    $fio      = $review_group['fio'] ?? '';
                    $position = $review_group['dolzhnost'] ?? '';
                    $foto     = $review_group['foto'] ?? null;
                    $foto_id  = is_array($foto) ? $foto['ID'] : 0;

                    // Пропускаем, если нет ни одного значимого поля
                    if (!$text && !$fio && !$position) continue;

                    $project_link = get_permalink($case_id);
                ?>
                    <article class="reviews__slide">
                        <div class="reviews__card">
                            <div class="reviews__content">
                                <?php if ($text) : ?>
                                    <blockquote class="reviews__text"><?php echo esc_html($text); ?></blockquote>
                                <?php endif; ?>
                            </div>
                            <div class="reviews__footer">

                                <div class="reviews__author">
                                    <?php if ($foto_id) : ?>
                                        <?php echo wp_get_attachment_image($foto_id, 'thumbnail', false, array('alt' => esc_attr($fio), 'itemprop' => 'image')); ?>
                                    <?php endif; ?>
                                    <div class="text">
                                        <?php if ($fio) : ?>
                                            <span class="reviews__name"><?php echo esc_html($fio); ?></span>
                                        <?php endif; ?>
                                        <?php if ($position) : ?>
                                            <span class="reviews__position"><?php echo esc_html($position); ?></span>
                                        <?php endif; ?>
                                    </div>
                                </div>

                                <?php if ($project_link) : ?>
                                    <a href="<?php echo esc_url($project_link); ?>" class="arrow_btn reviews__project-btn">
                                        <span class="icon-arrow-up-right"></span> Проект
                                    </a>
                                <?php endif; ?>
                            </div>
                        </div>
                    </article>
                <?php endforeach; ?>
            </div>
        </div>
    </section>

<?php endif; ?>