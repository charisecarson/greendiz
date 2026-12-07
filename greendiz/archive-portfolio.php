<?php
get_header();
?>

<main class="site-main site-main--portfolio">
    <!-- Шапка  -->
    <header class="blog-header">
        <div class="container">
            <?php if (function_exists('yoast_breadcrumb')) : ?>
                <nav class="breadcrumbs">
                    <?php yoast_breadcrumb('', ''); ?>
                </nav>
            <?php endif; ?>

            <h1 class="blog-header__title">ВСЕ ПРОЕКТЫ</h1>
        </div>
    </header>





    <section class="portfolio_list" aria-label="Портфолио">
        <div class="container">

            <?php
            $portfolio_query = new WP_Query(array(
                'post_type'      => 'portfolio',
                'posts_per_page' => -1,
                'post_status'    => 'publish',
                'orderby'        => 'date',
                'order'          => 'DESC',
            ));

            if ($portfolio_query->have_posts()) :
            ?>
                <div class="portfolio__grid">
                    <?php while ($portfolio_query->have_posts()) : $portfolio_query->the_post();
                        set_query_var('portfolio_case_id', get_the_ID());
                        set_query_var('portfolio_card_extra_classes', '');
                        get_template_part('template-parts/portfolio/blocks/portfolio-card');
                    endwhile; ?>
                </div>
            <?php
                wp_reset_postdata();
            else :
            ?>
                <p class="portfolio__empty">Проекты пока не добавлены.</p>
            <?php endif; ?>
        </div>
    </section>
</main>

<?php get_footer(); ?>