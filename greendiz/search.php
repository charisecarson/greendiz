<?php get_header(); ?>

<main class="site-main site-main--blog">

    <!-- Шапка блога -->
    <header class="blog-header">
        <div class="container">

            <?php if (function_exists('yoast_breadcrumb')) : ?>
                <nav class="breadcrumbs">
                    <?php yoast_breadcrumb('', ''); ?>
                </nav>
            <?php endif; ?>

            <h1 class="blog-header__title">Результаты поиска для: <span><?php echo get_search_query(); ?></span></h1>
        </div>
    </header>

    <!-- Список статей -->
    <?php if (have_posts()) : ?>
        <div class="blog-grid">
            <div class="container">
                <div class="blog-grid__inner">
                    <?php while (have_posts()) : the_post(); ?>
                        <?php get_template_part('template-parts/blog-card'); ?>
                    <?php endwhile; ?>
                </div>

                <!-- Пагинация -->
                <nav class="pagination" aria-label="Навигация по страницам">
                    <?php
                    echo paginate_links(array(
                        'prev_text' => '<span class="pagination__arrow pagination__arrow--prev">← Назад</span>',
                        'next_text' => '<span class="pagination__arrow pagination__arrow--next">Вперёд →</span>',
                        'mid_size'  => 2,
                        'type'      => 'list',
                    ));
                    ?>
                </nav>
            </div>
        </div>
    <?php else : ?>
        <div class="blog-empty">
            <div class="container container--narrow">
                <p>Статьи пока не опубликованы. Загляните позже.</p>
            </div>
        </div>
    <?php endif; ?>

    </main>

<?php get_footer(); ?>