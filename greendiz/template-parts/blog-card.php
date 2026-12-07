<?php if (! defined('ABSPATH')) exit;

// --- Schema.org JSON-LD (BlogPosting) ---
$schema = array(
    '@context'         => 'https://schema.org',
    '@type'            => 'BlogPosting',
    'headline'         => get_the_title(),
    'url'              => get_permalink(),
    'mainEntityOfPage' => array(
        '@type' => 'WebPage',
        '@id'   => get_permalink(),
    ),
    'datePublished'    => get_the_date('c'),
    'dateModified'     => get_the_modified_date('c'),
);

// Author
$author_name = get_the_author();
if ($author_name) {
    $schema['author'] = array(
        '@type' => 'Person',
        'name'  => $author_name,
    );
}

// Publisher / Organization
$publisher_name = get_bloginfo('name');
$publisher_logo = get_site_icon_url(512);
if (! $publisher_logo) {
    $publisher_logo = get_template_directory_uri() . '/img/logo.png';
}
$schema['publisher'] = array(
    '@type' => 'Organization',
    'name'  => $publisher_name,
    'logo'  => array(
        '@type' => 'ImageObject',
        'url'   => $publisher_logo,
    ),
);

// Image
if (has_post_thumbnail()) {
    $thumb_id   = get_post_thumbnail_id();
    $thumb_data = wp_get_attachment_image_src($thumb_id, 'full');
    if ($thumb_data) {
        $schema['image'] = array(
            '@type'  => 'ImageObject',
            'url'    => $thumb_data[0],
            'width'  => $thumb_data[1],
            'height' => $thumb_data[2],
        );
    }
}

// Description
$excerpt = get_the_excerpt();
if ($excerpt) {
    $schema['description'] = wp_strip_all_tags($excerpt);
}

// Article section (category)
$categories = get_the_category();
if ($categories) {
    $schema['articleSection'] = $categories[0]->name;
}
?>

<script type="application/ld+json">
    <?php echo wp_json_encode($schema, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES); ?>
</script>

<article class="blog-card" id="post-<?php the_ID(); ?>" <?php post_class(); ?>>
    <?php if (has_post_thumbnail()) : ?>
        <a href="<?php the_permalink(); ?>" class="blog-card__thumb" aria-hidden="true" tabindex="-1">
            <?php the_post_thumbnail('medium_large', array('class' => 'blog-card__img', 'alt' => get_the_title())); ?>
        </a>
    <?php endif; ?>

    <div class="blog-card__body">
        <div class="blog-card__meta">
            <?php
            $categories = get_the_category();
            if ($categories) :
                $first_cat = $categories[0];
            ?>
                <a href="<?php echo esc_url(get_category_link($first_cat->term_id)); ?>" class="blog-card__category"><?php echo esc_html($first_cat->name); ?></a>
            <?php endif; ?>
            <time class="blog-card__date" datetime="<?php echo esc_attr(get_the_date('c')); ?>"><?php echo esc_html(get_the_date('d M Y')); ?></time>
        </div>

            <a class="blog-card__title" href="<?php the_permalink(); ?>"><?php the_title(); ?></a>

        <?php if (has_excerpt()) : ?>
            <a href="<?php the_permalink(); ?>">
                <p class="blog-card__excerpt"><?php echo esc_html(wp_trim_words(get_the_excerpt(), 20, '…')); ?></p>
            </a>
        <?php endif; ?>

        <a href="<?php the_permalink(); ?>" class="blog-card__link">
            <span class="icon-arrow-up-right"></span> Читать
        </a>
    </div>
</article>