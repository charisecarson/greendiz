<?php

/**
 * Template part: Portfolio / Cases block (front page)
 */

$portfolio_query = new WP_Query(array(
    'post_type'      => 'portfolio',
    'posts_per_page' => -1,
    'post_status'    => 'publish',
    'orderby'        => 'date',
    'order'          => 'DESC',
));

if (!$portfolio_query->have_posts()) {
    wp_reset_postdata();
    return;
}

$visible  = 5;
$total    = $portfolio_query->post_count;
$has_more = $total > $visible;
?>

<section id="portfolio" class="main_section portfolio" aria-label="Портфолио">
    <div class="container">

        <div class="section_head">
            <div class="section_head__left">
                <div class="section_tag"><span>[</span> портфолио <span>]</span></div>
                <h2 class="section_title">Несколько проектов, <span>чтобы понять, что я делаю</span></h2>
            </div>
            <div class="section_head__right">
                <p>В моём портфолио лендинги, корпоративные сайты, каталоги, интернет-магазины и приложения. Тут несколько лишь несколько проектов.</p>
            </div>
        </div>

        <div class="portfolio__grid">
            <?php
            $i = 0;
            while ($portfolio_query->have_posts()) : $portfolio_query->the_post();
                $extra = ($i < $visible) ? 'is-visible' : 'is-hidden';

                set_query_var('portfolio_case_id', get_the_ID());
                set_query_var('portfolio_card_extra_classes', $extra);
                get_template_part('template-parts/portfolio/blocks/portfolio-card');
                $i++;
            endwhile;
            wp_reset_postdata();
            ?>

            <?php if ($has_more) : ?>
                <div class="portfolio__more-wrap">
                    <button type="button" class="portfolio__more" data-action="show-more">
                        <span>Показать<br>ещё</span>
                    </button>
                </div>
            <?php endif; ?>
        </div>
    </div>
</section>

<script>
    (function() {
        const section = document.getElementById('portfolio');
        if (!section) return;

        const btn = section.querySelector('[data-action="show-more"]');
        if (!btn) return;

        btn.addEventListener('click', function() {
            const hidden = section.querySelectorAll('.portfolio__card.is-hidden');
            if (!hidden.length) return;

            const batch = Array.from(hidden).slice(0, 5);
            batch.forEach(function(item, index) {
                item.classList.remove('is-hidden');
                void item.offsetWidth;
                setTimeout(function() {
                    item.classList.add('is-visible');
                }, index * 80);
            });

            if (hidden.length <= 5) {
                btn.classList.add('is-gone');
            }
        });
    })();
</script>