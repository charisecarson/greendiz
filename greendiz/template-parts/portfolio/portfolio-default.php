<?php
/**
 * Single Portfolio Case Template
 */



while (have_posts()) : the_post();

    $case_id      = get_the_ID();
    $title        = get_the_title();
    $site_link    = get_field('link');
    $site_link_text = get_field('link_text');
    $desc         = get_field('opisanie');
    $task         = get_field('zadacha');
    $result       = get_field('sdelano');
    $tag_ids      = get_field('tegi');
    $year         = get_field('god');
    $client       = get_field('klient');
    $services     = get_field('uslugi');
    $gallery      = get_field('galereya');
    $thumb_url    = get_the_post_thumbnail_url($case_id, 'full');

    $tags = array();
    if (!empty($tag_ids)) {
        $tag_ids = (array) $tag_ids;
        foreach ($tag_ids as $tid) {
            $term = get_term(intval($tid));
            if ($term && !is_wp_error($term)) {
                $tags[] = $term->name;
            }
        }
    }
?>

<main class="site-main">
    <!-- Hero / Cover -->
    <section class="portfolio-single__hero" <?php if ($thumb_url) : ?>style="background-image: url('<?php echo esc_url($thumb_url); ?>');"<?php endif; ?>>
        <div class="container">
            <div class="portfolio-single__hero-inner">
                <?php if ($site_link) :
                    $site_label = preg_replace('#^https?://#', '', rtrim($site_link, '/'));
                ?>
                    <a href="<?php echo esc_url($site_link); ?>" class="portfolio-single__site-link" target="_blank" rel="noopener noreferrer">
                        <span class="icon-link"></span>
                        <span><?php echo esc_html($site_label); ?></span>
                    </a>
                <?php elseif ($site_link_text) : ?>
                    <span class="portfolio-single__site-link"><?php echo esc_html($site_link_text); ?></span>
                <?php endif; ?>

                <h1 class="portfolio-single__title"><?php echo esc_html($title); ?></h1>

                <?php if (!empty($tags)) : ?>
                    <ul class="portfolio-single__tags">
                        <?php foreach ($tags as $tag_name) : ?>
                            <li><?php echo esc_html($tag_name); ?></li>
                        <?php endforeach; ?>
                    </ul>
                <?php endif; ?>
            </div>
        </div>
    </section>

    <!-- Info Bar -->
    <section class="portfolio-single__info">
        <div class="container">
            <div class="portfolio-single__info-grid">
                <?php if ($client) : ?>
                    <div class="portfolio-single__info-item">
                        <span class="portfolio-single__info-label">Клиент</span>
                        <span class="portfolio-single__info-value"><?php echo esc_html($client); ?></span>
                    </div>
                <?php endif; ?>

                <?php if ($year) : ?>
                    <div class="portfolio-single__info-item">
                        <span class="portfolio-single__info-label">Год</span>
                        <span class="portfolio-single__info-value"><?php echo esc_html($year); ?></span>
                    </div>
                <?php endif; ?>

                <?php if ($site_link) : ?>
                    <div class="portfolio-single__info-item">
                        <span class="portfolio-single__info-label">Сайт</span>
                        <a href="<?php echo esc_url($site_link); ?>" class="portfolio-single__info-value" target="_blank" rel="noopener"><?php echo esc_html($site_label); ?></a>
                    </div>
                <?php endif; ?>

                <?php if (!empty($services)) : ?>
                    <div class="portfolio-single__info-item">
                        <span class="portfolio-single__info-label">Услуги</span>
                        <span class="portfolio-single__info-value"><?php echo esc_html(implode(', ', (array) $services)); ?></span>
                    </div>
                <?php endif; ?>
            </div>
        </div>
    </section>

    <!-- Description -->
    <?php if ($desc) : ?>
    <section class="portfolio-single__desc">
        <div class="container">
            <div class="portfolio-single__desc-inner">
                <div class="portfolio-single__desc-text">
                    <?php echo wp_kses_post($desc); ?>
                </div>
            </div>
        </div>
    </section>
    <?php endif; ?>

    <!-- Task & Result -->
    <?php if ($task || $result) : ?>
    <section class="portfolio-single__task-result">
        <div class="container">
            <div class="portfolio-single__task-result-grid">
                <?php if ($task) : ?>
                    <div class="portfolio-single__task-result-col">
                        <h2 class="portfolio-single__task-result-title">Задача</h2>
                        <div class="portfolio-single__task-result-content">
                            <?php echo wp_kses_post($task); ?>
                        </div>
                    </div>
                <?php endif; ?>

                <?php if ($result) : ?>
                    <div class="portfolio-single__task-result-col">
                        <h2 class="portfolio-single__task-result-title">Сделано</h2>
                        <div class="portfolio-single__task-result-content">
                            <?php echo wp_kses_post($result); ?>
                        </div>
                    </div>
                <?php endif; ?>
            </div>
        </div>
    </section>
    <?php endif; ?>

    <!-- Gallery -->
    <?php if (!empty($gallery)) : ?>
    <section class="portfolio-single__gallery">
        <div class="container">
            <div class="portfolio-single__gallery-grid">
                <?php foreach ($gallery as $img) :
                    $img_url = is_array($img) ? $img['url'] : wp_get_attachment_image_url($img, 'large');
                    $img_alt = is_array($img) ? ($img['alt'] ?: $title) : get_post_meta($img, '_wp_attachment_image_alt', true);
                ?>
                    <div class="portfolio-single__gallery-item">
                        <img src="<?php echo esc_url($img_url); ?>" alt="<?php echo esc_attr($img_alt); ?>" loading="lazy">
                    </div>
                <?php endforeach; ?>
            </div>
        </div>
    </section>
    <?php endif; ?>

    <!-- Navigation -->
    <section class="portfolio-single__nav">
        <div class="container">
            <div class="portfolio-single__nav-inner">
                <?php
                $prev = get_previous_post();
                $next = get_next_post();
                ?>

                <?php if ($prev) : ?>
                    <a href="<?php echo esc_url(get_permalink($prev)); ?>" class="portfolio-single__nav-link portfolio-single__nav-link--prev">
                        <span class="portfolio-single__nav-arrow">
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>
                        </span>
                        <span class="portfolio-single__nav-label">Предыдущий проект</span>
                        <span class="portfolio-single__nav-title"><?php echo esc_html(get_the_title($prev)); ?></span>
                    </a>
                <?php else : ?>
                    <span></span>
                <?php endif; ?>

                <a href="<?php echo esc_url(get_post_type_archive_link('portfolio')); ?>" class="portfolio-single__nav-link portfolio-single__nav-link--all">
                    <span class="portfolio-single__nav-label">Все проекты</span>
                </a>

                <?php if ($next) : ?>
                    <a href="<?php echo esc_url(get_permalink($next)); ?>" class="portfolio-single__nav-link portfolio-single__nav-link--next">
                        <span class="portfolio-single__nav-arrow">
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
                        </span>
                        <span class="portfolio-single__nav-label">Следующий проект</span>
                        <span class="portfolio-single__nav-title"><?php echo esc_html(get_the_title($next)); ?></span>
                    </a>
                <?php else : ?>
                    <span></span>
                <?php endif; ?>
            </div>
        </div>
    </section>
</main>

<?php
endwhile;
