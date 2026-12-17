<?php
/**
 * Template part: Specializations Hub (front page)
 * Чистый редакционный баннер отраслевых направлений с заделом под добавление новых ниш.
 */

$specializations = [
    [
        'title' => 'Сайты для психологов, психотерапевтов и коучей',
        'lead'  => 'Выделенный проект под частную практику: бережный язык, соблюдение этики и 152-ФЗ, готовые интерактивы и запуск без мучительных брифов.',
        'url'   => 'https://psy.greendiz.ru/',
        'cta'   => 'Перейти на psy.greendiz.ru',
        'facts' => [
            [
                'value' => 'от 19 900 ₽',
                'label' => 'Фиксированные пакеты без скрытых доплат',
            ],
            [
                'value' => '7 дней',
                'label' => 'От знакомства до запуска главной страницы',
            ],
            [
                'value' => '152-ФЗ и этика',
                'label' => 'Спокойная подача, опросники и бесплатный аудит',
            ],
        ],
    ],
    // Чтобы добавить следующую нишу, продублируйте массив выше — сетка автоматически перестроится.
];

$grid_modifier = (count($specializations) > 1) ? 'specializations__grid--multi' : 'specializations__grid--single';
?>

<section id="specializations" class="main_section specializations" aria-label="Специализации">
    <div class="container">

        <div class="section_head">
            <div class="section_head__left">
                <div class="section_tag"><span>[</span> специализации <span>]</span></div>
                <h2 class="section_title">
                    Отдельные решения
                    <span class="specializations__title-accent">для узких ниш</span>
                </h2>
            </div>
            <div class="section_head__right">
                <p>Для некоторых сфер я собрала отдельные направления с готовой структурой, понятными пакетами и учётом специфики профессии.</p>
            </div>
        </div>

        <div class="specializations__grid <?php echo esc_attr($grid_modifier); ?>">
            <?php foreach ($specializations as $item) : ?>
                <article class="psy-banner">
                    <div class="psy-banner__main">
                        <h3 class="psy-banner__title"><?php echo esc_html($item['title']); ?></h3>

                        <?php if (!empty($item['lead'])) : ?>
                            <p class="psy-banner__lead"><?php echo esc_html($item['lead']); ?></p>
                        <?php endif; ?>

                        <a href="<?php echo esc_url($item['url']); ?>" target="_blank" rel="noopener" class="psy-banner__cta cursor-hover">
                            <span><?php echo esc_html($item['cta']); ?></span>
                            <span aria-hidden="true">↗</span>
                        </a>
                    </div>

                    <?php if (!empty($item['facts'])) : ?>
                        <div class="psy-banner__facts">
                            <?php foreach ($item['facts'] as $fact) : ?>
                                <div class="psy-fact">
                                    <div class="psy-fact__value"><?php echo esc_html($fact['value']); ?></div>
                                    <div class="psy-fact__label"><?php echo esc_html($fact['label']); ?></div>
                                </div>
                            <?php endforeach; ?>
                        </div>
                    <?php endif; ?>
                </article>
            <?php endforeach; ?>
        </div>

    </div>
</section>
