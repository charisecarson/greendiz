<?php get_header(); ?>



<main class="page_404">
    <div class="container">
        <h1>404</h1>
        <h3>страница не найдена</h3>
        <p>Вероятно, вы указали несуществующий адрес, страница была удалена, перемещена или временно недоступна.</p>
        <div class="button_group">
            <a href="<?php echo esc_url(home_url('/')); ?>" class="site-footer__social">На главную</a>
            <a href="<?php echo esc_url(home_url('/')); ?>/portfolio" class="site-footer__social">Портфолио</a>
            <a href="<?php echo esc_url(home_url('/')); ?>/blog" class="site-footer__social">Полезные статьи</a>          
            <a href="<?php echo esc_url(home_url('/')); ?>/contacts" class="site-footer__social">Контакты</a>
        </div>
    </div>
</main>

    <div class="post_bg"></div>
    <div class="bg bg_1"></div>






    <?php get_footer(); ?>