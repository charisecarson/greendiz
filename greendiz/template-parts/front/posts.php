<?php
$articles = get_field('poleznye_stati');

if ($articles && is_array($articles) && count($articles) >= 1) :
    $total = count($articles);
?>

    <section class="main_section posts" aria-label="Полезные статьи">
        <div class="container">



            <div class="section_head">
                <div class="section_head__left">
                <div class="section_tag"><span>[</span> информация <span>]</span></div>
                    <h2 class="section_title">Полезные статьи</h2>
                </div>
                <div class="posts__arrows">
                    <button class="posts__arrow posts__arrow--prev" type="button" aria-label="Предыдущая статья">
                        <svg width="80" height="12" viewBox="0 0 80 12" fill="none" stroke="currentColor" stroke-width="1" stroke-linecap="round" stroke-linejoin="round">
                            <line x1="2" y1="6" x2="80" y2="6"></line>
                            <path d="M6 1L1 6L6 11"></path>
                        </svg>
                    </button>
                    <button class="posts__arrow posts__arrow--next" type="button" aria-label="Следующая статья">
                        <svg width="80" height="12" viewBox="0 0 80 12" fill="none" stroke="currentColor" stroke-width="1" stroke-linecap="round" stroke-linejoin="round">
                            <line x1="0" y1="6" x2="78" y2="6"></line>
                            <path d="M74 1L79 6L74 11"></path>
                        </svg>
                    </button>
                </div>
            </div>




            <div class="posts__list">
                <?php
                $i = 1;
                foreach ($articles as $article) :
                    $title   = $article['zagolovok'] ?? '';
                    $desc    = $article['kratkoe_opisanie'] ?? '';
                    $tags    = $article['tegi'] ?? '';
                    $link_id = $article['ssylka_na_statyu'] ?? '';
                    $link    = $link_id ? get_permalink(intval($link_id)) : '#';
                    if (!$title) continue;
                ?>
                    <article class="posts__item<?php echo ($i === 2) ? ' is-open' : ''; ?>" data-index="<?php echo $i - 1; ?>">
                        <div class="posts__item-inner">
                            <span class="posts__num"><?php echo sprintf('%02d', $i); ?></span>

                            <div class="posts__collapsed">
                                <h3 class="posts__collapsed-title"><?php echo esc_html($title); ?></h3>
                            </div>

                            <div class="posts__expanded">
                                <h3 class="posts__expanded-title"><?php echo esc_html($title); ?></h3>
                                <?php if ($desc) : ?>
                                    <div class="posts__desc"><?php echo wp_kses_post($desc); ?></div>
                                <?php endif; ?>
                                <div class="posts__footer">
                                    <a href="<?php echo esc_url($link); ?>" class="posts__read-btn cursor-hover">
                                        <span>Читать</span>
                                    </a>
                                    <?php if ($tags) : ?>
                                        <span class="posts__tags"><?php echo esc_html($tags); ?></span>
                                    <?php endif; ?>
                                </div>
                            </div>
                        </div>
                    </article>
                <?php
                    $i++;
                endforeach;
                ?>

                <?php
                $blog_url = get_permalink(get_option('page_for_posts')) ?: home_url('/');
                ?>
                <a href="<?php echo esc_url($blog_url); ?>" class="posts__item posts__item--all cursor-hover">
                    <div class="posts__item-inner">
                        <span class="posts__all-icon" aria-hidden="true">
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                                <line x1="7" y1="17" x2="17" y2="7"></line>
                                <polyline points="7 7 17 7 17 17"></polyline>
                            </svg>
                        </span>
                        <span class="posts__collapsed-title posts__all-title">Все статьи</span>
                        <span class="posts__num posts__num--all"><?php echo sprintf('%02d', $i); ?></span>
                    </div>
                </a>
            </div>
        </div>
    </section>

<?php endif; ?>