<?php
/**
 * Block: Other services (Another)
 * ACF: dop_list (repeater) → zagolovok | text
 */
$dop_list = get_field('dop_list');

if ($dop_list && is_array($dop_list) && count($dop_list) >= 1) :
?>

<section class="main_section another" aria-label="Другие услуги">
    <div class="container">

        <div class="section_head">
            <div class="section_head__left">
                <div class="section_tag"><span>[</span> другие услуги <span>]</span></div>
                <h2 class="section_title">
                    Чем я могу быть полезна,<br>
                    <span class="color-accent">кроме создания сайта</span>
                </h2>
            </div>
            <div class="another__arrows cursor-hover">
                <button class="another__arrow another__arrow--prev" type="button" aria-label="Предыдущий слайд">
                    <svg width="80" height="12" viewBox="0 0 80 12" fill="none" stroke="currentColor" stroke-width="1" stroke-linecap="round" stroke-linejoin="round">
                        <line x1="2" y1="6" x2="80" y2="6"></line>
                        <path d="M6 1L1 6L6 11"></path>
                    </svg>
                </button>
                <button class="another__arrow another__arrow--next cursor-hover" type="button" aria-label="Следующий слайд">
                    <svg width="80" height="12" viewBox="0 0 80 12" fill="none" stroke="currentColor" stroke-width="1" stroke-linecap="round" stroke-linejoin="round">
                        <line x1="0" y1="6" x2="78" y2="6"></line>
                        <path d="M74 1L79 6L74 11"></path>
                    </svg>
                </button>
            </div>
        </div>

        <div class="another__slider">
            <?php
            $index = 1;
            foreach ($dop_list as $item) :
                $zagolovok = $item['zagolovok'] ?? '';
                $text      = $item['text'] ?? '';

                if (!$zagolovok && !$text) continue;
            ?>
                <article class="another__slide">
                    <div class="another__card">
                        <span class="another__num"><?php echo sprintf('%02d', $index); ?></span>
                        <?php if ($zagolovok) : ?>
                            <h3 class="another__card-title"><?php echo esc_html($zagolovok); ?></h3>
                        <?php endif; ?>
                        <?php if ($text) : ?>
                            <div class="another__text"><?php echo $text; ?></div>
                        <?php endif; ?>
                    </div>
                </article>
            <?php
                $index++;
            endforeach;
            ?>
        </div>

    </div>
</section>

<?php endif; ?>