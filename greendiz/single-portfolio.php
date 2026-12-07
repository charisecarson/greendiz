<?php
/**
 * Single Portfolio — router template
 */

get_header();

$template = get_field('shablon_stranicy') ?: 'default';
$template_file = 'template-parts/portfolio/portfolio-' . sanitize_file_name($template) . '.php';
if (locate_template($template_file)) {
    get_template_part('template-parts/portfolio/portfolio', $template);
} else {
    get_template_part('template-parts/portfolio/portfolio', 'default');
}

get_template_part('template-parts/portfolio/blocks/related-cases');
get_footer();