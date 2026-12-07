<?php
/**
 * Portfolio Case — Analytics & Technologies Block
 * Path: template-parts/portfolio/blocks/analytics.php
 *
 * Data sources:
 *   - Technologies: dizajn, kontent, rod (code), dopolneniya (ACF checkbox arrays)
 *   - Analytics:    analitika (ACF group), shown only if pokazyvat_analitiku = true
 */

/* ---------- Helper ---------- */
if ( ! function_exists( 'greendiz_render_metric' ) ) :
function greendiz_render_metric( $data, $label ) {
    if ( empty( $data['znachenie'] ) ) {
        return;
    }
    $value   = esc_html( (string) $data['znachenie'] );
    $percent = ! empty( $data['proczent'] ) ? esc_html( (string) $data['proczent'] ) : '';
    $arrow   = ( ! empty( $data['strelka'] ) && $data['strelka'] === 'down' ) ? '↓' : '↑';
    $arrow_class = ( ! empty( $data['strelka'] ) && $data['strelka'] === 'down' ) ? 'is-down' : 'is-up';
    ?>
    <div class="project-analytics__metric">
        <div class="project-analytics__metric-top">
            <span class="project-analytics__metric-value"><?php echo $value; ?></span>
            <?php if ( $percent ) : ?>
                <span class="project-analytics__metric-change <?php echo esc_attr( $arrow_class ); ?>">
                    <span class="project-analytics__metric-arrow"><?php echo $arrow; ?></span>
                    <?php echo $percent; ?>
                </span>
            <?php endif; ?>
        </div>
        <span class="project-analytics__metric-label"><?php echo esc_html( $label ); ?></span>
    </div>
    <?php
}
endif;

/* ---------- Technologies ---------- */
$dizajn      = get_field( 'dizajn' );
$kontent     = get_field( 'kontent' );
$rod         = get_field( 'rod' );
$dopolneniya = get_field( 'dopolneniya' );

// ACF checkbox: array of selected keys, or false/null when empty.
// Some ACF versions return nested arrays — flatten and keep only scalars.
function greendiz_flatten_checkbox( $val ) {
    $out = array();
    if ( ! is_array( $val ) ) {
        return $out;
    }
    foreach ( $val as $v ) {
        if ( is_array( $v ) ) {
            // ACF sometimes returns ['value' => 'figma', 'label' => 'Figma']
            if ( isset( $v['value'] ) && is_scalar( $v['value'] ) ) {
                $out[] = (string) $v['value'];
            }
            continue;
        }
        if ( is_scalar( $v ) && '' !== $v && false !== $v && null !== $v ) {
            $out[] = (string) $v;
        }
    }
    return $out;
}

$dizajn      = greendiz_flatten_checkbox( $dizajn );
$kontent     = greendiz_flatten_checkbox( $kontent );
$rod         = greendiz_flatten_checkbox( $rod );
$dopolneniya = greendiz_flatten_checkbox( $dopolneniya );

$tech_map = array(
    'figma'          => array( 'name' => 'Figma',           'desc' => 'графический редактор' ),
    'photoshop'      => array( 'name' => 'Photoshop',       'desc' => 'графический редактор' ),
    'indesign'       => array( 'name' => 'InDesign',        'desc' => 'вёрстка публикаций' ),
    'deepseek'       => array( 'name' => 'DeepSeek',        'desc' => 'AI' ),
    'kimi'           => array( 'name' => 'Kimi',            'desc' => 'AI' ),
    'wordpress'      => array( 'name' => 'Wordpress',       'desc' => 'CMS для управления контентом' ),
    'cursor'         => array( 'name' => 'Cursor',          'desc' => 'редактор кода' ),
    'claude'         => array( 'name' => 'Claude',          'desc' => 'AI' ),
    'yandex_metrika' => array( 'name' => 'Яндекс Метрика',  'desc' => 'Сбор данных о работе сайта' ),
    'bronovo'        => array( 'name' => 'Bronovo',         'desc' => 'Модуль бронирования' ),
);

$tech_groups = array(
    'ДИЗАЙН'     => $dizajn,
    'КОНТЕНТ'    => $kontent,
    'КОД'        => $rod,
    'ДОПОЛНЕНИЯ' => $dopolneniya,
);

$has_tech = false;
foreach ( $tech_groups as $group_items ) {
    if ( ! empty( $group_items ) ) {
        $has_tech = true;
        break;
    }
}

/* ---------- Analytics ---------- */
$pokazyvat_analitiku = get_field( 'pokazyvat_analitiku' );
$analitika           = get_field( 'analitika' );
$has_analytics       = ! empty( $pokazyvat_analitiku ) && ! empty( $analitika ) && is_array( $analitika );

if ( ! $has_tech && ! $has_analytics ) {
    return;
}
?>

<section class="project-analytics" aria-label="Технологии и аналитика проекта">
    <div class="container">
        <div class="project-analytics__grid">

            <?php if ( $has_tech ) : ?>
            <!-- Left column: Technologies -->
            <div class="project-analytics__col project-analytics__col--tech">
                <span class="project-analytics__overline">[ ТЕХНОЛОГИИ ]</span>
                <h2 class="project-analytics__title">ЧТО ИСПОЛЬЗОВАНО</h2>

                <div class="project-analytics__tech-list">
                    <?php foreach ( $tech_groups as $category => $items ) :
                        if ( empty( $items ) ) {
                            continue;
                        }
                    ?>
                        <div class="project-analytics__tech-group">
                            <span class="project-analytics__tech-category"><?php echo esc_html( $category ); ?></span>
                            <div class="project-analytics__tech-cards">
                                <?php foreach ( $items as $item_key ) :
                                    $info = isset( $tech_map[ $item_key ] ) ? $tech_map[ $item_key ] : array( 'name' => esc_html( $item_key ), 'desc' => '' );
                                ?>
                                    <div class="project-analytics__tech-card">
                                        <span class="project-analytics__tech-icon icon-<?php echo $item_key; ?>"></span>
                                        <div class="project-analytics__tech-info">
                                            <span class="project-analytics__tech-name"><?php echo esc_html( $info['name'] ); ?></span>
                                            <?php if ( ! empty( $info['desc'] ) ) : ?>
                                                <span class="project-analytics__tech-desc"><?php echo esc_html( $info['desc'] ); ?></span>
                                            <?php endif; ?>
                                        </div>
                                    </div>
                                <?php endforeach; ?>
                            </div>
                        </div>
                    <?php endforeach; ?>
                </div>
            </div>
            <?php endif; ?>

            <?php if ( $has_analytics ) : ?>
            <!-- Right column: Analytics -->
            <div class="project-analytics__col project-analytics__col--analytics">
                <span class="project-analytics__overline">[ РЕЗУЛЬТАТ В ЧИСЛАХ ]</span>
                <h2 class="project-analytics__title">ИТОГОВАЯ АНАЛИТИКА</h2>

                <div class="project-analytics__metrics">

                    <?php if ( ! empty( $analitika['poseshhenij']['znachenie'] ) || ! empty( $analitika['czelevyh_dejstvij']['znachenie'] ) || ! empty( $analitika['konversiya']['znachenie'] ) ) : ?>
                    <div class="project-analytics__metrics-box">
                        <span class="project-analytics__metrics-section-title">ОСНОВНЫЕ ПОКАЗАТЕЛИ</span>
                        <div class="project-analytics__metrics-box-inner">
                            <?php
                            if ( ! empty( $analitika['poseshhenij']['znachenie'] ) )      { greendiz_render_metric( $analitika['poseshhenij'],      'посещений' ); }
                            if ( ! empty( $analitika['czelevyh_dejstvij']['znachenie'] ) ) { greendiz_render_metric( $analitika['czelevyh_dejstvij'], 'целевых действий' ); }
                            if ( ! empty( $analitika['konversiya']['znachenie'] ) )       { greendiz_render_metric( $analitika['konversiya'],       'конверсия' ); }
                            ?>
                        </div>
                    </div>
                    <?php endif; ?>

                    <div class="group">

                    <?php if ( ! empty( $analitika['vremya_na_sajte']['znachenie'] ) || ! empty( $analitika['glubina_prosmotra']['znachenie'] ) || ! empty( $analitika['pokazatel_otkazov']['znachenie'] ) ) : ?>
                    <div class="project-analytics__metrics-row">
                        <span class="project-analytics__metrics-section-title">ПОВЕДЕНИЕ НА САЙТЕ</span>
                        <div class="project-analytics__metrics-row-inner">
                            <?php
                            if ( ! empty( $analitika['vremya_na_sajte']['znachenie'] ) )   { greendiz_render_metric( $analitika['vremya_na_sajte'],   'время на сайте' ); }
                            if ( ! empty( $analitika['glubina_prosmotra']['znachenie'] ) ) { greendiz_render_metric( $analitika['glubina_prosmotra'], 'глубина просмотра' ); }
                            if ( ! empty( $analitika['pokazatel_otkazov']['znachenie'] ) ) { greendiz_render_metric( $analitika['pokazatel_otkazov'], 'показатель отказов' ); }
                            ?>
                        </div>
                    </div>
                    <?php endif; ?>

                    <?php if ( ! empty( $analitika['perehodov_iz_poiskovikov']['znachenie'] ) || ! empty( $analitika['perehodov_iz_ai']['znachenie'] ) || ! empty( $analitika['top-3_zaprosa']['znachenie'] ) ) : ?>
                    <div class="project-analytics__metrics-row">
                        <span class="project-analytics__metrics-section-title">ИНДЕКСАЦИЯ</span>
                        <div class="project-analytics__metrics-row-inner">
                            <?php
                            if ( ! empty( $analitika['perehodov_iz_poiskovikov']['znachenie'] ) ) { greendiz_render_metric( $analitika['perehodov_iz_poiskovikov'], 'переходов из поисковиков' ); }
                            if ( ! empty( $analitika['perehodov_iz_ai']['znachenie'] ) )         { greendiz_render_metric( $analitika['perehodov_iz_ai'],         'переходов из AI' ); }
                            if ( ! empty( $analitika['top-3_zaprosa']['znachenie'] ) )             { greendiz_render_metric( $analitika['top-3_zaprosa'],             'ТОП-3 запроса' ); }
                            ?>
                        </div>
                    </div>
                    <?php endif; ?>

                    </div>

                </div>

                <p class="project-analytics__note">*Показатели метрики за 30 дней после запуска.</p>
            </div>
            <?php endif; ?>

        </div>
    </div>
</section>
