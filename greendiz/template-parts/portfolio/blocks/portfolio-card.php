<?php

/**
 * Portfolio card template
 *
 * Query vars:
 *   portfolio_case_id            (int)    Post ID
 *   portfolio_card_extra_classes (string) Extra CSS classes (is-visible / is-hidden)
 */

$case_id = get_query_var('portfolio_case_id') ?: get_the_ID();
if (!$case_id || get_post_status($case_id) !== 'publish') return;

$extra = get_query_var('portfolio_card_extra_classes') ?: '';

$post_obj = get_post($case_id);
$slug     = $post_obj ? $post_obj->post_name : '';
$card_type  = get_field('card_type', $case_id);

$classes = 'portfolio__card';
if ($card_type)  $classes .= ' ' . esc_attr($card_type);
if ($slug)  $classes .= ' ' . esc_attr($slug);
if ($extra) $classes .= ' ' . esc_attr($extra);

$zagolovok = get_the_title($case_id);
$opisanie  = get_field('opisanie', $case_id);
$link      = get_field('link', $case_id);
$link_text = get_field('link_text', $case_id);
$permalink = get_permalink($case_id);
$thumb     = get_field('card_img', $case_id);
?>

<a href="<?php echo esc_url($permalink); ?>" class="<?php echo esc_attr($classes); ?>">
    <span class="portfolio__card-arrow" aria-hidden="true">
        <span class="icon-arrow-up-right"></span>
    </span>

    <div class="portfolio__card-content">
        <?php if ($link) :
            $site_label = preg_replace('#^https?://#', '', rtrim($link, '/'));
        ?>
            <span class="portfolio__site-link">
                <span class="icon-link"></span>
                <?php echo esc_html($site_label); ?>
            </span>
        <?php elseif ($link_text) : ?>
            <span class="portfolio__site-link"><?php echo esc_html($link_text); ?></span>
        <?php endif; ?>

        <h3 class="portfolio__card-title"><?php echo esc_html($zagolovok); ?></h3>

        <?php if ($opisanie) : ?>
            <div class="portfolio__card-desc"><?php echo wp_kses_post($opisanie); ?></div>
        <?php endif; ?>

        <?php if (have_rows('tegi')): ?>
            <ul class="tags_list">
                <?php while (have_rows('tegi')): the_row();
                    $tag_item  = get_sub_field('item');
                    if ($tag_item): ?>
                        <li>
                            <span>—</span><?php echo esc_html($tag_item); ?>
                        </li>
                    <?php endif; ?>
                <?php endwhile; ?>
            </ul>
        <?php endif; ?>

    </div>

    <?php if ($thumb) : ?>
        <img src="<?php echo esc_url($thumb); ?>" class="portfolio__card-image">
    <?php endif; ?>
</a>