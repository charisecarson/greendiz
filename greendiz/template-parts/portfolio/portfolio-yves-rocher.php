<?php

/**
 * Template Name: Кейс портфолио 
 */

get_header();

$img_dir = get_template_directory_uri() . '/img/portfolio/yves-rocher/';
$opisanie_full    = get_field('opisanie_full');
$tegi_terms = get_field('tegi');
$zadacha = get_field('zadacha');
$reshenie = get_field('reshenie');
$otzyv = get_field('otzyv');

?>



<main class="portfolio_case case_type_1 yves-rocher">
    <div class="container">
        <section class="left">

            <?php if (function_exists('yoast_breadcrumb')) : ?>
                <nav class="breadcrumbs">
                    <?php yoast_breadcrumb('', ''); ?>
                </nav>
            <?php endif; ?>

            <div class="main_info">
                <img src="<?php echo $img_dir; ?>logo.webp" alt="«Yves Rocher» — логотип">
                <div class="text">
                    <a href="https://yves-rocher.kz" class="case_link" target="_blank" rel="noopener noreferrer"><span class="icon-link"></span> yves-rocher.kz</a>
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

            <img id="main_mob" class="desc_hidden" src="<?php echo $img_dir; ?>main_mob.webp" alt="«Yves Rocher» — десктопная версия">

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
                        <img src="<?php echo $img_dir; ?>img_21.webp" loading="lazy" decoding="async">
                        <img src="<?php echo $img_dir; ?>img_22.webp" loading="lazy" decoding="async">
                        <img src="<?php echo $img_dir; ?>img_23.webp" loading="lazy" decoding="async">
                        <img src="<?php echo $img_dir; ?>img_24.webp" loading="lazy" decoding="async">
                    </div>
                    <div class="right">
                        <img src="<?php echo $img_dir; ?>img_11.webp" loading="lazy" decoding="async">
                    </div>
                </div>

            </div>
        </section>



        <section class="right">
            <img id="main_desc" src="<?php echo $img_dir; ?>main_desc.webp" loading="lazy" decoding="async" alt="«Yves Rocher» — десктопная версия">
            <img id="main_desc_2" class="mob_hidden" src="<?php echo $img_dir; ?>img_1.webp" loading="lazy" decoding="async" alt="«Yves Rocher» — мобильная версия">


            <?php set_query_var('review_wrapper_class', 'case_otzyv'); ?>
            <?php get_template_part('template-parts/portfolio/blocks/review'); ?>

        </section>
    </div>
</main>


<?php get_template_part('template-parts/portfolio/blocks/cta'); ?>