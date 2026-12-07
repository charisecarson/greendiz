<?php get_header(); ?>

<main class="site-main site-main--article">

    <?php while (have_posts()) : the_post(); ?>

        <article class="article" id="post-<?php the_ID(); ?>" <?php post_class(); ?>>

            <!-- Шапка статьи -->
            <header class="article__header">
                <div class="container">

                    <!-- Хлебные крошки -->
                    <?php if (function_exists('yoast_breadcrumb')) : ?>
                        <nav class="breadcrumbs">
                            <?php yoast_breadcrumb('', ''); ?>
                        </nav>
                    <?php endif; ?>

                    <?php
                    $categories = get_the_category();
                    if ($categories) :
                    ?>
                        <div class="article__meta">
                            <?php foreach ($categories as $cat) : ?>
                                <a href="<?php echo esc_url(get_category_link($cat->term_id)); ?>" class="article__category"><?php echo esc_html($cat->name); ?></a>
                            <?php endforeach; ?>
                        </div>
                    <?php endif; ?>

                    <h1 class="article__title"><?php the_title(); ?></h1>
                    <time class="article__date" datetime="<?php echo get_the_date('c'); ?>"><?php echo get_the_date('j F Y'); ?></time>

                    <?php if (has_excerpt()) : ?>
                        <p class="article__lead"><?php echo get_the_excerpt(); ?></p>
                    <?php endif; ?>
                </div>
            </header>

            <!-- Контент + сайдбар -->
            <div class="article__body container">
                <div class="article__main">

                    <!-- Контент -->
                    <div class="article__content">
                        <!-- Миниатюра -->
                        <?php if (has_post_thumbnail()) : ?>
                            <div class="article__thumb">
                                <?php the_post_thumbnail('large', array('class' => 'article__img', 'alt' => get_the_title())); ?>
                            </div>
                        <?php endif; ?>
                        <div class="article__text">
                            <?php
                            // ACF Конструктор
                            if (have_rows('construktor')) :
                                while (have_rows('construktor')) : the_row();

                                    // ── Блок: Текст ──
                                    if (get_row_layout() == 'text') :
                            ?>
                                        <div class="article__block article__block--text">
                                            <?php the_sub_field('text'); ?>
                                        </div>
                                        <?php

                                    // ── Блок: FAQ ──
                                    elseif (get_row_layout() == 'faq') :
                                        if (have_rows('voprosotvet')) :
                                        ?>
                                            <div class="article_faq_list" itemscope itemtype="https://schema.org/FAQPage">
                                                <?php while (have_rows('voprosotvet')) : the_row(); ?>
                                                    <div class="article_faq_item" itemscope itemprop="mainEntity" itemtype="https://schema.org/Question">
                                                        <button type="button" class="article_faq_question" aria-expanded="false">
                                                            <span itemprop="name"><?php echo esc_html(get_sub_field('vopros')); ?></span>
                                                            <span class="article_faq_icon icon-plus" aria-hidden="true"></span>
                                                        </button>
                                                        <div class="article_faq_answer" itemscope itemprop="acceptedAnswer" itemtype="https://schema.org/Answer" style="display: none;">
                                                            <div class="article_faq_answer-inner" itemprop="text">
                                                                <?php the_sub_field('otvet'); ?>
                                                            </div>
                                                        </div>
                                                    </div>
                                                <?php endwhile; ?>
                                            </div>
                            <?php
                                        endif;
                                    endif;

                                endwhile;
                            else :
                                // Fallback на стандартный контент
                                the_content();
                            endif;
                            ?>
                        </div>
                    </div>

                    <!-- Виджет: CTA -->
                    <?php get_template_part('template-parts/article-cta'); ?>




                    <!-- Навигация по записям -->
                    <nav class="article__nav" aria-label="Навигация по статьям">
                        <div class="article__nav-inner">
                            <?php
                            $prev = get_previous_post();
                            $next = get_next_post();
                            ?>
                            <?php if ($prev) : ?>
                                <a href="<?php echo esc_url(get_permalink($prev)); ?>" class="article__nav-link article__nav-link--prev">
                                    <span class="article__nav-label"><span class="icon-arrow-left"></span> Предыдущая</span>
                                    <span class="article__nav-title"><?php echo esc_html(get_the_title($prev)); ?></span>
                                </a>
                            <?php else : ?>
                                <span></span>
                            <?php endif; ?>

                            <?php if ($next) : ?>
                                <a href="<?php echo esc_url(get_permalink($next)); ?>" class="article__nav-link article__nav-link--next">
                                    <span class="article__nav-label">Следующая <span class="icon-arrow-right"></span></span>
                                    <span class="article__nav-title"><?php echo esc_html(get_the_title($next)); ?></span>
                                </a>
                            <?php endif; ?>
                        </div>
                    </nav>

                </div>

                <!-- Сайдбар -->
                <?php get_template_part('template-parts/article-sidebar'); ?>
            </div>

        </article>

    <?php endwhile; ?>

</main>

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

                // Переключаем текущий элемент (остальные НЕ закрываем — multi-open)
                $btn.attr('aria-expanded', !isOpen);
                $answer.slideToggle(250);

                // Меняем иконку (поворот на 45° через CSS)
                var $icon = $btn.find('.article_faq_icon');
                if ($icon.length) {
                    $icon.toggleClass('article_faq_icon--open');
                }
            });
        });
    })(jQuery);
</script>

<?php get_footer(); ?>