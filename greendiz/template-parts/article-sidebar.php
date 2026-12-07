<?php
/**
 * Сайдбар для статьи
 */
?>
<aside class="article__sidebar" aria-label="Боковая панель">

    <!-- Виджет: поиск -->
    <div class="widget">
        <h3 class="widget__title">Поиск</h3>
        <form role="search" method="get" class="widget__search-form" action="<?php echo esc_url(home_url('/')); ?>">
            <input type="search" class="widget__search-input" placeholder="Найти..." value="<?php echo get_search_query(); ?>" name="s" />
            <button type="submit" class="widget__search-btn" aria-label="Найти">
                <i class="icon-search" aria-hidden="true"></i>
            </button>
        </form>
    </div>

    <!-- Виджет: рубрики -->
    <div class="widget">
        <h3 class="widget__title">Рубрики</h3>
        <ul class="widget__list">
            <?php
            $categories = get_categories(array('orderby' => 'name', 'order' => 'ASC'));
            foreach ($categories as $cat) :
            ?>
                <li class="widget__item">
                    <a href="<?php echo esc_url(get_category_link($cat->term_id)); ?>" class="widget__link">
                        <span class="widget__link-text"><?php echo esc_html($cat->name); ?></span>
                        <span class="widget__link-count"><?php echo intval($cat->count); ?></span>
                    </a>
                </li>
            <?php endforeach; ?>
        </ul>
    </div>

    <!-- Виджет: популярные записи -->
    <div class="widget">
        <h3 class="widget__title">Популярное</h3>
        <ul class="widget__post-list">
            <?php
            $popular = new WP_Query(array(
                'posts_per_page' => 4,
                'orderby'        => 'comment_count',
                'order'          => 'DESC',
            ));
            if ($popular->have_posts()) :
                while ($popular->have_posts()) : $popular->the_post();
            ?>
                    <li class="widget__post-item">
                        <?php if (has_post_thumbnail()) : ?>
                            <a href="<?php the_permalink(); ?>" class="widget__post-thumb">
                                <?php the_post_thumbnail('thumbnail', array('class' => 'widget__post-img', 'alt' => get_the_title())); ?>
                            </a>
                        <?php endif; ?>
                        <div class="widget__post-body">
                            <a href="<?php the_permalink(); ?>" class="widget__post-title"><?php echo esc_html(get_the_title()); ?></a>
                            <time class="widget__post-date" datetime="<?php echo get_the_date('c'); ?>"><?php echo get_the_date('j F Y'); ?></time>
                        </div>
                    </li>
            <?php
                endwhile;
                wp_reset_postdata();
            endif;
            ?>
        </ul>
    </div>

</aside>