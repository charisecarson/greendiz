<?php
/**
 * Template Name: Страница контактов
 * Description: Отдельный шаблон для страницы Контакты (/contacts/)
 */

get_header();

$front_page_id = (int) get_option('page_on_front');
$phone         = $front_page_id && function_exists('get_field') ? get_field('phone', $front_page_id) : '';
$telegram      = $front_page_id && function_exists('get_field') ? get_field('telegram', $front_page_id) : '';
$max           = $front_page_id && function_exists('get_field') ? get_field('max', $front_page_id) : '';
$email         = $front_page_id && function_exists('get_field') ? get_field('email', $front_page_id) : '';
$behance       = $front_page_id && function_exists('get_field') ? get_field('behance', $front_page_id) : '';
$dribbble      = $front_page_id && function_exists('get_field') ? get_field('dribbble', $front_page_id) : '';
$vk            = $front_page_id && function_exists('get_field') ? get_field('vk', $front_page_id) : '';
?>

<main class="site-main contacts-page">
    <?php while (have_posts()) : the_post(); ?>
        <div class="container">

            <?php if (function_exists('yoast_breadcrumb')) : ?>
                <nav class="breadcrumbs" aria-label="Хлебные крошки">
                    <?php yoast_breadcrumb('', ''); ?>
                </nav>
            <?php endif; ?>

            <header class="contacts-page__head">
                <h1 class="contacts-page__title"><?php the_title(); ?></h1>
                <p class="contacts-page__intro">Напишите в удобный мессенджер, на почту или оставьте заявку в форме — обычно отвечаю в течение дня.</p>
            </header>

            <div class="contacts-grid">

                <!-- Левая колонка: прямые контакты + плашка для психологов -->
                <div class="contacts-info">
                    <div class="contacts-card">

                        <?php if ($phone) : ?>
                            <div class="contacts-row">
                                <span class="contacts-label">Телефон</span>
                                <a href="tel:<?php echo esc_attr(preg_replace('/[^\d+]/', '', $phone)); ?>" class="contacts-big-link">
                                    <?php echo esc_html($phone); ?>
                                </a>
                            </div>
                        <?php endif; ?>

                        <?php if ($telegram || $max) : ?>
                            <div class="contacts-row">
                                <span class="contacts-label">Мессенджеры</span>
                                <div class="contacts-pills">
                                    <?php if ($telegram) : ?>
                                        <a href="<?php echo esc_url($telegram); ?>" target="_blank" rel="noopener noreferrer" class="contacts-pill cursor-hover">
                                            <span>Telegram</span>
                                            <span aria-hidden="true">↗</span>
                                        </a>
                                    <?php endif; ?>
                                    <?php if ($max) : ?>
                                        <a href="<?php echo esc_url($max); ?>" target="_blank" rel="noopener noreferrer" class="contacts-pill cursor-hover">
                                            <span>MAX</span>
                                            <span aria-hidden="true">↗</span>
                                        </a>
                                    <?php endif; ?>
                                </div>
                            </div>
                        <?php endif; ?>

                        <?php if ($email) : ?>
                            <div class="contacts-row">
                                <span class="contacts-label">Email</span>
                                <a href="mailto:<?php echo esc_attr($email); ?>" class="contacts-big-link">
                                    <?php echo esc_html($email); ?>
                                </a>
                            </div>
                        <?php endif; ?>

                        <div class="contacts-row">
                            <span class="contacts-label">Портфолио и сервисы</span>
                            <div class="contacts-links">
                                <?php if ($behance) : ?>
                                    <a href="<?php echo esc_url($behance); ?>" target="_blank" rel="noopener noreferrer">Behance ↗</a>
                                <?php endif; ?>
                                <?php if ($dribbble) : ?>
                                    <a href="<?php echo esc_url($dribbble); ?>" target="_blank" rel="noopener noreferrer">Dribbble ↗</a>
                                <?php endif; ?>
                                <?php if ($vk) : ?>
                                    <a href="<?php echo esc_url($vk); ?>" target="_blank" rel="noopener noreferrer">VK ↗</a>
                                <?php endif; ?>
                                <a href="https://office.greendiz.ru/" target="_blank" rel="noopener noreferrer">Онлайн-офис ↗</a>
                            </div>
                        </div>

                    </div>

                    <aside class="contacts-psy" aria-label="Сайты для психологов">
                        <div>
                            <h2 class="contacts-psy__title">Нужен сайт для психолога?</h2>
                            <p class="contacts-psy__text">Отдельное направление с пакетами от 19 900 ₽</p>
                        </div>
                        <a href="https://psy.greendiz.ru/" target="_blank" rel="noopener" class="contacts-psy__btn cursor-hover">
                            psy.greendiz.ru ↗
                        </a>
                    </aside>
                </div>

                <!-- Правая колонка: графитовая карточка с формой -->
                <div class="contacts-form-card">
                    <div class="contacts-form__status">
                        <span class="contacts-status-dot" aria-hidden="true"></span>
                        <span>Доступна для новых проектов</span>
                    </div>

                    <h2 class="contacts-form__title">Расскажите о задаче</h2>
                    <p class="contacts-form__desc">Ниша, задача сайта, сроки, исходники. Написать просто «Нужен сайт!» — тоже отличный вариант.</p>

                    <div class="contacts-form__body">
                        <?php echo do_shortcode('[fluentform id="1"]'); ?>
                    </div>
                </div>

            </div>

            <?php
            $extra_content = trim(get_the_content());
            if ($extra_content !== '') :
            ?>
                <div class="contacts-extra">
                    <?php the_content(); ?>
                </div>
            <?php endif; ?>

        </div>
    <?php endwhile; ?>
</main>

<?php get_footer(); ?>
