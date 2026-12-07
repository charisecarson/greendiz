<?php
$current_id = get_the_ID();

$cases = new WP_Query(array(
    'post_type'      => 'portfolio',
    'posts_per_page' => 12,
    'post__not_in'   => array($current_id),
    'orderby'        => 'date',
));

$total_cases = $cases->post_count;
$has_more    = $total_cases > 3;

if (!$cases->have_posts()) {
    wp_reset_postdata();
    return;
}
?>

<section class="related-cases" aria-label="Другие кейсы">
    <div class="container">
        <div class="related-cases__layout">

            <div class="related-cases__head">
                <h2 class="related-cases__title">Другие <br>кейсы</h2>

                <?php if ($has_more) : ?>
                    <button type="button" class="related-cases__more related-cases__more--desktop" data-action="show-more">
                        <span>Показать ещё</span>
                    </button>
                <?php endif; ?>
            </div>

            <div class="related-cases__grid">
                <?php
                $i = 0;
                while ($cases->have_posts()) : $cases->the_post();
                    $extra = ($i < 3) ? 'is-visible' : 'is-hidden';
                    set_query_var('portfolio_case_id', get_the_ID());
                    set_query_var('portfolio_card_extra_classes', $extra);
                    get_template_part('template-parts/portfolio/blocks/portfolio-card');
                    $i++;
                endwhile;
                wp_reset_postdata();
                ?>
            </div>

            <?php if ($has_more) : ?>
                <div class="related-cases__more--mob">
                    <button type="button" class="related-cases__more" data-action="show-more">
                        <span>Показать ещё</span>
                    </button>
                </div>
            <?php endif; ?>

        </div>
    </div>
</section>

<script>
    (function() {
        const section = document.querySelector('.related-cases');
        if (!section) return;

        const buttons = section.querySelectorAll('[data-action="show-more"]');
        if (!buttons.length) return;

        buttons.forEach(function(btn) {
            btn.addEventListener('click', function() {
                const hidden = section.querySelectorAll('.portfolio__card.is-hidden');
                if (!hidden.length) return;

                const batch = Array.from(hidden).slice(0, 3);
                batch.forEach(function(item, index) {
                    item.classList.remove('is-hidden');
                    void item.offsetWidth;
                    setTimeout(function() {
                        item.classList.add('is-visible');
                    }, index * 80);
                });

                if (hidden.length <= 3) {
                    buttons.forEach(function(b) {
                        b.classList.add('is-gone');
                    });
                }
            });
        });
    })();
</script>