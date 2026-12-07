<?php

/**
 * Template Name: Кейс портфолио — «Вдох с котом»
 */

if (!did_action('get_header')) {
    get_header();
}

$img = get_template_directory_uri() . '/img/portfolio/vdoh/';
$app_url = 'https://vdoh-s-kotom.ru';
$psy_url = 'https://psy.greendiz.ru';

$slides = array(
    array('breath',    'Дыхание',          'Кот показывает вдох и выдох, задавая спокойный темп. Ритм, образ, звук и вибрация настраиваются.'),
    array('views',     'Десять образов',   'Круг, одуванчик, спираль, волна и другие — можно выбрать образ, на который приятно смотреть.'),
    array('mood',      '«Как ты сейчас?»', 'Одно касание вместо анкеты. Приложение подбирает практики под текущее состояние.'),
    array('wheel',     'Колесо эмоций',    'От «плохо» к точному слову: достаточно выбрать сектор и назвать чувство.'),
    array('body',      'Карта тела',       'Можно отметить на силуэте место, где есть ощущение, и подобрать слово: сжато, тяжело, горячо.'),
    array('compass',   'Компас ценностей', 'Пять областей жизни. Компас рисуется по мере ответов и показывает, куда направить внимание.'),
    array('scenarios', 'Три сценария',     'Худший, средний и лучший исход одной тревожной мысли. Из них складывается план.'),
    array('warmup',    'Зарядка с котом',  'Упражнения нарисованы и подписаны. Два набора: на 10 и на 18 минут.'),
);

$mine = array(
    array('mine-hub',     'Всё в одном месте'),
    array('mine-diary',   'Дневник'),
    array('mine-stats',   'Статистика'),
    array('mine-history', 'История'),
);

$ext = 'target="_blank" rel="noopener noreferrer"';
?>

<main class="vdoh">

    <section class="vd-hero">
        <div class="container">
            <?php if (function_exists('yoast_breadcrumb')) : ?>
                <nav class="breadcrumbs" aria-label="Хлебные крошки">
                    <?php yoast_breadcrumb('', ''); ?>
                </nav>
            <?php endif; ?>

            <div class="vd-hero__grid">
                <div class="vd-hero__text">
                    <h1 class="vd-title">Вдох с котом</h1>
                    <p class="vd-tagline">здесь можно не торопиться</p>
                    <p class="vd-lead">Приложение, в котором кот помогает выровнять дыхание. Некоммерческий проект психологической поддержки: 42 практики, 7 тестов и дневник. Все данные хранятся только на телефоне.</p>
                    <div class="vd-actions">
                        <a class="vd-btn vd-btn--primary" href="<?php echo esc_url($app_url); ?>" <?php echo $ext; ?>>Открыть приложение</a>
                        <a class="vd-btn" href="<?php echo esc_url($psy_url); ?>" <?php echo $ext; ?>>Сайты для психологов</a>
                    </div>
                    <?php if (have_rows('tegi')) : ?>
                        <ul class="tags_list" aria-label="Теги">
                            <?php while (have_rows('tegi')) : the_row();
                                $tag_item = get_sub_field('item');
                                if ($tag_item) : ?>
                                    <li>
                                        <span>#</span><?php echo esc_html($tag_item); ?>
                                    </li>
                                <?php endif; ?>
                            <?php endwhile; ?>
                        </ul>
                    <?php endif; ?>
                </div>
                <div class="vd-hero__art" aria-hidden="true">
                    <div class="vd-phone"><div class="vd-phone__screen"><img src="<?php echo esc_url($img . 'slide-breath.jpg'); ?>" width="624" height="1334" decoding="async" alt=""></div></div>
                    <div class="vd-phone"><div class="vd-phone__screen"><img src="<?php echo esc_url($img . 'theme-dark.jpg'); ?>" width="624" height="1334" decoding="async" alt=""></div></div>
                </div>
            </div>
        </div>
    </section>

    <section class="vd-demo" aria-labelledby="vd-demo-title" data-vd-demo>
        <div class="container">
            <h2 id="vd-demo-title" class="vd-h2">Восемь экранов, у&nbsp;каждого своя задача</h2>

            <div class="vd-demo__js" hidden>
                <div class="vd-demo__stage" data-vd-stage>
                    <div class="vd-phone">
                        <div class="vd-phone__screen">
                            <video muted playsinline preload="none" disablepictureinpicture poster="<?php echo esc_url($img . 'slide-' . $slides[0][0] . '.jpg'); ?>" aria-label="Видео без звука: <?php echo esc_attr($slides[0][1]); ?>"></video>
                        </div>
                    </div>
                    <button type="button" class="vd-pp" aria-label="Поставить на паузу" data-vd-pp>
                        <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false"><g class="vd-pp__pause"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></g><path class="vd-pp__play" d="M8 5.5v13a1 1 0 0 0 1.5.86l10-6.5a1 1 0 0 0 0-1.72l-10-6.5A1 1 0 0 0 8 5.5z"/></svg>
                    </button>
                </div>

                <div class="vd-demo__side">
                    <div class="vd-tabs" role="tablist" aria-label="Экраны приложения" data-vd-tabs>
                        <?php foreach ($slides as $i => $s) : ?>
                            <button type="button" role="tab" id="vd-tab-<?php echo $i; ?>" aria-controls="vd-panel" aria-selected="<?php echo $i === 0 ? 'true' : 'false'; ?>" tabindex="<?php echo $i === 0 ? '0' : '-1'; ?>"
                                data-src="<?php echo esc_url($img . 'slide-' . $s[0] . '.mp4'); ?>"
                                data-poster="<?php echo esc_url($img . 'slide-' . $s[0] . '.jpg'); ?>"
                                data-title="<?php echo esc_attr($s[1]); ?>"
                                data-text="<?php echo esc_attr($s[2]); ?>">
                                <span class="vd-tab__n"><?php echo sprintf('%02d', $i + 1); ?></span>
                                <span class="vd-tab__t"><?php echo esc_html($s[1]); ?></span>
                                <span class="vd-tab__bar" aria-hidden="true"></span>
                            </button>
                        <?php endforeach; ?>
                    </div>
                    <div class="vd-caption" id="vd-panel" role="tabpanel" aria-labelledby="vd-tab-0" aria-live="polite">
                        <h3 class="vd-caption__t"><?php echo esc_html($slides[0][1]); ?></h3>
                        <p class="vd-caption__p"><?php echo esc_html($slides[0][2]); ?></p>
                    </div>
                </div>
            </div>

            <ul class="vd-demo__plain">
                <?php foreach ($slides as $s) :
                    $alt_title = trim($s[1], '«»');
                ?>
                    <li>
                        <figure>
                            <div class="vd-phone"><div class="vd-phone__screen"><img src="<?php echo esc_url($img . 'slide-' . $s[0] . '.jpg'); ?>" width="624" height="1334" loading="lazy" decoding="async" alt="Экран «<?php echo esc_attr($alt_title); ?>»"></div></div>
                            <figcaption><strong><?php echo esc_html($s[1]); ?></strong><br><?php echo esc_html($s[2]); ?></figcaption>
                        </figure>
                    </li>
                <?php endforeach; ?>
            </ul>
        </div>
    </section>

    <section class="vd-facts" aria-label="Приложение в цифрах">
        <div class="container">
            <ul>
                <li><b>42</b><span>практики с интерактивом</span></li>
                <li><b>7</b><span>тестов и чекапов</span></li>
                <li><b>10</b><span>образов дыхания</span></li>
                <li><b>5</b><span>звуков природы и дыхания</span></li>
            </ul>
        </div>
    </section>

    <section class="vd-theme" aria-labelledby="vd-theme-title">
        <div class="container">
            <div class="vd-theme__grid">
                <div class="vd-split__text">
                    <h2 id="vd-theme-title" class="vd-h2">Светлая и тёмная</h2>
                    <p>Те же экраны ночью: фон на графите, акцент светлее. Потяните ползунок, чтобы сравнить.</p>
                    <p>Тёплая бумага, линейная графика и ультрамарин только для действий. Кот, иллюстрации и интерфейс нарисованы мной.</p>
                </div>
                <figure class="vd-cmp" data-vd-compare>
                    <div class="vd-cmp__badges" aria-hidden="true">
                        <span class="vd-cmp__badge vd-cmp__badge--light">Светлая</span>
                        <span class="vd-cmp__badge vd-cmp__badge--dark">Тёмная</span>
                    </div>
                    <div class="vd-phone">
                        <div class="vd-phone__screen vd-cmp__screen">
                            <img src="<?php echo esc_url($img . 'theme-light.jpg'); ?>" width="624" height="1334" loading="lazy" decoding="async" alt="Дыхательный образ «одуванчик» в светлой теме">
                            <img class="vd-cmp__dark" src="<?php echo esc_url($img . 'theme-dark.jpg'); ?>" width="624" height="1334" loading="lazy" decoding="async" alt="Тот же экран в тёмной теме">
                            <input class="vd-cmp__range" type="range" min="0" max="100" value="50" aria-label="Сравнить светлую и тёмную темы" hidden>
                            <span class="vd-cmp__line" aria-hidden="true"></span>
                            <span class="vd-cmp__handle" aria-hidden="true"></span>
                        </div>
                    </div>
                    <figcaption class="vd-cmp__hint">← Потяните ползунок, чтобы сравнить →</figcaption>
                </figure>
            </div>
        </div>
    </section>

    <section class="vd-tests" aria-labelledby="vd-tests-title">
        <div class="container vd-split vd-split--rev">
            <div class="vd-split__text">
                <h2 id="vd-tests-title" class="vd-h2">Тест как разговор</h2>
                <p>Семь тестов и чекапов: тревога, стресс, выгорание, депрессия, самочувствие, потребности и ценности.</p>
                <p>Кот задаёт по одному вопросу, ответы выбираются касанием. В конце — результат и практики, подходящие под конкретный случай.</p>
            </div>
            <div class="vd-pair">
                <figure>
                    <div class="vd-phone"><div class="vd-phone__screen"><img src="<?php echo esc_url($img . 'test-chat.webp'); ?>" width="780" height="1667" loading="lazy" decoding="async" alt="Тест в формате переписки: кот задаёт вопрос, ответы выбираются касанием"></div></div>
                    <figcaption>Вопросы в чате</figcaption>
                </figure>
                <figure>
                    <div class="vd-phone"><div class="vd-phone__screen"><img src="<?php echo esc_url($img . 'test-result.webp'); ?>" width="780" height="1667" loading="lazy" decoding="async" alt="Результат теста: число баллов, пояснение и подходящие практики"></div></div>
                    <figcaption>Итог и практики</figcaption>
                </figure>
            </div>
        </div>
    </section>

    <section class="vd-mine" aria-labelledby="vd-mine-title">
        <div class="container">
            <h2 id="vd-mine-title" class="vd-h2">Записи остаются на устройстве</h2>
            <p class="vd-sub">Дневник настроения, статистика и история тестов хранятся локально в памяти телефона. Их можно перенести файлом или удалить. Записи на экранах демонстрационные.</p>
            <ul class="vd-grid4">
                <?php foreach ($mine as $m) : ?>
                    <li>
                        <figure>
                            <div class="vd-phone"><div class="vd-phone__screen"><img src="<?php echo esc_url($img . $m[0] . '.webp'); ?>" width="780" height="1667" loading="lazy" decoding="async" alt="Раздел «Моё»: <?php echo esc_attr(mb_strtolower($m[1])); ?>"></div></div>
                            <figcaption><?php echo esc_html($m[1]); ?></figcaption>
                        </figure>
                    </li>
                <?php endforeach; ?>
            </ul>
        </div>
    </section>

    <section class="vd-making" aria-labelledby="vd-making-title">
        <div class="container">
            <h2 id="vd-making-title" class="vd-h2">Как это сделано</h2>
            <div class="vd-cols">
                <div>
                    <h3>Бумага, графит и один акцент</h3>
                    <p>Тёплый фон, линейная графика и ультрамарин только для действий. Ночью та же палитра на графите.</p>
                    <ul class="vd-sw" aria-label="Палитра">
                        <li class="vd-sw__item" style="--c:#F4EFE6;--fg:#1B1B1B"><span>Фон</span><code>#F4EFE6</code></li>
                        <li class="vd-sw__item" style="--c:#FFFDF9;--fg:#1B1B1B"><span>Карточка</span><code>#FFFDF9</code></li>
                        <li class="vd-sw__item" style="--c:#1B1B1B;--fg:#F1EEE8"><span>Текст</span><code>#1B1B1B</code></li>
                        <li class="vd-sw__item" style="--c:#2B44D6;--fg:#FFFFFF"><span>Акцент</span><code>#2B44D6</code></li>
                        <li class="vd-sw__item" style="--c:#DDE2FA;--fg:#1B1B1B"><span>Подсветка</span><code>#DDE2FA</code></li>
                    </ul>
                </div>
                <div>
                    <h3>Для телефона и для спокойствия</h3>
                    <p>Mobile-first PWA: ставится на телефон как приложение. Без рекламы и внешних счётчиков, всё остаётся на устройстве.</p>
                </div>
                <div>
                    <h3>Разработка в паре с ИИ</h3>
                    <p>Концепцию, контент, дизайн и иллюстрации сделала я. Код писала вместе с ИИ-ассистентом.</p>
                </div>
            </div>
        </div>
    </section>

    <section class="vd-cta" aria-labelledby="vd-cta-title">
        <div class="container">
            <h2 id="vd-cta-title" class="vd-h2">Нужен такой же продуманный сайт?</h2>
            <p>Я делаю сайты для психологов: с интерактивом, тестами и спокойным дизайном.</p>
            <div class="vd-cta__cards">
                <a class="vd-cta-card vd-cta-card--light" href="<?php echo esc_url($psy_url); ?>" <?php echo $ext; ?>>
                    <span class="vd-cta-card__label">Сайты для психологов</span>
                    <span class="vd-cta-card__url">psy.greendiz.ru</span>
                </a>
                <a class="vd-cta-card vd-cta-card--ghost" href="<?php echo esc_url($app_url); ?>" <?php echo $ext; ?>>
                    <span class="vd-cta-card__label">Приложение «Вдох с котом»</span>
                    <span class="vd-cta-card__url">vdoh-s-kotom.ru</span>
                </a>
            </div>
        </div>
    </section>

</main>
