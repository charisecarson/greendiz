<section id="about" class="main_section about" aria-label="Почему я">

    <div class="container">

        <div class="section_head">
            <div class="section_head__left">
                <div class="section_tag"><span>[</span> почему я <span>]</span></div>
                <h2 class="section_title">Немного обо мне <span>и моем подходе <br>к сайтам</span></h2>
            </div>
            <div class="section_head__right">
                <?php
                $opisanie = get_field('tekst-opisanie');
                if ($opisanie) {
                    echo '<p>' . nl2br(wp_kses_post($opisanie)) . '</p>';
                }
                ?>
            </div>
        </div>

        <?php
        $tezisy = get_field('tezisy');

        // Хелпер: вывод тегов deskriptor по индексу (без цикла по карточкам)
        $render_tags = function ($idx) use ($tezisy) {
            $tags = isset($tezisy[$idx]['deskriptor']) && is_array($tezisy[$idx]['deskriptor'])
                ? $tezisy[$idx]['deskriptor']
                : [];
            if (empty($tags)) {
                return;
            }
            $safe = array_map('wp_kses_post', $tags);
            echo '<ul class="about-card__tags"><li>' . implode('</li><li>', $safe) . '</li></ul>';
        };
        ?>

        <!-- ===== ДЕСКТОП: таблица ===== -->
        <table class="about__table about__table--desktop">
            <tbody>
                <tr class="about__tr_1">
                    <td colspan="2" class="about__cell about__cell--top">
                        <div class="about__cell-inner">

                            <!-- [0] Думаю как клиент… -->
                            <article class="about-card about-card--blue about-card--think">
                                <?php if (!empty($tezisy[0]['zagolovok'])) : ?>
                                    <h3 class="about-card__title"><?php echo wp_kses_post($tezisy[0]['zagolovok']); ?></h3>
                                <?php endif; ?>
                                <?php if (!empty($tezisy[0]['tekst'])) : ?>
                                    <p class="about-card__text"><?php echo wp_kses_post($tezisy[0]['tekst']); ?></p>
                                <?php endif; ?>
                            </article>

                            <!-- [1] Дизайн — инструмент… -->
                            <article class="about-card about-card--blue about-card--design">
                                <?php if (!empty($tezisy[1]['zagolovok'])) : ?>
                                    <h3 class="about-card__title"><?php echo wp_kses_post($tezisy[1]['zagolovok']); ?></h3>
                                <?php endif; ?>
                                <?php if (!empty($tezisy[1]['tekst'])) : ?>
                                    <p class="about-card__text"><?php echo wp_kses_post($tezisy[1]['tekst']); ?></p>
                                <?php endif; ?>
                            </article>
                        </div>
                    </td>
                    <td rowspan="2" class="about__cell about__cell--seo">
                        <!-- [2] Готовность к продвижению -->
                        <article class="about-card about-card--white about-card--seo">
                            <div class="about-card__badge about-card__badge--top" aria-hidden="true">
                                <span class="icon-globe"></span>
                            </div>
                            <?php if (!empty($tezisy[2]['zagolovok'])) : ?>
                                <h3 class="about-card__title"><?php echo wp_kses_post($tezisy[2]['zagolovok']); ?></h3>
                            <?php endif; ?>
                            <?php $render_tags(2); ?>
                            <?php if (!empty($tezisy[2]['tekst'])) : ?>
                                <p class="about-card__text"><?php echo wp_kses_post($tezisy[2]['tekst']); ?></p>
                            <?php endif; ?>
                            <a href="#" class="about-card__link">Почему это важно</a>
                        </article>
                    </td>
                </tr>
                <tr class="about__tr_2">
                    <td rowspan="2" class="about__cell about__cell--mobile">
                        <!-- [3] Мобильная версия… -->
                        <article class="about-card about-card--white about-card--mobile">
                            <div class="about-card__badge about-card__badge--bottom" aria-hidden="true">
                                <span class="icon-pie-chart"></span>
                            </div>
                            <?php if (!empty($tezisy[3]['zagolovok'])) : ?>
                                <h3 class="about-card__title"><?php echo wp_kses_post($tezisy[3]['zagolovok']); ?></h3>
                            <?php endif; ?>
                            <?php if (!empty($tezisy[3]['tekst'])) : ?>
                                <p class="about-card__text"><?php echo wp_kses_post($tezisy[3]['tekst']); ?></p>
                            <?php endif; ?>
                            <a href="#" class="about-card__link">Подробнее</a>
                        </article>
                    </td>
                    <td class="about__cell about__cell--tools">
                        <!-- [4] Современные инструменты… -->
                        <article class="about-card about-card--blue about-card--tools">
                            <?php if (!empty($tezisy[4]['zagolovok'])) : ?>
                                <h3 class="about-card__title"><?php echo wp_kses_post($tezisy[4]['zagolovok']); ?></h3>
                            <?php endif; ?>
                            <?php $render_tags(4); ?>
                            <?php if (!empty($tezisy[4]['tekst'])) : ?>
                                <p class="about-card__text"><?php echo wp_kses_post($tezisy[4]['tekst']); ?></p>
                            <?php endif; ?>
                        </article>
                    </td>
                </tr>
                <tr class="about__tr_3">
                    <td colspan="2" class="about__cell about__cell--bottom">
                        <div class="about__cell-inner">
                            <!-- [5] Прозрачность… -->
                            <article class="about-card about-card--blue about-card--trans">
                                <?php if (!empty($tezisy[5]['zagolovok'])) : ?>
                                    <h3 class="about-card__title"><?php echo wp_kses_post($tezisy[5]['zagolovok']); ?></h3>
                                <?php endif; ?>
                                <?php if (!empty($tezisy[5]['tekst'])) : ?>
                                    <p class="about-card__text"><?php echo wp_kses_post($tezisy[5]['tekst']); ?></p>
                                <?php endif; ?>
                            </article>

                            <!-- [6] Клиенты по рекомендации… -->
                            <article class="about-card about-card--blue about-card--clients">
                                <?php if (!empty($tezisy[6]['zagolovok'])) : ?>
                                    <h3 class="about-card__title"><?php echo wp_kses_post($tezisy[6]['zagolovok']); ?></h3>
                                <?php endif; ?>
                                <?php if (!empty($tezisy[6]['tekst'])) : ?>
                                    <p class="about-card__text"><?php echo wp_kses_post($tezisy[6]['tekst']); ?></p>
                                <?php endif; ?>
                            </article>

                            <button type="button" class="about__toggle cursor-hover" aria-expanded="false" aria-label="Показать больше информации">
                                <span class="about__toggle-icon" aria-hidden="true">+</span>
                                <span class="about__toggle-text">Посмотреть кейсы</span>
                            </button>
                        </div>
                    </td>
                </tr>
            </tbody>
        </table>

        <div class="about__extra about__extra--desktop" aria-hidden="true">
            <div class="about__extra-inner">
                <!-- [7] Повышение квалификации -->
                <article class="about-card about-card--blue about-card--extra about-card--qual">
                    <?php if (!empty($tezisy[7]['zagolovok'])) : ?>
                        <h3 class="about-card__title"><?php echo wp_kses_post($tezisy[7]['zagolovok']); ?></h3>
                    <?php endif; ?>
                    <?php if (!empty($tezisy[7]['tekst'])) : ?>
                        <p class="about-card__text"><?php echo wp_kses_post($tezisy[7]['tekst']); ?></p>
                    <?php endif; ?>
                </article>

                <!-- [8] Знания в смежных сегментах -->
                <article class="about-card about-card--blue about-card--extra about-card--knowledge-1">
                    <?php if (!empty($tezisy[8]['zagolovok'])) : ?>
                        <h3 class="about-card__title"><?php echo wp_kses_post($tezisy[8]['zagolovok']); ?></h3>
                    <?php endif; ?>
                    <?php if (!empty($tezisy[8]['tekst'])) : ?>
                        <p class="about-card__text"><?php echo wp_kses_post($tezisy[8]['tekst']); ?></p>
                    <?php endif; ?>
                </article>

                <!-- [9] Аналитика и оптимизация -->
                <article class="about-card about-card--blue about-card--extra about-card--knowledge-2">
                    <?php if (!empty($tezisy[9]['zagolovok'])) : ?>
                        <h3 class="about-card__title"><?php echo wp_kses_post($tezisy[9]['zagolovok']); ?></h3>
                    <?php endif; ?>
                    <?php if (!empty($tezisy[9]['tekst'])) : ?>
                        <p class="about-card__text"><?php echo wp_kses_post($tezisy[9]['tekst']); ?></p>
                    <?php endif; ?>
                </article>
            </div>
        </div>








        <!-- ===== МОБИЛЬНАЯ ВЕРСИЯ: stacking cards ===== -->
        <div class="about__mobile">

            <!-- [0] Думаю как клиент… -->
            <article class="about-card art_1" data-stack-index="0">
                <?php if (!empty($tezisy[0]['zagolovok'])) : ?>
                    <h3 class="about-card__title"><?php echo wp_kses_post($tezisy[0]['zagolovok']); ?></h3>
                <?php endif; ?>
                <?php if (!empty($tezisy[0]['tekst'])) : ?>
                    <p class="about-card__text"><?php echo wp_kses_post($tezisy[0]['tekst']); ?></p>
                <?php endif; ?>
                <div class="num">01</div>
            </article>

            <!-- [1] Дизайн — инструмент… -->
            <article class="about-card art_2" data-stack-index="1">
                <?php if (!empty($tezisy[1]['zagolovok'])) : ?>
                    <h3 class="about-card__title"><?php echo wp_kses_post($tezisy[1]['zagolovok']); ?></h3>
                <?php endif; ?>
                <?php if (!empty($tezisy[1]['tekst'])) : ?>
                    <p class="about-card__text"><?php echo wp_kses_post($tezisy[1]['tekst']); ?></p>
                <?php endif; ?>
                <div class="num">02</div>
            </article>

            <!-- [2] Готовность к продвижению -->
            <article class="about-card about-card--white art_3" data-stack-index="2">
                <?php if (!empty($tezisy[2]['zagolovok'])) : ?>
                    <h3 class="about-card__title"><?php echo wp_kses_post($tezisy[2]['zagolovok']); ?></h3>
                <?php endif; ?>
                <?php $render_tags(2); ?>
                <?php if (!empty($tezisy[2]['tekst'])) : ?>
                    <p class="about-card__text"><?php echo wp_kses_post($tezisy[2]['tekst']); ?></p>
                <?php endif; ?>
                <div class="num">03</div>
            </article>

            <!-- [3] Мобильная версия… -->
            <article class="about-card about-card--white art_4" data-stack-index="3">
                <?php if (!empty($tezisy[3]['zagolovok'])) : ?>
                    <h3 class="about-card__title"><?php echo wp_kses_post($tezisy[3]['zagolovok']); ?></h3>
                <?php endif; ?>
                <?php if (!empty($tezisy[3]['tekst'])) : ?>
                    <p class="about-card__text"><?php echo wp_kses_post($tezisy[3]['tekst']); ?></p>
                <?php endif; ?>
                <div class="num">04</div>
            </article>

            <!-- [4] Современные инструменты… -->
            <article class="about-card about-card--white art_5" data-stack-index="4">
                <?php if (!empty($tezisy[4]['zagolovok'])) : ?>
                    <h3 class="about-card__title"><?php echo wp_kses_post($tezisy[4]['zagolovok']); ?></h3>
                <?php endif; ?>
                <?php $render_tags(4); ?>
                <?php if (!empty($tezisy[4]['tekst'])) : ?>
                    <p class="about-card__text"><?php echo wp_kses_post($tezisy[4]['tekst']); ?></p>
                <?php endif; ?>
                <div class="num">05</div>
            </article>

            <!-- [7] Повышение квалификации -->
            <!-- [8] Знания в смежных сегментах -->
            <article class="about-card art_6" data-stack-index="7">
                <h3 class="about-card__title">Знания в смежных сегментах и постоянное повышение квалификации</h3>
                <?php if (!empty($tezisy[8]['tekst'])) : ?>
                    <p class="about-card__text"><?php echo wp_kses_post($tezisy[8]['tekst']); ?></p>
                <?php endif; ?>
                <?php if (!empty($tezisy[7]['tekst'])) : ?>
                    <p class="about-card__text"><?php echo wp_kses_post($tezisy[7]['tekst']); ?></p>
                <?php endif; ?>
                <div class="num">06</div>
            </article>

            <!-- [5] Прозрачность… -->
            <!-- [6] Клиенты по рекомендации… -->
            <article class="about-card art_7" data-stack-index="5">
                <?php if (!empty($tezisy[5]['zagolovok'])) : ?>
                    <p class="about-card__text"><?php echo wp_kses_post($tezisy[5]['zagolovok']); ?></p>
                <?php endif; ?>
                <?php if (!empty($tezisy[5]['tekst'])) : ?>
                    <p class="about-card__text"><?php echo wp_kses_post($tezisy[5]['tekst']); ?></p>
                <?php endif; ?>
                <p></p>
                <?php if (!empty($tezisy[6]['zagolovok'])) : ?>
                    <h3 class="about-card__title"><?php echo wp_kses_post($tezisy[6]['zagolovok']); ?><?php echo wp_kses_post($tezisy[6]['tekst']); ?></h3>
                <?php endif; ?>
                <div class="num">07</div>
            </article>

        </div>

    </div>
</section>

<!-- ===== МОДАЛЬНОЕ ОКНО ===== -->
<div class="popup-overlay" id="popupOverlay" aria-hidden="true">
    <div class="popup-window" role="dialog" aria-modal="true" aria-labelledby="popupTitle">
        <button class="popup-close" id="popupClose" aria-label="Закрыть окно">
            <span class="popup-close-icon" aria-hidden="true">&times;</span>
        </button>
        <div class="popup-content">
            <h3 id="popupTitle" class="popup-title">Заголовок</h3>
            <div id="popupContent" class="popup-text"></div>
        </div>
    </div>
</div>

<script>
    (function() {
        const overlay = document.getElementById('popupOverlay');
        const closeBtn = document.getElementById('popupClose');
        const popupTitle = document.getElementById('popupTitle');
        const popupContent = document.getElementById('popupContent');

        const texts = {
            seo: {
                title: 'Готовность сайта к продвижению',
                body: `
                Готовность сайта к SEO, GEO и ИИ-алгоритмам — это фундамент выживания бизнеса, без которого ресурс остается «невидимкой» для клиентов.
                    <ul>
                        <li>Комплексная адаптация гарантирует, что компания появится в картах, соцсетях и ответах нейросетей при любом запросе.</li>
                        <li>Интеграция метрик превращает хаотичные траты на рекламу в прозрачный, управляемый и прогнозируемый процесс.</li>
                    </ul>
                    В результате вы получаете автономный инструмент продаж, который стабильно генерирует лиды и окупает вложенные инвестиции.
                `
            },
            mobile: {
                title: 'Мобильная версия важнее десктопной',
                body: `
                    Мобильная адаптация «с первого пикселя» критически важна для коммерческого успеха сайта. 
                    Поисковые системы (включая Google и ЯНДЕКС) используют принцип mobile-first индексации, при котором для оценки, 
                    сканирования и ранжирования сайтов в первую очередь применяется их мобильная версия, а не десктопная.
                    Без безупречной верстки проект потеряет позиции. Мгновенная загрузка и удобный интерфейс удерживают пользователей, не позволяя им уйти к конкурентам.
                `
            }
        };

        function openPopup(type) {
            const data = texts[type];
            if (!data) return;
            popupTitle.textContent = data.title;
            popupContent.innerHTML = data.body;
            overlay.classList.add('active');
            overlay.setAttribute('aria-hidden', 'false');
        }

        function closePopup() {
            overlay.classList.remove('active');
            overlay.setAttribute('aria-hidden', 'true');
        }

        closeBtn.addEventListener('click', closePopup);

        overlay.addEventListener('click', function(e) {
            if (e.target === overlay) closePopup();
        });

        document.addEventListener('keydown', function(e) {
            if (e.key === 'Escape' && overlay.classList.contains('active')) {
                closePopup();
            }
        });

        document.querySelectorAll('.about-card__link').forEach(function(link) {
            link.addEventListener('click', function(e) {
                e.preventDefault();
                const card = link.closest('.about-card');
                if (!card) return;

                let type = null;
                if (card.classList.contains('about-card--seo') || card.classList.contains('about-card--stack-seo')) {
                    type = 'seo';
                } else if (card.classList.contains('about-card--mobile') || card.classList.contains('about-card--stack-mobile')) {
                    type = 'mobile';
                }

                if (type) openPopup(type);
            });
        });
    })();
</script>