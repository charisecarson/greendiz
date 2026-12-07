<?php

/**
 * Template Name: Кейс портфолио 
 */

get_header();

$img_dir = get_template_directory_uri() . '/img/portfolio/gipnopro/';
$opisanie_full    = get_field('opisanie_full');
$tegi_terms = get_field('tegi');
$zadacha = get_field('zadacha');
$reshenie = get_field('reshenie');
$otzyv = get_field('otzyv');

?>



<main class="portfolio_case case_type_1 gipnopro">
    <div class="container">
        <section class="left">

            <?php if (function_exists('yoast_breadcrumb')) : ?>
                <nav class="breadcrumbs">
                    <?php yoast_breadcrumb('', ''); ?>
                </nav>
            <?php endif; ?>

            <div class="main_info">
                <img src="<?php echo $img_dir; ?>logo.svg" alt="«GipnoPro» — логотип">
                <div class="text">
                    <a href="https://gipnopro.ru" class="case_link" target="_blank" rel="noopener noreferrer"><span class="icon-link"></span> gipnopro.ru</a>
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

            <img id="main_mob" class="desc_hidden" src="<?php echo $img_dir; ?>main_mob.webp" alt="«GipnoPro» — десктопная версия">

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
                        <img src="<?php echo $img_dir; ?>img_1-2.webp" loading="lazy" decoding="async" class="shadow border border-white desc_hidden">
                        <img src="<?php echo $img_dir; ?>img_5.webp" loading="lazy" decoding="async">
                        <img src="<?php echo $img_dir; ?>img_2.webp" loading="lazy" decoding="async">
                        <img src="<?php echo $img_dir; ?>img_3.webp" loading="lazy" decoding="async">
                        <img src="<?php echo $img_dir; ?>img_4.webp" loading="lazy" decoding="async" class="shadow border">
                        <img src="<?php echo $img_dir; ?>img_8.webp" loading="lazy" decoding="async">
                    </div>
                    <div class="right">
                        <img src="<?php echo $img_dir; ?>img_6.webp" loading="lazy" decoding="async" class="shadow border border-blue">
                        <div class="tree-menu">
                            <h6>Карта сайта</h6>
                            <ul>
                                <li>
                                    <span class="label">Главная</span>
                                    <ul>
                                        <li><span class="label">Описание услуг</span></li>
                                        <li><span class="label">Методы работы</span></li>
                                        <li><span class="label">Образование</span></li>
                                        <li><span class="label">Формат работы и стоимость</span></li>
                                        <li><span class="label">Отзывы</span></li>
                                        <li><span class="label">Ответы на частые вопросы</span></li>
                                    </ul>
                                </li>
                                <li><span class="label">О психологе</span></li>
                                <li>
                                    <span class="label">О консультациях</span>
                                    <ul>
                                        <li><span class="label">Кабинеты для очных сессий</span></li>
                                        <li>
                                            <span class="label">Методы</span>
                                            <ul>
                                                <li><span class="label">Эмоционально-образная терапия</span></li>
                                                <li><span class="label">Эриксоновская терапия</span></li>
                                                <li><span class="label">Регрессотерапия</span></li>
                                            </ul>
                                        </li>
                                    </ul>
                                </li>
                                <li><span class="label">Отзывы</span></li>
                                <li>
                                    <span class="label">Статьи</span>
                                    <ul>
                                        <li><span class="label">Психологическая помощь</span></li>
                                        <li><span class="label">Психотерапия</span></li>
                                        <li><span class="label">Регрессотерапия</span></li>
                                        <li><span class="label">Эриксоновская терапия</span>
                                            <ul>
                                                <li><span class="label">...</span></li>
                                            </ul>
                                        </li>
                                    </ul>
                                </li>
                                <li><span class="label">Контакты</span></li>
                            </ul>
                        </div>
                        <img src="<?php echo $img_dir; ?>img_7.webp" loading="lazy" decoding="async">
                    </div>
                </div>


                <?php set_query_var('review_wrapper_class', 'case_otzyv mob_hidden'); ?>
                <?php get_template_part('template-parts/portfolio/blocks/review'); ?>

            </div>
        </section>



        <section class="right">
            <img id="main_desc" src="<?php echo $img_dir; ?>main_desc.webp" loading="lazy" decoding="async" alt="«GipnoPro» — десктопная версия">
            <img id="main_desc_2" class="mob_hidden" src="<?php echo $img_dir; ?>img_1.webp" loading="lazy" decoding="async" alt="«GipnoPro» — мобильная версия">
            <div class="more_img">
                <img src="<?php echo $img_dir; ?>img_9.webp" loading="lazy" decoding="async" class="shadow border border-white">
                <img src="<?php echo $img_dir; ?>img_10.webp" loading="lazy" decoding="async">
                <div class="columns">
                    <div class="left">
                        <img src="<?php echo $img_dir; ?>img_11.webp" loading="lazy" decoding="async" class="shadow">
                    </div>
                    <div class="right">
                        <img src="<?php echo $img_dir; ?>img_12.webp" loading="lazy" decoding="async">
                    </div>
                </div>

            </div>


            <?php set_query_var('review_wrapper_class', 'case_otzyv desc_hidden'); ?>
            <?php get_template_part('template-parts/portfolio/blocks/review'); ?>

        </section>
    </div>
</main>


<?php get_template_part('template-parts/portfolio/blocks/cta'); ?>