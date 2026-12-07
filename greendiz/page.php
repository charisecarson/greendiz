<?php get_header(); ?>

<main class="site-main site-main--article site-main--page">
        <?php while (have_posts()) : the_post(); ?>
        <article class="article" id="page-<?php the_ID(); ?>">

            <!-- Шапка статьи -->
            <header class="article__header">
                <div class="container">

                    <!-- Хлебные крошки -->
                    <?php if (function_exists('yoast_breadcrumb')) : ?>
                        <nav class="breadcrumbs">
                            <?php yoast_breadcrumb('', ''); ?>
                        </nav>
                    <?php endif; ?>

                    <h1 class="article__title"><?php the_title(); ?></h1>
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