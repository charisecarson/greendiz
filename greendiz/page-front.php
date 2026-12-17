<?php
/**
 * Template Name: Главная (Front)
 * Description: Шаблон для главной страницы-лендинга
 */
get_header(); ?>

<main class="site-main front-page">
    <?php get_template_part('template-parts/front/hero'); ?>
    <?php get_template_part('template-parts/front/about-approach'); ?>
    <?php get_template_part('template-parts/front/specializations'); ?>
    <?php get_template_part('template-parts/front/portfolio'); ?>
    <?php get_template_part('template-parts/front/process'); ?>
    <?php get_template_part('template-parts/front/guarantees'); ?>
    <?php get_template_part('template-parts/front/pricing'); ?>
    <?php get_template_part('template-parts/front/reviews'); ?>
    <?php get_template_part('template-parts/front/faq'); ?>
    <?php get_template_part('template-parts/front/posts'); ?>
    <?php get_template_part('template-parts/front/contact'); ?>

</main>

<?php get_footer(); ?>