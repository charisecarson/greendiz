<?php

/**
 * Template Name: Кейс портфолио 
 */

get_header();

$img_dir = get_template_directory_uri() . '/img/portfolio/alpuzunkol/';
$opisanie_full    = get_field('opisanie_full');
$tegi_terms = get_field('tegi');
$zadacha = get_field('zadacha');
$reshenie = get_field('reshenie');
$otzyv = get_field('otzyv');

?>



<main class="portfolio_case case_type_1 alpuzunkol">
    <div class="container">
        <section class="left">

            <?php if (function_exists('yoast_breadcrumb')) : ?>
                <nav class="breadcrumbs">
                    <?php yoast_breadcrumb('', ''); ?>
                </nav>
            <?php endif; ?>

            <div class="main_info">
                <img src="<?php echo $img_dir; ?>logo.svg" alt="Альплагерь Узункол — логотип">
                <div class="text">
                    <a href="https://alpuzunkol.ru" class="case_link" target="_blank" rel="noopener noreferrer"><span class="icon-link"></span> alpuzunkol.ru</a>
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

            <img id="main_mob" class="desc_hidden" src="<?php echo $img_dir; ?>main_mob.jpg" alt="Альплагерь Узункол — десктопная версия">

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
                        <img src="<?php echo $img_dir; ?>text.png" loading="lazy" decoding="async" class="text">
                        <img src="<?php echo $img_dir; ?>alpuzunkol_4.webp" loading="lazy" decoding="async" class="shadow">
                        <img src="<?php echo $img_dir; ?>alpuzunkol_5.webp" loading="lazy" decoding="async" class="shadow">
                        <img src="<?php echo $img_dir; ?>alpuzunkol_6.webp" loading="lazy" decoding="async" class="shadow">
                        <img src="<?php echo $img_dir; ?>alpuzunkol_7.webp" loading="lazy" decoding="async" class="shadow">
                        <img src="<?php echo $img_dir; ?>alpuzunkol_8.webp" loading="lazy" decoding="async" class="shadow">
                    </div>
                    <div class="right">
                        <img src="<?php echo $img_dir; ?>alpuzunkol_3.webp" loading="lazy" decoding="async" class="shadow">
                        <div class="tree-menu">
                            <h6>Карта сайта</h6>
                            <ul>
                                <li>
                                    <span class="label">Главная</span>
                                    <ul>
                                        <li><span class="label">Презентация района</span></li>
                                        <li><span class="label">Возможности для обеих ЦА</span></li>
                                        <li><span class="label">Услуги</span></li>
                                        <li><span class="label">Отзывы</span></li>
                                        <li><span class="label">Как добраться</span></li>
                                    </ul>
                                </li>
                                <li>
                                    <span class="label">Для альпинистов</span>
                                    <ul>
                                        <li><span class="label">Учебные смены</span></li>
                                        <li><span class="label">Учебная программа</span></li>
                                        <li><span class="label">Список маршрутов</span></li>
                                        <li><span class="label">Список вещей и снаряжения</span></li>
                                    </ul>
                                </li>
                                <li>
                                    <span class="label">Для туристов</span>
                                    <ul>
                                        <li><span class="label">Экскурсии</span></li>
                                        <li><span class="label">Описания маршрутов</span></li>
                                        <li><span class="label">Сезонные дары природы</span></li>
                                    </ul>
                                </li>
                                <li>
                                    <span class="label">Проживание</span>
                                    <ul>
                                        <li><span class="label">Коттеджи</span></li>
                                        <li><span class="label">Гостевые комнаты</span></li>
                                        <li><span class="label">Кемпинг</span></li>
                                    </ul>
                                </li>
                                <li><span class="label">Питание</span></li>
                                <li>
                                    <span class="label">Услуги</span>
                                    <ul>
                                        <li><span class="label">Баня</span></li>
                                        <li><span class="label">Трансфер</span></li>
                                        <li><span class="label">Пропуск в приграничную зону</span></li>
                                    </ul>
                                </li>
                                <li><span class="label">Фото</span></li>
                                <li>
                                    <span class="label">Статьи</span>
                                    <ul>
                                        <li><span class="label">Погода в Узунколе</span></li>
                                        <li><span class="label">Пограничный режим</span></li>
                                        <li><span class="label">Основные вершины района</span></li>
                                        <li><span class="label">Архивные фотографии альплагеря</span></li>
                                        <li><span class="label">История альплагеря</span></li>
                                        <li><span class="label">...</span></li>
                                    </ul>
                                </li>
                                <li><span class="label">Контакты</span></li>
                            </ul>
                        </div>
                        <img src="<?php echo $img_dir; ?>alpuzunkol_9.webp" loading="lazy" decoding="async" class="shadow">
                        <img src="<?php echo $img_dir; ?>alpuzunkol_10.webp" loading="lazy" decoding="async" class="shadow">
                    </div>
                </div>
            </div>
        </section>



        <section class="right">
            <img id="main_desc" src="<?php echo $img_dir; ?>main_desc.png" loading="lazy" decoding="async" alt="Альплагерь Узункол — десктопная версия">
            <img id="main_desc_2" class="mob_hidden" src="<?php echo $img_dir; ?>alpuzunkol_1.webp" loading="lazy" decoding="async" alt="Альплагерь Узункол — мобильная версия">
            <?php set_query_var('review_wrapper_class', 'case_otzyv'); ?>
            <?php get_template_part('template-parts/portfolio/blocks/review'); ?>

        </section>
    </div>
</main>

<?php get_template_part('template-parts/portfolio/blocks/analytics'); ?>
<?php get_template_part('template-parts/portfolio/blocks/cta'); ?>