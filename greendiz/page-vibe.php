<?php

/**
 * Template Name: Вайбкодинг лендинг
 *
 * @package greendiz
 */

if (! defined('ABSPATH')) {
  exit;
}

$has_acf   = function_exists('get_field');
$theme_uri = get_template_directory_uri();

/* -------------------------------------------------------------------------
 * 1. Определяем ID главной страницы (шаблон page-front.php)
 * ---------------------------------------------------------------------- */
$front_id = (int) get_option('page_on_front');

if (! $front_id) {
  $front_pages = get_pages(
    array(
      'post_type'   => 'page',
      'post_status' => 'publish',
      'number'      => 1,
      'meta_key'    => '_wp_page_template',
      'meta_value'  => 'page-front.php',
    )
  );

  if (! empty($front_pages)) {
    $front_id = (int) $front_pages[0]->ID;
  }
}

/* -------------------------------------------------------------------------
 * 2. Контакты с главной страницы
 * ---------------------------------------------------------------------- */
$contact_phone    = ($has_acf && $front_id) ? (string) get_field('phone', $front_id) : '';
$telegram_href = ($has_acf && $front_id) ? (string) get_field('telegram', $front_id) : '';
$max_href      = ($has_acf && $front_id) ? (string) get_field('max', $front_id) : '';
$contact_email    = ($has_acf && $front_id) ? (string) get_field('email', $front_id) : '';

// tel:
$phone_href = $contact_phone
  ? 'tel:' . preg_replace('/[^0-9\+]/', '', $contact_phone)
  : '';
// Email
$email_href = $contact_email
  ? 'mailto:' . $contact_email . '?subject=' . rawurlencode('Обсудим сайт')
  : '';

/* -------------------------------------------------------------------------
 * 3. ACF-данные текущей страницы
 * ---------------------------------------------------------------------- */
$price_items = $has_acf ? get_field('price') : array();
$faq_items   = $has_acf ? get_field('faq') : array();
$review_items = $has_acf ? get_field('otzyvy') : array();

if (! is_array($price_items)) {
  $price_items = array();
}
if (! is_array($faq_items)) {
  $faq_items = array();
}
if (! is_array($review_items)) {
  $review_items = array();
}

$default_summary = 'Здравствуйте, Анастасия! Мне нужен сайт, давайте обсудим.';
?>

<!DOCTYPE html>
<html <?php language_attributes(); ?>>

<head>
  <!-- Google tag (gtag.js) -->
  <script async src="https://www.googletagmanager.com/gtag/js?id=G-11KDBN9Z2P"></script>
  <script>
    window.dataLayer = window.dataLayer || [];

    function gtag() {
      dataLayer.push(arguments);
    }
    gtag('js', new Date());

    gtag('config', 'G-11KDBN9Z2P');
  </script>


  <meta name="yandex-verification" content="19120eb690559744" />

  <!-- Yandex.Metrika counter -->
  <script type="text/javascript">
    (function(m, e, t, r, i, k, a) {
      m[i] = m[i] || function() {
        (m[i].a = m[i].a || []).push(arguments)
      };
      m[i].l = 1 * new Date();
      for (var j = 0; j < document.scripts.length; j++) {
        if (document.scripts[j].src === r) {
          return;
        }
      }
      k = e.createElement(t), a = e.getElementsByTagName(t)[0], k.async = 1, k.src = r, a.parentNode.insertBefore(k, a)
    })(window, document, 'script', 'https://mc.yandex.ru/metrika/tag.js', 'ym');

    ym(21215953, 'init', {
      clickmap: true,
      referrer: document.referrer,
      url: location.href,
      accurateTrackBounce: true,
      trackLinks: true
    });
  </script>
  <noscript>
    <div><img src="https://mc.yandex.ru/watch/21215953" style="position:absolute; left:-9999px;" alt="" /></div>
  </noscript>
  <!-- /Yandex.Metrika counter -->



  <meta charset="<?php bloginfo('charset'); ?>">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <link rel="profile" href="https://gmpg.org/xfn/11">
  <?php wp_head(); ?>
</head>



















<body id="top" <?php body_class(); ?>>
  <?php wp_body_open(); ?>
  <main>
    <div class="hero">
      <div class="wrap">
        <div class="hero-top">
          <a href="<?php echo esc_url(home_url('/')); ?>" class="site-header__logo" aria-label="Greendiz — на главную">
            <img src="<?php echo get_template_directory_uri(); ?>/img/logo.svg" alt="Greendiz" width="120" height="40">
          </a>
          <span class="available">
            <span class="dot"></span>
            <span>Доступна для новых проектов</span>
          </span>
        </div>
        <h1 class="hero-h1">
          <span class="typed-line">
            <span id="typed">Сайт</span>
            <span class="cursor" aria-hidden="true"></span>
          </span>
          на чистом<br>
          <em>вайбе <span class="spark" aria-hidden="true">✳</span></em>
        </h1>
        <div class="hero-grid">
          <div class="hero-text">
            <p class="intro">*Вайбкодинг — разработка сайтов с помощью AI. <br>Я отвечаю за анализ, архитектуру,
              дизайн и качество кода. <br>AI берёт на себя рутину.
            </p>
            <button class="btn" data-contact="" data-title="Давайте начнём" data-title-em="с вашей идеи"
              data-intro="Выберите удобный способ связи. Пары предложений достаточно."
              data-summary="<?php echo esc_attr($default_summary); ?>">Обсудить проект
              <span class="arrow">Пары предложений достаточно</span></button>
          </div>
          <div class="hero-visual" id="heroVisual">
            <div class="ai-stage">
              <div class="visual-glow"></div>
              <div class="orbit"></div>
              <div class="orbit two"></div>
              <div class="editor">
                <div class="window-top">
                  <i></i><i></i><i></i>
                  <span>greendiz / creative workspace</span>
                  <span class="live">HUMAN VISION. AI POWER.</span>
                </div>
                <div class="editor-content">
                  <div class="prompt-label">↳ Анастасия:</div>
                  <div class="prompt-text" id="promptText">Создай лендинг, следуй инструкциям в SKILL.md</div>
                  <div class="code-text" id="codeText">
                    <div class="code-line"><span style="color:#666975">01 </span> <b>&lt;section</b>
                      class="hero"<b>&gt;</b></div>
                    <div class="code-line"><span style="color:#666975">02 </span> &nbsp;design: <span
                        style="color:#b5e840">"creative"</span>;</div>
                    <div class="code-line"><span style="color:#666975">03 </span> &nbsp;experience: <span
                        style="color:#b5e840">"human-crafted"</span>;</div>
                    <div class="code-line"><span style="color:#666975">04 </span> <b>&lt;/section&gt;</b>
                    </div>
                  </div>
                </div>
              </div>
              <div class="preview" id="sitePreview">
                <div class="mini-nav"><strong>studio</strong><span>Контакты</span>
                </div>
                <div class="mini-body">
                  <div>
                    <div style="font-size:6px;letter-spacing:1px;margin-bottom:9px">NATURE MEETS DIGITAL</div>
                    <div class="mini-title">Технологично.<br><em>Неповторимо.</em></div><span
                      class="mini-button">Заказать</span>
                  </div>
                  <div class="sculpture"></div>
                </div>
              </div>
              <div class="float-tag">✧ AI создаёт. Человек доводит до ума.</div>
              <button class="replay" id="replay">↻ Повторить магию</button>
            </div>
          </div>
        </div>
        <div class="hero-footer">
          <div class="wrap">
            <div class="stat">
              <span class="stat-key">время сборки</span>
              <strong>от 2 дней</strong>
              <small>на разработку под ключ</small>
            </div>
            <div class="stat-dev"></div>
            <div class="stat">
              <span class="stat-key">бюджет</span>
              <strong>от 20 000₽</strong>
              <small>без скрытых платежей</small>
            </div>
            <div class="stat-dev"></div>
            <div class="stat">
              <span class="stat-key">контроль качества</span>
              <strong>100%</strong>
              <small>под контролем эксперта</small>
            </div>
          </div>
        </div>
      </div>
    </div>


    <div class="hero-footer-2">
      <div class="marquee" role="marquee" aria-label="Ключевые условия работы">
        <div class="marquee__track">
          <span class="marquee__item">100% — контроль качества экспертом</span>
          <span class="marquee__star" aria-hidden="true">✳</span>
          <span class="marquee__item">от 2 дней — разработка под ключ</span>
          <span class="marquee__star" aria-hidden="true">✳</span>
          <span class="marquee__item">от 20 000 ₽ — без скрытых платежей</span>
          <span class="marquee__star" aria-hidden="true">✳</span>
        </div>
        <div class="marquee__track" aria-hidden="true">
          <span class="marquee__item">100% — контроль качества экспертом</span>
          <span class="marquee__star">✳</span>
          <span class="marquee__item">от 2 дней — разработка под ключ</span>
          <span class="marquee__star">✳</span>
          <span class="marquee__item">от 20 000 ₽ — без скрытых платежей</span>
          <span class="marquee__star">✳</span>
        </div>
      </div>
    </div>

    <section id="about" class="about">
      <div class="wrap">
        <div class="about-grid reveal">
          <div class="about-photo">
            <div class="photo"></div>
          </div>
          <div class="about-text">
            <div class="section-label"><span>01 <span></span></span> HUMAN VISION. AI POWER.</div>
            <h2>Этот сайт построил промпт. <em>И я.</em></h2>
            <div class="hero__name">
              <span class="hero__hand" aria-hidden="true"></span>
              <div>
                <span class="hero__name-text">Анастасия Гриндиз,</span>
                <span class="hero__role">UI/UX-дизайнер, frontend-разработчик</span>
              </div>
            </div>
            <p>Занимаюсь разработкой сайтов 10+ лет. Но...</p>
            <p><span class="acsent">Зачем вам я, если есть AI?</span></p>
            <p>Нейросеть не несет ответственность за качество и результат, а я — да. Использую AI как команду
              разработки: анализирую ваш бизнес, проектирую, ставлю задачи, проверяю результат и контролирую
              каждый этап. Меньше рутинны, больше внимания вашей задаче. <br>Вы получаете
              скорость AI + <span class="underline">контроль эксперта.</span> </p>
          </div>
        </div>
      </div>
    </section>

    <section id="approach" class="wrap reveal">
      <div class="sticky-approach-head">
        <div class="section-label"><span>02 <span></span></span> Новый подход</div>
        <div class="section-head">
          <h2>Что и как <em>делает AI</em></h2>
          <p>Вайбкодинг — не магия. <br>Разберём, что стоит за процессом на самом деле.</p>
        </div>
      </div>
      <div class="bento">
        <article class="card">
          <div class="glyph">✳</div>
          <h3>Не конструктор.<br>Не волшебная палочка.</h3>
          <p>Вайбкодинг — не шаблон и не автоматическая генерация. Это управляемый процесс, где AI выполняет
            рутинные задачи под контролем эксперта.</p>
        </article>
        <article class="card">
          <div class="smallcode">
            <span>&gt; задача.start()</span>
            <span>структура + тексты + дизайн + код</span>
            <span>✓ можно увидеть и попробовать</span>
          </div>
          <h3>От идеи к экрану</h3>
          <p>AI генерирует тексты, дизайн и код, человек направляет и корректирует. Сроки сокращаются в разы.</p>
        </article>
        <article class="card">
          <div class="devices" aria-hidden="true">
            <div class="device"></div>
            <div class="device phone"></div>
          </div>
          <h3>Впечатляет. И работает.</h3>
          <p>Чистый семантичный код, адаптивность, скорость загрузки, анимации, формы, SEO-база.</p>
        </article>
      </div>
    </section>

    <section class="compare reveal">
      <div class="wrap">
        <div class="section-label"><span>03 <span></span></span> Осознанный выбор</div>
        <div class="section-head">
          <h2>Не единственный путь.<br><em>Какой ваш?</em></h2>
          <p>Сравнение подходов <br>на примере разработки лендинга.</p>
        </div>
        <div class="table-scroll" tabindex="0" role="region"
          aria-label="Сравнение способов создания сайта. На узком экране прокрутите вправо">
          <table>
            <thead>
              <tr>
                <th>Критерий</th>
                <th>Вы + AI</th>
                <th>Я + AI</th>
                <th>Студия</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Время</td>
                <td>Зависит от опыта</td>
                <td>2–5 дней</td>
                <td>1-4 недели</td>
              </tr>
              <tr>
                <td>Стоимость</td>
                <td>Сервисы + ваше время</td>
                <td>20 000 ₽</td>
                <td>40 000 - 300 000 ₽</td>
              </tr>
              <tr>
                <td>Ответственность</td>
                <td>На вас</td>
                <td>На мне</td>
                <td>На студии</td>
              </tr>
              <tr>
                <td>Поддержка после запуска</td>
                <td>Самостоятельно</td>
                <td>Правки + инструкция</td>
                <td>По условиям договора</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </section>

    <section id="works" class="wrap work-section reveal">
      <div class="section-label"><span>04 <span></span></span> Возможности</div>
      <div class="section-head">
        <h2>Формат <em>под любую задачу</em></h2>
        <p>От лендинга до полноценного магазина. Подбор под задачу, а не задача под шаблон.</p>
      </div>
      <div class="projects">



        <!-- 5) FORME — Онлайн-магазин v2 (сине-лаймовая палитра) -->
        <article class="project">
          <div class="project-art card-shop-lime">
            <div class="mock-browser">
              <div class="mock-nav">
                <b>FORME®</b>
                <span>Каталог &nbsp;·&nbsp; Акции &nbsp;·&nbsp; Бренд &nbsp;·&nbsp; <i class="cart-ico"></i> Корзина (2)</span>
              </div>
              <div class="shop-main">

                <aside class="shop-filters">
                  <span class="f-title">Категория</span>
                  <label><i class="check on"></i><s class="fbar" style="width:26px"></s></label>
                  <label><i class="check"></i><s class="fbar" style="width:34px"></s></label>
                  <label><i class="check"></i><s class="fbar" style="width:20px"></s></label>
                  <span class="f-title">Цена, ₽</span>
                  <div class="filter-range"><i style="left:12%"></i><i style="left:72%"></i></div>
                  <span class="f-title">Объём</span>
                  <label><i class="check"></i><s class="fbar" style="width:28px"></s></label>
                  <label><i class="check"></i><s class="fbar" style="width:18px"></s></label>
                </aside>

                <div class="shop-grid">
                  <div class="shop-toolbar">
                    <span class="chip on">Все</span>
                    <span class="chip">Уход</span>
                    <span class="chip">Аромат</span>
                    <span class="chip">Волосы</span>
                    <span class="sort">Сначала дешёвые<i class="sort-ico"></i></span>
                  </div>

                  <div class="shop-card">
                    <div class="shop-thumb"><i class="p-shape shape-1"></i><span class="badge sale">−30%</span></div>
                    <s class="bar" style="width:85%"></s>
                    <s class="bar" style="width:55%"></s>
                    <b class="price">1 290 ₽</b>
                    <span class="to-cart">В корзину</span>
                  </div>

                  <div class="shop-card">
                    <div class="shop-thumb"><i class="p-shape shape-2"></i><span class="badge hit">хит</span></div>
                    <s class="bar" style="width:70%"></s>
                    <s class="bar" style="width:50%"></s>
                    <b class="price">2 490 ₽</b>
                    <span class="to-cart">В корзину</span>
                  </div>

                  <div class="shop-card">
                    <div class="shop-thumb"><i class="p-shape shape-3"></i></div>
                    <s class="bar" style="width:80%"></s>
                    <s class="bar" style="width:45%"></s>
                    <b class="price">890 ₽</b>
                    <span class="to-cart">В корзину</span>
                  </div>

                  <div class="shop-card">
                    <div class="shop-thumb"><i class="p-shape shape-4"></i><span class="badge hit">хит</span></div>
                    <s class="bar" style="width:75%"></s>
                    <s class="bar" style="width:55%"></s>
                    <b class="price">3 200 ₽</b>
                    <span class="to-cart">В корзину</span>
                  </div>

                  <div class="shop-card">
                    <div class="shop-thumb"><i class="p-shape shape-5"></i><span class="badge sale">−15%</span></div>
                    <s class="bar" style="width:85%"></s>
                    <s class="bar" style="width:40%"></s>
                    <b class="price">1 590 ₽</b>
                    <span class="to-cart">В корзину</span>
                  </div>

                  <div class="shop-card">
                    <div class="shop-thumb"><i class="p-shape shape-6"></i></div>
                    <s class="bar" style="width:65%"></s>
                    <s class="bar" style="width:50%"></s>
                    <b class="price">2 050 ₽</b>
                    <span class="to-cart">В корзину</span>
                  </div>

                  <div class="shop-card">
                    <div class="shop-thumb"><i class="p-shape shape-7"></i><span class="badge hit">хит</span></div>
                    <s class="bar" style="width:78%"></s>
                    <s class="bar" style="width:48%"></s>
                    <b class="price">1 190 ₽</b>
                    <span class="to-cart">В корзину</span>
                  </div>

                  <div class="shop-card">
                    <div class="shop-thumb"><i class="p-shape shape-8"></i><span class="badge sale">−40%</span></div>
                    <s class="bar" style="width:72%"></s>
                    <s class="bar" style="width:52%"></s>
                    <b class="price">990 ₽</b>
                    <span class="to-cart">В корзину</span>
                  </div>
                </div>

              </div>
            </div>
          </div>
          <div class="project-meta">
            <h3>Онлайн-магазин</h3>
            <p>От знакомства с товаром до покупки</p>
          </div>
        </article>

        <!-- 2) МИДАС — Бизнес-сайт (финтех) -->
        <article class="project">
          <div class="project-art card-business-midas">
            <div class="mock-browser midas-mock">
              <div class="midas-nav">
                <b>МИДАС</b>
                <div class="midas-links">
                  <span>Возможности</span>
                  <span>Как это работает</span>
                  <span>Преимущества</span>
                </div>
                <div class="midas-btn-top">Лист ожидания</div>
              </div>

              <div class="midas-main">
                <div class="midas-left">
                  <div class="midas-text">
                    <h4>Ищете высокую доходность?</h4>
                    <p>Инвестируйте с нами и получайте 5% или 8% годовых с низким риском через токенизированные облигации.</p>
                    <div class="midas-cta-group">
                      <div class="midas-btn-dark">Присоединиться</div>
                      <div class="midas-link-demo">
                        Записаться на демо
                        <span class="play-icon"></span>
                      </div>
                    </div>
                  </div>

                  <div class="midas-bottom-cards">
                    <div class="midas-card-gray short">
                      <div class="midas-num">1.5%</div>
                      <div class="midas-label">Сложный<br>процент</div>
                    </div>
                    <div class="midas-card-gray tall">
                      <div class="midas-num">4.5%</div>
                      <div class="midas-label">Гособлигации<br>США</div>
                    </div>
                  </div>
                </div>

                <div class="midas-right">
                  <div class="midas-card-blue">
                    <div>
                      <div class="midas-num blue">8%</div>
                      <div class="midas-label blue">Корпоративные<br>облигации</div>
                    </div>
                    <div class="midas-chart">
                      <div class="m-bar" style="height: 30%;"></div>
                      <div class="m-bar" style="height: 55%;"></div>
                      <div class="m-bar" style="height: 40%;"></div>
                      <div class="m-bar" style="height: 75%;"></div>
                      <div class="m-bar" style="height: 50%;"></div>
                      <div class="m-bar" style="height: 90%;"></div>
                      <div class="m-bar" style="height: 60%;"></div>
                      <div class="m-bar" style="height: 100%;"></div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div class="project-meta">
            <h3>Бизнес-сайт</h3>
            <p>Объединить услуги, команду и кейсы</p>
          </div>
        </article>


        <!-- 3) PULSE — Лендинг / Запуск продукта -->
        <article class="project small">
          <div class="project-art card-landing-pulse">
            <div class="mock-browser mock-land">
              <div class="mock-nav">
                <b>PULSE</b>
                <span>Продукт &nbsp; Тарифы &nbsp; <i class="nav-pill">Попробовать</i></span>
              </div>
              <div class="mock-main land-main">

                <div class="land-hero">
                  <div class="land-copy">
                    <span class="land-eyebrow">новый запуск</span>
                    <h4>Запустите<br>продукт ярко</h4>
                    <p>Лендинг, который объясняет ценность за пять секунд.</p>
                    <span class="land-cta">Начать бесплатно</span>
                  </div>

                  <div class="land-visual">
                    <i class="land-blob"></i>
                    <div class="land-card">
                      <i class="land-dot"></i>
                      <s class="bar" style="width:72%"></s>
                      <s class="bar" style="width:46%"></s>
                      <b class="land-num">+38%</b>
                      <span class="land-sub">конверсия</span>
                    </div>
                  </div>
                </div>

                <div class="land-strip">
                  <span>Быстрый старт</span>
                  <span>Аналитика</span>
                  <span>Поддержка 24/7</span>
                </div>

              </div>
            </div>
          </div>
          <div class="project-meta">
            <h3>Лендинг / Запуск продукта</h3>
            <p>Ярко представить предложение и собрать заявки</p>
          </div>
        </article>


        <!-- 7) AXIS / bureau — Бизнес-сайт / Компания (анимированная) -->
        <article class="project">
          <div class="project-art card-corp-axis-animated">
            <div class="mock-browser mock-corp">

              <div class="mock-nav">
                <b>AXIS / bureau</b>
                <span>Услуги &nbsp; Команда &nbsp; Контакты</span>
              </div>

              <div class="corp-main">

                <div class="corp-left">
                  <span class="corp-eyebrow">с 2008 года</span>
                  <h4>Проектируем<br>бизнес-системы</h4>
                  <p>Строим и сопровождаем объекты по всей стране</p>

                  <div class="corp-rows">
                    <div class="corp-row"><i></i><s class="bar" style="width:72%"></s></div>
                    <div class="corp-row"><i></i><s class="bar" style="width:54%"></s></div>
                    <div class="corp-row"><i></i><s class="bar" style="width:63%"></s></div>
                  </div>
                </div>

                <div class="corp-right">
                  <div class="corp-stats">
                    <div><b>120+</b><span>проектов</span></div>
                    <div><b>18</b><span>лет на рынке</span></div>
                    <div><b>9</b><span>наград</span></div>
                  </div>

                  <div class="corp-chart">
                    <i style="height:32%"></i>
                    <i style="height:55%"></i>
                    <i style="height:44%"></i>
                    <i style="height:74%"></i>
                    <i style="height:100%"></i>
                  </div>
                </div>

              </div>
            </div>
          </div>

          <div class="project-meta">
            <h3>Бизнес-сайт / Компания</h3>
            <p>Объединить услуги, команду и кейсы</p>
          </div>
        </article>


        <!-- 8) LUMEN — портфолио фотографа -->
        <article class="project">
          <div class="project-art card-portfolio-lumen">
            <div class="mock-browser">
              <div class="mock-nav"><b>LOGO</b><span>Работы · Контакты</span></div>

              <div class="mock-main">
                <div class="pf-rail"><span>Photography</span><span>2026</span></div>

                <div class="pf-grid">

                  <div class="pf-tile pf-a">
                    <div class="pf-blob"></div>
                    <div class="pf-ring"></div>
                    <span class="pf-cap">01 / Портрет</span>
                  </div>

                  <div class="pf-tile pf-b">
                    <div class="pf-arc"></div>
                    <div class="pf-head">
                      <span class="pf-kicker">избранное</span>
                      <span class="pf-title">LUMEN</span>
                    </div>
                    <span class="pf-cap">свет · тень · форма</span>
                  </div>

                  <div class="pf-tile pf-c">
                    <div class="pf-square"></div>
                    <div class="pf-square pf-square--fill"></div>
                    <span class="pf-cap">02 / Форма</span>
                  </div>

                  <div class="pf-tile pf-d">
                    <div class="pf-dot"></div>
                    <span class="pf-cap">03 / Серия</span>
                  </div>

                  <div class="pf-tile pf-e">
                    <span class="pf-word">PORT<br><span>FOLIO</span></span>
                    <span class="pf-cap">04 / Свет</span>
                  </div>

                  <div class="pf-badge">EST<br>2016</div>
                </div>
              </div>
            </div>
          </div>

          <div class="project-meta">
            <h3>LUMEN</h3>
            <p>Портфолио фотографа</p>
          </div>
        </article>


        <!-- 9) AV / ANNA VOLKOVA — бенто-портфолио -->
        <article class="project">
          <div class="project-art card-portfolio-av">
            <div class="mock-browser">

              <div class="mock-nav">
                <b>AV</b>
                <span>Работы · О себе · Контакты</span>
                <i class="nav-mark"></i>
              </div>

              <div class="mock-main">

                <div class="tile tile-hero">
                  <div class="blob-a"></div>
                  <div class="blob-b"></div>
                  <span class="hero-index">01 / 24</span>
                  <div class="hero-copy">
                    <span class="eyebrow">Портфолио</span>
                    <strong>ANNA<br>VOLKOVA</strong>
                    <span class="role">fashion · portrait</span>
                  </div>
                </div>

                <div class="tile tile-about">
                  <span class="eyebrow">О себе</span>
                  <p>Съёмки в студии и на природе. Свет, плёнка, живой кадр.</p>
                  <div class="dot-row"><i></i><i></i><i></i></div>
                </div>

                <div class="tile tile-photo">
                  <div class="c1"></div>
                  <div class="c2"></div>
                  <span class="tile-label">Серия «Тени»</span>
                </div>

                <div class="tile tile-stats">
                  <div class="stat"><b>120+</b><span>съёмок</span></div>
                  <div class="stat"><b>8</b><span>лет</span></div>
                </div>

                <div class="tile tile-cta">
                  <span class="plus">+</span>
                  <span class="cta-text">Записаться<br>на съёмку</span>
                </div>

              </div>
            </div>
          </div>

          <div class="project-meta">
            <h3>Название</h3>
            <p>Назначение сайта</p>
          </div>
        </article>


        <!-- 10) АРТЁМ КАДР — уже был изолирован через .project-portfolio -->
        <article class="project project-portfolio small">
          <div class="project-art">
            <div class="portfolio-card">
              <div class="portfolio-brand">АРТЁМ<br>КАДР</div>

              <div class="portfolio-menu" aria-hidden="true">
                <span></span>
                <span></span>
              </div>

              <div class="portfolio-kicker">ПОРТРЕТЫ · 2026</div>

              <div class="portfolio-heading">
                Свет<br>
                <em>внутри</em>
              </div>

              <div class="portfolio-action" aria-label="Посмотреть портфолио">
                Смотреть
              </div>

              <div class="portfolio-shot portfolio-shot-main"></div>
              <div class="portfolio-shot portfolio-shot-left"></div>
              <div class="portfolio-shot portfolio-shot-right"></div>

              <div class="portfolio-index">
                <span>01</span>
                <span class="portfolio-index-line"></span>
                <span>04</span>
              </div>

              <div class="portfolio-socials">
                <span>Портреты</span>
                <span>Истории</span>
              </div>
            </div>
          </div>

          <div class="project-meta">
            <h3>Портфолио фотографа</h3>
            <p>Показать характер, свет и живые истории</p>
          </div>
        </article>





        <!-- 12) Иван Иванов — Личный бренд -->
        <article class="project small">
          <div class="project-art card-personal-ivan">
            <div class="mock-browser">
              <div class="pb-mock">
                <div class="pb-header">
                  <div class="pb-logo">M</div>
                  <div class="pb-nav">
                    <span>Главная</span>
                    <span class="pb-active">Обо мне</span>
                    <span>Услуги</span>
                  </div>
                  <div class="pb-menu-icon" role="button" tabindex="0" aria-label="Меню">
                    <span></span>
                    <span></span>
                    <span></span>
                  </div>
                </div>
                <div class="pb-main">
                  <div class="pb-left">
                    <span class="pb-num pb-active">01</span>
                    <span class="pb-num">02</span>
                    <span class="pb-num">03</span>
                    <span class="pb-num">04</span>
                    <span class="pb-num">05</span>
                  </div>
                  <div class="pb-center">
                    <div class="pb-img-wrapper">
                      <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
                        <rect width="100" height="100" fill="#f9fafb"></rect>
                        <line x1="0" y1="50" x2="100" y2="50" stroke="#e5e7eb" stroke-width="0.5"></line>
                        <line x1="50" y1="0" x2="50" y2="100" stroke="#e5e7eb" stroke-width="0.5"></line>
                        <circle cx="50" cy="35" r="14" fill="#9ca3af"></circle>
                        <path d="M 25 85 C 25 65, 35 55, 50 55 C 65 55, 75 65, 75 85 Z" fill="#9ca3af"></path>
                        <circle cx="50" cy="35" r="18" stroke="#ef4444" stroke-width="1.5" stroke-dasharray="3 2" fill="none"></circle>
                        <circle cx="50" cy="35" r="2" fill="#ef4444"></circle>
                      </svg>
                      <div class="pb-play" role="button" tabindex="0" aria-label="Воспроизвести видео">
                        <svg width="6" height="8" viewBox="0 0 8 10" fill="none" xmlns="http://www.w3.org/2000/svg">
                          <path d="M8 5L0 10V0L8 5Z" fill="white"></path>
                        </svg>
                      </div>
                    </div>
                  </div>
                  <div class="pb-right">
                    <div class="pb-controls">
                      <div class="pb-view-toggle">
                        <div class="pb-toggle-item pb-toggle-active">
                          <span></span><span></span><span></span>
                        </div>
                        <div class="pb-toggle-item pb-grid">
                          <span></span><span></span><span></span><span></span>
                        </div>
                      </div>
                      <div class="pb-arrows">
                        <div class="pb-arrow pb-prev" role="button" tabindex="0" aria-label="Назад">
                          <svg width="4" height="6" viewBox="0 0 6 10" fill="none">
                            <path d="M6 1L2 5L6 9" stroke="currentColor" stroke-width="1.5"></path>
                          </svg>
                        </div>
                        <div class="pb-arrow pb-next" role="button" tabindex="0" aria-label="Вперед">
                          <svg width="4" height="6" viewBox="0 0 6 10" fill="none">
                            <path d="M1 1L5 5L1 9" stroke="currentColor" stroke-width="1.5"></path>
                          </svg>
                        </div>
                      </div>
                    </div>
                    <h4>ИВАН<br>ИВАНОВ</h4>
                    <p>Экспертное<br>мнение</p>
                  </div>
                </div>
                <div class="pb-footer">
                  <div class="pb-footer-links">
                    <span>Контакты</span>
                    <span>Поддержка</span>
                    <span>Новости</span>
                  </div>
                  <div class="pb-thumbnails">
                    <div class="pb-thumb pb-thumb-active"></div>
                    <div class="pb-thumb"></div>
                    <div class="pb-thumb"></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div class="project-meta">
            <h3>Личный бренд</h3>
            <p>Выделиться среди конкурентов и транслировать ценности</p>
          </div>
        </article>


        <!-- 13) ANNA / DESIGN — Личный бренд (простой мокап) -->
        <article class="project small">
          <div class="project-art card-personal-annadesign">
            <div class="mock-browser">
              <div class="mock-nav"><b>ANNA / DESIGN</b><span>На связи ↗</span></div>
              <div class="mock-main">
                <h4>Идеи обретают<br><em>адрес.</em></h4>
                <p>Дизайнер. Исследователь. Автор.</p>
                <div class="mock-circle"></div>
              </div>
            </div>
          </div>
          <div class="project-meta">
            <h3>Личный бренд</h3>
            <p>Показать экспертизу через сильную подачу</p>
          </div>
        </article>


        <div class="project-btn" role="button" tabindex="0" data-contact="" data-title="Давайте начнём" data-title-em="с вашей идеи"
          data-intro="Выберите удобный способ связи. Пары предложений достаточно."
          data-summary="<?php echo esc_attr($default_summary); ?>">А какой сайт нужен вам?</div>
      </div>
    </section>


    <section class="steps-grid reveal">
      <div class="wrap">
        <div class="steps-header">
          <div class="section-label"><span>05 <span></span></span> Всё правильно</div>
          <h2>Вы — про бизнес.<br><em>Я — про ваш сайт.</em></h2>
          <p>Четыре шага от заявки до запуска. <br>Без скрытых этапов и лишних согласований. </p>
          <button class="project-btn steps-btn" data-contact="" data-title="Давайте начнём"
            data-title-em="с вашей идеи"
            data-intro="Выберите удобный способ связи. Пары предложений достаточно."
            data-summary="<?php echo esc_attr($default_summary); ?>">Ок, обсудим!</button>
        </div>
        <div class="steps">
          <div class="step">
            <div>
              <h3>Ловим вайб</h3>
              <p>Обсуждаем продукт, аудиторию и цель. <br>Собираем референсы, фиксируем объём, стоимость и сроки.
              </p>
            </div>
          </div>
          <div class="step">
            <div>
              <h3>Проектирую. <br>Формулирую.</h3>
              <p>Продумываю структуру, сценарии и дизайн-систему. <br>Пишу подробные инструкции для AI.</p>
            </div>
          </div>
          <div class="step">
            <div>
              <h3>AI генерирует. <br>Я докручиваю.</h3>
              <p>Проверяю и дорабатываю код, адаптивность, формы, <br>анимации и скорость. Вы видите
                промежуточный
                результат.</p>
            </div>
          </div>
          <div class="step">
            <div>
              <h3>Запускаем в мир</h3>
              <p>Подключаю домен и аналитику, публикую сайт. <br>Передаю доступы, объясняю, как пользоваться.</p>
            </div>
          </div>
        </div>
      </div>
    </section>


    <?php
    /**
     * Пресеты для кнопок прайса — строго исходные тексты из макета.
     * Индекс массива соответствует порядковому номеру карточки (0, 1, 2).
     */
    $price_btn_presets = array(
      array(
        'title'   => 'Обсудим лендинг',
        'title_em' => 'для вашей задачи!',
        'intro'   => 'Расскажите пару слов о том, что вам нужно, этого достаточно для старта.',
        'summary' => 'Здравствуйте, Анастасия! Мне нужен лендинг, давайте обсудим.',
        'label'   => 'Нужен такой сайт',
      ),
      array(
        'title'   => 'Обсудим сайт',
        'title_em' => 'для вашей задачи!',
        'intro'   => 'Расскажите пару слов о том, что вам нужно, этого достаточно для старта.',
        'summary' => 'Здравствуйте, Анастасия! Мне нужен полноценный сайт, давайте обсудим.',
        'label'   => 'Обсудить сайт',
      ),
      array(
        'title'   => 'Обсудим ваш',
        'title_em' => 'онлайн-магазин!',
        'intro'   => 'Расскажите пару слов о том, что вам нужно, этого достаточно для старта.',
        'summary' => 'Здравствуйте, Анастасия! Мне нужен онлайн-магазин, давайте обсудим.',
        'label'   => 'Обсудить магазин',
      ),
    );

    // Оставляем ровно три карточки, в исходном порядке
    $price_items = array_slice(array_values($price_items), 0, 3);
    ?>

    <?php if (! empty($price_items)) : ?>
      <section id="pricing" class="wrap reveal">
        <div class="section-label"><span>06 <span></span></span> Стоимость</div>
        <div class="section-head">
          <h2>Без студийного счёта.<br><em>Без сюрпризов в смете.</em></h2>
          <p>Фиксированная цена и состав работ. <br>Вы знаете, за что платите и что получаете.</p>
        </div>
        <div class="price-grid">
          <?php
          foreach ($price_items as $index => $item) :
            $badge = isset($item['shildik'])   ? $item['shildik']   : '';
            $title = isset($item['nazvanie'])  ? $item['nazvanie']  : '';
            $sroki = isset($item['sroki'])     ? $item['sroki']     : '';
            $desc  = isset($item['opisanie'])  ? $item['opisanie']  : '';
            $cost  = isset($item['stoimost'])  ? $item['stoimost']  : '';
            $list  = isset($item['spisok'])    ? $item['spisok']    : '';

            // Первая карточка — featured (как в макете)
            $card_class = 'price-card' . (0 === $index ? ' featured' : '');

            // Пресет кнопки — по индексу, с безопасным фолбэком
            $btn = isset($price_btn_presets[$index])
              ? $price_btn_presets[$index]
              : $price_btn_presets[0];
          ?>
            <article class="<?php echo esc_attr($card_class); ?>">
              <div class="price-title">
                <div class="price-top">
                  <?php if ($badge) : ?>
                    <span class="price-badge"><?php echo esc_html($badge); ?></span>
                  <?php endif; ?>
                  <?php if ($sroki) : ?>
                    <div class="duration">
                      <svg xmlns="http://www.w3.org/2000/svg" version="1.1" width="768" height="768"
                        viewBox="0 0 768 768">
                        <path
                          d="M736 384c0-97.184-39.424-185.248-103.104-248.896s-151.712-103.104-248.896-103.104-185.248 39.424-248.896 103.104-103.104 151.712-103.104 248.896 39.424 185.248 103.104 248.896 151.712 103.104 248.896 103.104 185.248-39.424 248.896-103.104 103.104-151.712 103.104-248.896zM672 384c0 79.552-32.192 151.488-84.352 203.648s-124.096 84.352-203.648 84.352-151.488-32.192-203.648-84.352-84.352-124.096-84.352-203.648 32.192-151.488 84.352-203.648 124.096-84.352 203.648-84.352 151.488 32.192 203.648 84.352 84.352 124.096 84.352 203.648zM352 192v192c0 12.448 7.104 23.264 17.696 28.608l128 64c15.808 7.904 35.040 1.504 42.944-14.304s1.504-35.040-14.304-42.944l-110.336-55.136v-172.224c0-17.664-14.336-32-32-32s-32 14.336-32 32z" />
                      </svg><?php echo esc_html($sroki); ?>
                    </div>
                  <?php endif; ?>
                </div>
                <?php if ($title) : ?>
                  <h3><?php echo esc_html($title); ?></h3>
                <?php endif; ?>
              </div>

              <?php if ($desc) : ?>
                <p class="price-description"><?php echo wp_kses_post($desc); ?></p>
              <?php endif; ?>

              <?php if ($cost) : ?>
                <div class="price"><?php echo esc_html($cost); ?></div>
              <?php endif; ?>

              <?php if ($list) : ?>
                <?php echo wp_kses_post($list); ?>
              <?php endif; ?>

              <button class="btn" data-contact
                data-title="<?php echo esc_attr($btn['title']); ?>"
                data-title-em="<?php echo esc_attr($btn['title_em']); ?>"
                data-intro="<?php echo esc_attr($btn['intro']); ?>"
                data-summary="<?php echo esc_attr($btn['summary']); ?>">
                <?php echo esc_html($btn['label']); ?>
              </button>
            </article>
          <?php endforeach; ?>
        </div>
        <div class="price-terms">
          <span>50% на старте <br>50% перед передачей сайта</span>
          <span>Хостинг, домен и платные сервисы — отдельно, по согласованию.</span>
          <span>Бесплатная поддержка сайта включает исправление ошибок и мелкие правки, но не новые функции.</span>
          <span>Есть подписка на расширенную поддержку после запуска.</span>
        </div>
      </section>
    <?php endif; ?>



    <section class="stats reveal">
      <div class="wrap">
        <div class="stats-grid">
          <article class="stat-card"><strong>20+</strong><span>вайб-проектов запущено</span></article>
          <article class="stat-card"><strong>5 дней</strong><span>средний срок
              запуска</span></article>
          <article class="stat-card"><strong>×3</strong><span>выгоднее студии</span></article>
          <article class="stat-card"><strong>100%</strong><span>качество кода</span></article>
        </div>
      </div>
    </section>


    <?php if (! empty($review_items)) : ?>
      <section id="reviews" class="reviews reveal">
        <div class="wrap">
          <div class="section-label"><span>07 <span></span></span> Отзывы</div>
          <div class="section-head">
            <h2>Запустили.<br><em>Что говорят.</em></h2>
            <div class="slider-nav">
              <button class="slider-btn" id="reviewsPrev" type="button" aria-label="Предыдущий отзыв"
                aria-controls="reviewsTrack">
                <svg version="1.1" xmlns="http://www.w3.org/2000/svg" width="4608" height="1024"
                  viewBox="0 0 4608 1024">
                  <g id="icomoon-ignore">
                  </g>
                  <path
                    d="M564.063 96.915c33.068-62.174-53.709-129.834-102.29-79.154-146.761 146.684-292.111 294.804-437.467 442.924-30.12 24.556-33.448 75.236-3.204 101.098 144.969 147.859 290.063 295.847 435.8 442.922 32.688 36.052 99.343 18.681 111.002-28.080 1.924-20.114 4.235-44.149-12.559-58.778-108.822-114.293-222.128-224.272-330.437-339.215 235.586 1.437 4072.602 0.783 4308.063 0.392 38.196 3.526 79.726-26.908 74.599-68.835 2.179-34.352-29.609-63.481-62.166-63.35-238.28-2.482-4078.371 2.221-4316.656-2.351 108.186-119.254 227.006-228.45 335.316-347.573z">
                  </path>
                </svg>
              </button>
              <button class="slider-btn" id="reviewsNext" type="button" aria-label="Следующий отзыв"
                aria-controls="reviewsTrack">
                <svg version="1.1" xmlns="http://www.w3.org/2000/svg" width="4608" height="1024"
                  viewBox="0 0 4608 1024">
                  <g id="icomoon-ignore">
                  </g>
                  <path
                    d="M564.063 96.915c33.068-62.174-53.709-129.834-102.29-79.154-146.761 146.684-292.111 294.804-437.467 442.924-30.12 24.556-33.448 75.236-3.204 101.098 144.969 147.859 290.063 295.847 435.8 442.922 32.688 36.052 99.343 18.681 111.002-28.080 1.924-20.114 4.235-44.149-12.559-58.778-108.822-114.293-222.128-224.272-330.437-339.215 235.586 1.437 4072.602 0.783 4308.063 0.392 38.196 3.526 79.726-26.908 74.599-68.835 2.179-34.352-29.609-63.481-62.166-63.35-238.28-2.482-4078.371 2.221-4316.656-2.351 108.186-119.254 227.006-228.45 335.316-347.573z">
                  </path>
                </svg>
              </button>
            </div>
          </div>
          <div class="reviews-track" id="reviewsTrack" role="region" tabindex="0"
            aria-label="Отзывы клиентов — прокрутите вправо">
            <?php foreach ($review_items as $review) : ?>
              <?php
              $review_text = isset($review['otzyv']) ? $review['otzyv'] : '';
              $review_name = isset($review['imya']) ? $review['imya'] : '';
              $review_sign = isset($review['podpis']) ? $review['podpis'] : '';

              $avatar = $review_name
                ? mb_strtoupper(mb_substr(trim($review_name), 0, 1, 'UTF-8'), 'UTF-8')
                : '★';
              ?>
              <article class="review-card">
                <span class="review-mark" aria-hidden="true">”</span>
                <p class="review-quote"><?php echo nl2br(esc_html($review_text)); ?></p>
                <div class="review-author">
                  <span class="review-avatar" aria-hidden="true"><?php echo esc_html($avatar); ?></span>
                  <div>
                    <strong><?php echo esc_html($review_name); ?></strong>
                    <?php if ($review_sign) : ?>
                      <small><?php echo esc_html($review_sign); ?></small>
                    <?php endif; ?>
                  </div>
                </div>
              </article>
            <?php endforeach; ?>
          </div>
          <p class="reviews-note">Отзывы публикуются с согласия клиентов.</p>
        </div>
      </section>
    <?php endif; ?>


    <?php if (! empty($faq_items)) : ?>
      <section id="faq" class="wrap faq reveal">
        <div class="faq-grid">
          <div class="faq-header">
            <div class="section-label"><span>08 <span></span></span> частые вопросы</div>
            <h2>Коротко<br><em>о важном</em></h2>
            <p class="faq-intro">Никакой магии за закрытой дверью.<br>Рассказываю, как всё устроено.</p>
            <button class="project-btn faq-btn" data-contact data-title="Есть вопрос?" data-title-em="Пишите!"
              data-intro="Выберите удобный способ связи. Отвечу в рабочие часы и как можно скорее."
              data-summary="Здравствуйте, Анастасия! У меня вопрос о сайте на вайбкодинге.">
              Задать свой вопрос
            </button>
          </div>
          <div class="faq-list">
            <?php foreach ($faq_items as $faq) : ?>
              <?php
              $question = isset($faq['vopros']) ? $faq['vopros'] : '';
              $answer   = isset($faq['otvet']) ? $faq['otvet'] : '';
              ?>
              <details>
                <summary><?php echo esc_html($question); ?></summary>
                <div class="faq-body">
                  <div class="faq-body-inner">
                    <?php echo wp_kses_post(wpautop($answer)); ?>
                  </div>
                </div>
              </details>
            <?php endforeach; ?>
          </div>
          <button class="project-btn faq-btn mob-btn" data-contact data-title="Есть вопрос?" data-title-em="Пишите!"
            data-intro="Выберите удобный способ связи. Отвечу в рабочие часы и как можно скорее."
            data-summary="Здравствуйте, Анастасия! У меня вопрос о сайте на вайбкодинге.">
            Задать свой вопрос
          </button>
        </div>
      </section>
    <?php endif; ?>


    <section id="contact" class="contact reveal shown">
      <div class="wrap">
        <div class="contact-box">

          <div class="contact-left">
            <span class="available">
              <span class="dot"></span>
              <span data-availability="">Принимаю проекты на сентябрь</span>
            </span>
            <h2>Давайте начнём<br><em>с вашей идеи</em></h2>
            <p>Расскажите о задаче — в течение рабочего дня отвечу с вопросами и следующим шагом. Без спама и
              отдела
              продаж.</p>
          </div>

          <div class="contact-right">
            <div class="channels">
              <?php if ($phone_href) : ?>
                <a class="channel" href="<?php echo esc_url($phone_href); ?>" data-channel="phone">
                  <span class="channel_icon">
                    <svg xmlns="http://www.w3.org/2000/svg" version="1.1" width="1024" height="1024"
                      viewBox="0 0 1024 1024">
                      <g id="icomoon-ignore"></g>
                      <path
                        d="M1024 836.096c0 18.432-4.102 37.376-12.817 55.808-8.721 18.432-20.002 35.84-34.873 52.224-25.122 27.648-52.81 47.616-84.093 60.416-30.766 12.8-64.097 19.456-99.988 19.456-52.304 0-108.197-12.288-167.162-37.376-58.969-25.088-117.938-58.88-176.394-101.376-58.968-43.008-114.86-90.624-168.188-143.36-52.816-53.248-100.503-109.056-143.063-167.424-42.047-58.368-75.89-116.736-100.503-174.592-24.613-58.368-36.919-114.176-36.919-167.424 0-34.816 6.153-68.096 18.46-98.816 12.306-31.232 31.792-59.904 58.968-85.504 32.817-32.256 68.711-48.128 106.656-48.128 14.358 0 28.715 3.072 41.535 9.216 13.332 6.144 25.126 15.36 34.356 28.672l118.962 167.424c9.23 12.8 15.896 24.576 20.511 35.84 4.615 10.752 7.179 21.504 7.179 31.232 0 12.288-3.589 24.576-10.768 36.352-6.666 11.776-16.408 24.064-28.715 36.352l-38.971 40.448c-5.641 5.632-8.204 12.288-8.204 20.48 0 4.096 0.513 7.68 1.538 11.776 1.538 4.096 3.077 7.168 4.102 10.24 9.23 16.896 25.126 38.912 47.687 65.536 23.075 26.624 47.688 53.76 74.352 80.896 27.69 27.136 54.354 52.224 81.53 75.264 26.664 22.528 48.711 37.888 66.148 47.104 2.566 1.024 5.638 2.56 9.227 4.096 4.102 1.536 8.209 2.048 12.823 2.048 8.715 0 15.383-3.072 21.020-8.704l38.975-38.4c12.817-12.8 25.122-22.528 36.915-28.672 11.793-7.168 23.592-10.752 36.409-10.752 9.745 0 19.996 2.048 31.278 6.656s23.074 11.264 35.897 19.968l169.722 120.32c13.335 9.216 22.562 19.968 28.206 32.768 5.126 12.8 8.203 25.6 8.203 39.936z" />
                    </svg>
                  </span>
                  <div class="channel_text">
                    <strong>Позвонить</strong>
                    <small>Обсудить голосом</small>
                  </div>
                  <span class="phone-time">в будни <br>c 9:00 до 20:00</span>
                </a>
              <?php endif; ?>

              <?php if ($telegram_href) : ?>

                <a class="channel" href="<?php echo $telegram_href; ?>" target="_blank"
                  rel="noopener noreferrer" data-channel="telegram">
                  <span class="channel_icon">
                    <svg xmlns="http://www.w3.org/2000/svg" version="1.1" width="1024" height="1024"
                      viewBox="0 0 1024 1024">
                      <g id="icomoon-ignore"></g>
                      <path
                        d="M23.172 313.188c-6.017 2.005-11.35 5.658-15.393 10.544s-6.634 10.809-7.478 17.094c-0.844 6.285 0.094 12.681 2.705 18.46s6.793 10.709 12.067 14.229l299.624 165.169c5.584 3.077 11.924 4.517 18.289 4.152s12.499-2.518 17.697-6.212l318.313-226.982c15.378-10.302 33.78 8.098 23.48 23.479l-226.985 318.311c-3.694 5.198-5.848 11.33-6.212 17.697s1.075 12.704 4.152 18.287l165.171 299.628c3.518 5.271 8.451 9.451 14.228 12.065s12.174 3.548 18.462 2.705c6.283-0.843 12.204-3.433 17.095-7.475 4.885-4.048 8.535-9.379 10.541-15.396l311.459-934.378c1.982-5.966 2.265-12.366 0.819-18.484s-4.566-11.713-9.011-16.158c-4.445-4.446-10.041-7.566-16.161-9.014s-12.517-1.164-18.486 0.818l-934.377 311.459z" />
                    </svg>
                  </span>
                  <div class="channel_text">
                    <strong>Telegram</strong>
                    <small>Написать в чат</small>
                  </div>
                </a>
              <?php endif; ?>

              <?php if ($max_href) : ?>
                <a class="channel" href="<?php echo esc_url($max_href); ?>" target="_blank"
                  rel="noopener noreferrer" data-channel="max">
                  <span class="channel_icon">
                    <svg xmlns="http://www.w3.org/2000/svg" version="1.1" width="1024" height="1024"
                      viewBox="0 0 1024 1024">
                      <g id="icomoon-ignore"></g>
                      <path
                        d="M522.752 1005.158c-97.792 0-143.258-14.234-222.208-71.373-49.971 64.205-208.179 114.381-215.040 28.57 0-64.512-14.234-118.989-30.413-178.381-19.354-73.318-41.267-154.931-41.267-273.101 0-282.419 231.731-494.797 506.266-494.797 274.739 0 490.086 222.925 490.086 497.459 0.922 270.234-217.19 490.189-487.424 491.622zM526.746 260.096c-133.734-6.861-237.875 85.606-261.018 230.81-18.944 120.115 14.746 266.342 43.622 274.022 13.824 3.379 48.538-24.781 70.144-46.387 35.84 24.781 77.517 39.629 120.832 43.11 138.547 6.656 256.922-98.816 266.24-237.158 5.427-138.65-101.274-256.102-239.821-264.090v-0.307z" />
                    </svg>
                  </span>
                  <div class="channel_text">
                    <strong>MAX</strong>
                    <small>Написать в чат</small>
                  </div>
                </a>
              <?php endif; ?>
            </div>
          </div>
          <div class="top-line">
            <?php if ($email_href) : ?>
              <a class="email-button" href="<?php echo esc_url($email_href); ?>" data-channel="email">Предпочитаете почту? <span class="underline">Написать email</span></a>
            <?php endif; ?>
            <span class="personal">Отвечаю лично, без ботов</span>
          </div>


        </div>
      </div>
    </section>
  </main>
  <footer class="footer">
    <div class="footer-inner wrap">
      <p class="site-footer__copy">Все права защищены © <?php echo date('Y'); ?></p>
      <p>Сделано вайбкодингом, доведено до ума человеком.</p>
    </div>
  </footer>
  <dialog id="contactSheet" aria-labelledby="sheetTitle">
    <div class="sheet">
      <div class="handle"></div>
      <button class="sheet-close" aria-label="Закрыть окно">×</button>
      <span class="available">
        <span class="dot"></span>
        <span data-availability>Принимаю проекты на сентябрь</span>
      </span>
      <h2 id="sheetTitle">Давайте начнём<br><em id="sheetTitle_em">с вашей идеи.</em></h2>
      <p id="sheetIntro">Выберите удобный способ связи. Пары предложений достаточно.</p>
      <div class="sheet-message">
        <div class="sheet-summary" id="summary">Здравствуйте, Анастасия! Мне нужен сайт, давайте обсудим.
        </div>
        <button class="copy-btn" id="copyBrief">Скопировать сообщение</button>
      </div>
      <div class="channels">
        <?php if ($phone_href) : ?>
          <a class="channel" href="<?php echo esc_url($phone_href); ?>" data-channel="phone">
            <span class="channel_icon">
              <svg xmlns="http://www.w3.org/2000/svg" version="1.1" width="1024" height="1024"
                viewBox="0 0 1024 1024">
                <g id="icomoon-ignore">
                </g>
                <path
                  d="M1024 836.096c0 18.432-4.102 37.376-12.817 55.808-8.721 18.432-20.002 35.84-34.873 52.224-25.122 27.648-52.81 47.616-84.093 60.416-30.766 12.8-64.097 19.456-99.988 19.456-52.304 0-108.197-12.288-167.162-37.376-58.969-25.088-117.938-58.88-176.394-101.376-58.968-43.008-114.86-90.624-168.188-143.36-52.816-53.248-100.503-109.056-143.063-167.424-42.047-58.368-75.89-116.736-100.503-174.592-24.613-58.368-36.919-114.176-36.919-167.424 0-34.816 6.153-68.096 18.46-98.816 12.306-31.232 31.792-59.904 58.968-85.504 32.817-32.256 68.711-48.128 106.656-48.128 14.358 0 28.715 3.072 41.535 9.216 13.332 6.144 25.126 15.36 34.356 28.672l118.962 167.424c9.23 12.8 15.896 24.576 20.511 35.84 4.615 10.752 7.179 21.504 7.179 31.232 0 12.288-3.589 24.576-10.768 36.352-6.666 11.776-16.408 24.064-28.715 36.352l-38.971 40.448c-5.641 5.632-8.204 12.288-8.204 20.48 0 4.096 0.513 7.68 1.538 11.776 1.538 4.096 3.077 7.168 4.102 10.24 9.23 16.896 25.126 38.912 47.687 65.536 23.075 26.624 47.688 53.76 74.352 80.896 27.69 27.136 54.354 52.224 81.53 75.264 26.664 22.528 48.711 37.888 66.148 47.104 2.566 1.024 5.638 2.56 9.227 4.096 4.102 1.536 8.209 2.048 12.823 2.048 8.715 0 15.383-3.072 21.020-8.704l38.975-38.4c12.817-12.8 25.122-22.528 36.915-28.672 11.793-7.168 23.592-10.752 36.409-10.752 9.745 0 19.996 2.048 31.278 6.656s23.074 11.264 35.897 19.968l169.722 120.32c13.335 9.216 22.562 19.968 28.206 32.768 5.126 12.8 8.203 25.6 8.203 39.936z" />
              </svg>
            </span>
            <div class="channel_text">
              <strong>Позвонить</strong>
              <small>Обсудить голосом</small>
            </div>
            <span class="phone-time">в будни <br>c 9:00 до 20:00</span>
          </a>
        <?php endif; ?>

        <?php if ($telegram_href) : ?>
          <a class="channel" href="<?php echo $telegram_href; ?>" target="_blank"
            rel="noopener noreferrer" data-channel="telegram">
            <span class="channel_icon">
              <svg xmlns="http://www.w3.org/2000/svg" version="1.1" width="1024" height="1024"
                viewBox="0 0 1024 1024">
                <g id="icomoon-ignore">
                </g>
                <path
                  d="M23.172 313.188c-6.017 2.005-11.35 5.658-15.393 10.544s-6.634 10.809-7.478 17.094c-0.844 6.285 0.094 12.681 2.705 18.46s6.793 10.709 12.067 14.229l299.624 165.169c5.584 3.077 11.924 4.517 18.289 4.152s12.499-2.518 17.697-6.212l318.313-226.982c15.378-10.302 33.78 8.098 23.48 23.479l-226.985 318.311c-3.694 5.198-5.848 11.33-6.212 17.697s1.075 12.704 4.152 18.287l165.171 299.628c3.518 5.271 8.451 9.451 14.228 12.065s12.174 3.548 18.462 2.705c6.283-0.843 12.204-3.433 17.095-7.475 4.885-4.048 8.535-9.379 10.541-15.396l311.459-934.378c1.982-5.966 2.265-12.366 0.819-18.484s-4.566-11.713-9.011-16.158c-4.445-4.446-10.041-7.566-16.161-9.014s-12.517-1.164-18.486 0.818l-934.377 311.459z" />
              </svg>
            </span>
            <div class="channel_text">
              <strong>Telegram</strong>
              <small>Написать в чат</small>
            </div>
          </a>
        <?php endif; ?>

        <?php if ($max_href) : ?>
          <a class="channel" href="<?php echo esc_url($max_href); ?>" target="_blank"
            rel="noopener noreferrer" data-channel="max">
            <span class="channel_icon">
              <svg xmlns="http://www.w3.org/2000/svg" version="1.1" width="1024" height="1024"
                viewBox="0 0 1024 1024">
                <g id="icomoon-ignore">
                </g>
                <path
                  d="M522.752 1005.158c-97.792 0-143.258-14.234-222.208-71.373-49.971 64.205-208.179 114.381-215.040 28.57 0-64.512-14.234-118.989-30.413-178.381-19.354-73.318-41.267-154.931-41.267-273.101 0-282.419 231.731-494.797 506.266-494.797 274.739 0 490.086 222.925 490.086 497.459 0.922 270.234-217.19 490.189-487.424 491.622zM526.746 260.096c-133.734-6.861-237.875 85.606-261.018 230.81-18.944 120.115 14.746 266.342 43.622 274.022 13.824 3.379 48.538-24.781 70.144-46.387 35.84 24.781 77.517 39.629 120.832 43.11 138.547 6.656 256.922-98.816 266.24-237.158 5.427-138.65-101.274-256.102-239.821-264.090v-0.307z" />
              </svg>
            </span>
            <div class="channel_text">
              <strong>MAX</strong>
              <small>Написать в чат</small>
            </div>
          </a>
        <?php endif; ?>
      </div>

      <div class="top-line">
        <?php if ($email_href) : ?>
          <a class="email-button" href="<?php echo esc_url($email_href); ?>" data-channel="email">Предпочитаете почту? <span class="underline">Написать email</span></a>
        <?php endif; ?>
        <span class="personal">Отвечаю лично, без ботов</span>
      </div>
      <p class="sheet-status" id="sheetStatus" role="status"></p>
    </div>
  </dialog>

  <?php wp_footer(); ?>
</body>

</html>