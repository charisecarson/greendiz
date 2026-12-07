<?php

/**
 * Template Name: Кейс портфолио — «Мой оценщик»
 */

get_header();

$img_dir = get_template_directory_uri() . '/img/portfolio/valuer/';
$opisanie_full    = get_field('opisanie_full');
$tegi_terms = get_field('tegi');
$zadacha = get_field('zadacha');
$reshenie = get_field('reshenie');
$otzyv = get_field('otzyv');

?>



<main class="portfolio_case case_type_1 valuer">
    <div class="container">
        <section class="left">

            <?php if (function_exists('yoast_breadcrumb')) : ?>
                <nav class="breadcrumbs">
                    <?php yoast_breadcrumb('', ''); ?>
                </nav>
            <?php endif; ?>

            <div class="main_info">
                <img src="<?php echo $img_dir; ?>logo.svg" alt="«Мой оценщик» — логотип">
                <div class="text">
                    <a href="https://valuer.ru" class="case_link" target="_blank" rel="noopener noreferrer"><span class="icon-link"></span> valuer.ru</a>
                    <?php echo wp_kses_post($opisanie_full); ?>
                    <?php if (have_rows('tegi')): ?>
                        <ul class="tags_list">
                            <?php while (have_rows('tegi')): the_row();
                                $tag_item  = get_sub_field('item');
                                if ($tag_item): ?>
                                    <li>
                                        <span>#</span><?php echo esc_html($tag_item); ?>
                                    </li>
                                <?php endif; ?>
                            <?php endwhile; ?>
                        </ul>
                    <?php endif; ?>
                </div>
            </div>

            <img id="main_mob" class="desc_hidden" src="<?php echo $img_dir; ?>main_mob.webp" alt="«Мой оценщик» — десктопная версия">

            <div class="about_project">
                <div class="zadacha">
                    <h3>Задача</h3>
                    <div class="text">
                        <?php echo wp_kses_post($zadacha); ?>
                    </div>
                </div>
                <div class="reshenie">
                    <h3>Решение</h3>
                    <div class="text">
                        <?php echo wp_kses_post($reshenie); ?>
                    </div>
                </div>
                <div class="more_img">
                    <div class="left">
                        <img src="<?php echo $img_dir; ?>img_0.webp" loading="lazy" decoding="async">
                        <img src="<?php echo $img_dir; ?>img_5.webp" loading="lazy" decoding="async" class="desc_hidden">
                        <img src="<?php echo $img_dir; ?>img_3.webp" loading="lazy" decoding="async">
                    </div>
                    <div class="right">
                        <img src="<?php echo $img_dir; ?>img_4.webp" loading="lazy" decoding="async">
                        <img src="<?php echo $img_dir; ?>img_2.webp" loading="lazy" decoding="async">
                    </div>
                </div>


                <?php set_query_var('review_wrapper_class', 'case_otzyv mob_hidden'); ?>
                <?php get_template_part('template-parts/portfolio/blocks/review'); ?>

            </div>
        </section>



        <section class="right">
            <img id="main_desc" src="<?php echo $img_dir; ?>main_desc.webp" loading="lazy" decoding="async" alt="«Мой оценщик» — десктопная версия">
            <img id="main_desc_2" class="mob_hidden" src="<?php echo $img_dir; ?>img_1.webp" loading="lazy" decoding="async" alt="«Мой оценщик» — мобильная версия">

            <?php set_query_var('review_wrapper_class', 'case_otzyv desc_hidden'); ?>
            <?php get_template_part('template-parts/portfolio/blocks/review'); ?>

        </section>
    </div>
</main>


<?php get_template_part('template-parts/portfolio/blocks/cta'); ?>