<?php
// Получаем FAQ из ACF-поля текущей страницы (главная с шаблоном Front)
$faq_items = get_field('faq');

if ($faq_items && have_rows('faq')) :
?>

    <section class="main_section faq" aria-label="Ответы на частые вопросы">
        <div class="container">
            <div class="faq_circle"></div>


            <div class="section_head">
                <div class="section_head__left">
                <div class="section_tag"><span>[</span> важное <span>]</span></div>
                    <h2 class="section_title">Ответы <br>на частые вопросы</h2>
                </div>
            </div>



            <div class="faq__block">
                <a href="<?php echo home_url('/'); ?>blog/obshhaya-informacziya/faq/" class="round_button cursor-hover">Все вопросы</a>

                <div class="faq__list">
                    <?php
                    $num = 1;
                    while (have_rows('faq')) : the_row();
                        $vopros = get_sub_field('vopros');
                        $otvet  = get_sub_field('otvet');
                        if ($vopros) :
                    ?>
                            <div class="faq__item">
                                <span class="faq__num"><?php echo sprintf('%02d', $num); ?></span>
                                <div class="faq__content">
                                    <button class="faq__question-wrap" type="button" aria-expanded="false">
                                        <h3 class="faq__question"><?php echo esc_html($vopros); ?></h3>
                                        <span class="faq__icon cursor-hover" aria-hidden="true"></span>
                                    </button>
                                    <?php if ($otvet) : ?>
                                        <div class="faq__answer"><?php echo wp_kses_post($otvet); ?></div>
                                    <?php endif; ?>
                                </div>
                            </div>
                    <?php
                            $num++;
                        endif;
                    endwhile;
                    ?>
                </div>
            </div>
        </div>
    </section>

<?php endif; ?>