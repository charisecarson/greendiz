<section class="main_section guarantees" aria-label="Гарантии и поддержка">
    <div class="container">
 
        <div class="section_head sticky">
            <div class="section_head__left">
                <div class="section_tag"><span>[</span> после запуска <span>]</span></div>
                <h2 class="section_title"><span>Гарантии и поддержка</span></h2>
            </div>
            <div class="section_head__right">
                <p>Сайт — это только начало.<br> Я остаюсь на связи, чтобы всё работало стабильно<br> и приносило результат.</p>
            </div>
        </div>


        <div class="guarantees__grid">
            <article class="guarantees-card">
                <span class="guarantees-card__num">01</span>
                <h3 class="guarantees-card__title">30 дней правок</h3>
                <p class="guarantees-card__text">После запуска бесплатно исправляю мелкие баги и шлифую детали. Вы не останетесь один на один с новым сайтом.</p>
            </article>

            <article class="guarantees-card">
                <span class="guarantees-card__num">02</span>
                <h3 class="guarantees-card__title">Инструкция к сайту</h3>
                <p class="guarantees-card__text">Провожу инструктаж по работе с админкой в формате созвона с видеофиксацией, чтобы вы могли вернуться к нему в любой момент.</p>
            </article>

            <article class="guarantees-card">
                <span class="guarantees-card__num">03</span>
                <h3 class="guarantees-card__title">Техническая поддержка</h3>
                <p class="guarantees-card__text">Помогаю с хостингом, доменом, SSL, почтой и резервными копиями. Можно обращаться в течение 3 месяцев после сдачи проекта.</p>
            </article>

            <article class="guarantees-card">
                <span class="guarantees-card__num">04</span>
                <h3 class="guarantees-card__title">Быстрые доработки</h3>
                <p class="guarantees-card__text">Нужно добавить раздел, поменять текст или запустить акцию? Мелкие задачи делаю в течение 1–2 рабочих дней по фиксированной ставке.</p>
            </article>

            <article class="guarantees-card">
                <span class="guarantees-card__num">05</span>
                <h3 class="guarantees-card__title">Подписка на поддержку</h3>
                <p class="guarantees-card__text">Если вам регулярно требуются небольшие изменения на сайте, есть возможность оформить подписку с фиксированной ценой на определенное количество часов в месяц.</p>
            </article>

            <div class="guarantees__decor-circle" aria-hidden="true"></div>
        </div>
    </div>



    <?php
    /**
     * Block: Other services (Another)
     * ACF: dop_list (repeater) → zagolovok | text
     */
    $dop_list = get_field('dop_list');

    if ($dop_list && is_array($dop_list) && count($dop_list) >= 1) :
    ?>

        <div class="container another">

            <div class="section_head">
                <div class="section_head__left">
                    <div class="section_tag"><span>[</span> другие услуги <span>]</span></div>
                    <h2 class="section_title">
                        <span>Чем я могу быть полезна,</span>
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
    <?php endif; ?>
</section>