<section class="main_section process" aria-label="Процесс работы" id="process">
    <div class="container">
        <div class="process__card">

            <div class="section_head">
                <div class="section_head__left">
                    <div class="section_tag"><span>[</span> что я сделаю для вас <span>]</span></div>
                    <h2 class="section_title">Всё, что нужно <br>для запуска — <span class="process__title-accent">в одном процессе</span></h2>
                </div>
            </div>
            <div class="process__intro">
                <span class="process__intro-dot" aria-hidden="true"></span>
                <p>В любой профессии есть алгоритм.<br>Я не просто рисую красивые страницы, а последовательно строю инструменты для вашего бизнеса — без лишних промежуточных согласований.</p>
            </div>

            <div class="process__timeline">
                <div class="process__track">
                    <div class="process__line" aria-hidden="true">
                        <div class="process__line-progress"></div>
                    </div>
                    <div class="process__indicator" aria-hidden="true">
                        <div class="process__indicator-dot"></div>
                    </div>
                </div>

                <div class="process__steps">
                    <?php
                    $steps = [
                        [
                            'num'    => '01',
                            'title'  => 'Знакомство',
                            'desc'   => ['Бизнес, цели сайта, сроки и бюджет. <br>Созвон или переписка.'],
                            'result' => 'Понимаем цели, задачи и условия',
                        ],
                        [
                            'num'    => '02',
                            'title'  => 'Исследование',
                            'desc'   => ['Анализ ниши, конкурентов, <br>целевой аудитории.', 'Сбор данных для УТП и проектирования.'],
                            'result' => 'Сформировали УТП <br>и позиционирование',
                        ],
                        [
                            'num'    => '03',
                            'title'  => 'Структура и тексты',
                            'desc'   => ['Карта сайта, логика страниц и черновики смысловых блоков.'],
                            'result' => 'Знаем, что и в какой последовательности говорим клиенту',
                        ],
                        [
                            'num'    => '04',
                            'title'  => 'Визуальная концепция и сборка',
                            'desc'   => [
                                'Показываю живой интерактивный эскиз ключевых экранов прямо в браузере, согласуем внешний вид и вносим правки.',
                                'Собираю все страницы, подключаю формы, модули и админку, тестирую на смартфонах и ПК.',
                            ],
                            'result' => 'Вы сразу оцениваете готовый сайт в работе, а не статичную картинку',
                        ],
                        [
                            'num'    => '05',
                            'title'  => 'Запуск',
                            'desc'   => ['Публикация на домене, подключение аналитики, видеоинструкция по редактированию.'],
                            'result' => 'Сайт доступен для пользователей и полностью в ваших руках',
                        ],
                        [
                            'num'    => '06',
                            'title'  => 'Поддержка',
                            'desc'   => ['Правки и доработки в рамках договорённостей <br>при необходимости.'],
                            'result' => 'Стабильная работа и развитие',
                        ],
                    ];
                    $allowed_br = ['br' => []];

                    foreach ($steps as $i => $step) :
                        $step_id = $i + 1;
                    ?>
                        <div class="process__step" data-step="<?php echo $step_id; ?>">
                            <div class="process__step-header">
                                <div class="left">
                                    <span class="process__step-num"><?php echo esc_html($step['num']); ?></span>
                                    <h3 class="process__step-title"><?php echo esc_html($step['title']); ?></h3>
                                </div>
                                <ul class="process__step-desc">
                                    <?php foreach ($step['desc'] as $line) : ?>
                                        <li><?php echo wp_kses($line, $allowed_br); ?></li>
                                    <?php endforeach; ?>
                                </ul>
                            </div>
                        </div>

                        <div class="process__step-result" data-result="<?php echo $step_id; ?>">
                            <span class="process__step-check" aria-hidden="true">✓</span>
                            <span class="process__step-result-text"><?php echo wp_kses($step['result'], $allowed_br); ?></span>
                        </div>
                    <?php endforeach; ?>
                </div>
            </div>

            <div class="process__cta">
                <a href="#contact" class="process__cta-btn cursor-hover">Приступим!</a>
            </div>
        </div>
    </div>

    <div class="process__decor process__decor--top" aria-hidden="true">КОНЦЕПЦИЯ</div>
    <div class="process__decor process__decor--bottom" aria-hidden="true">ЗАПУСК</div>
</section>