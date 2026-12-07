/* landing.js — все скрипты лендинга.
   Настройки контактов — здесь же, перед публикацией. */

document.documentElement.classList.add('js');

const reduced = false;
const months = ['январь','февраль','март','апрель','май','июнь','июль','август','сентябрь','октябрь','ноябрь','декабрь'];

function updateDate() {
  const now = new Date();
  const day = now.getDate();
  const monthIndex = day >= 25
    ? (now.getMonth() + 1) % 12
    : now.getMonth();

  document.querySelectorAll('[data-availability]').forEach(el => {
    el.textContent = 'Принимаю проекты на ' + months[monthIndex];
  });

  const year = document.getElementById('year');
  if (year) year.textContent = now.getFullYear();
}
updateDate();
document.addEventListener('visibilitychange', () => { if (!document.hidden) updateDate(); });

/* Reveal */
if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('shown'); observer.unobserve(e.target); }
    });
  }, { threshold: .08 });
  document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
} else {
  document.querySelectorAll('.reveal').forEach(el => el.classList.add('shown'));
}

/* Печатающийся заголовок */
const typed = document.getElementById('typed');
if (typed) {
  const words = ['Сайт', 'Лендинг', 'Портфолио', 'Магазин'];
  let wordIndex = 0;
  let charIndex = words[0].length;
  let deleting = true;
  function typeNext() {
    const word = words[wordIndex];
    if (deleting) {
      charIndex--;
      typed.textContent = word.slice(0, Math.max(0, charIndex));
      if (charIndex <= 0) {
        deleting = false;
        wordIndex = (wordIndex + 1) % words.length;
        setTimeout(typeNext, 250);
        return;
      }
    } else {
      charIndex++;
      typed.textContent = words[wordIndex].slice(0, charIndex);
      if (charIndex >= words[wordIndex].length) {
        deleting = true;
        setTimeout(typeNext, 1700);
        return;
      }
    }
    setTimeout(typeNext, deleting ? 45 : 85);
  }
  if (!reduced) setTimeout(typeNext, 1500);
}

/* Анимация промпта в hero-visual */
const promptText = 'Создай лендинг, следуй инструкциям в SKILL.md';
let promptTimer;
function animatePrompt() {
  clearTimeout(promptTimer);
  const text = document.getElementById('promptText');
  const preview = document.getElementById('sitePreview');
  const codeLines = document.querySelectorAll('#codeText .code-line');
  const floatTag = document.querySelector('#heroVisual .float-tag');
  if (!text || !preview) return;

  codeLines.forEach(line => line.classList.remove('shown'));
  if (floatTag) floatTag.classList.remove('shown');

  if (reduced) {
    text.textContent = promptText;
    preview.classList.remove('building');
    codeLines.forEach(line => line.classList.add('shown'));
    if (floatTag) floatTag.classList.add('shown');
    return;
  }

  let index = 0;
  text.textContent = '';
  preview.classList.add('building');

  function revealCodeLines(i) {
    if (i >= codeLines.length) {
      promptTimer = setTimeout(() => {
        preview.classList.remove('building');
        promptTimer = setTimeout(() => { if (floatTag) floatTag.classList.add('shown'); }, 500);
      }, 300);
      return;
    }
    codeLines[i].classList.add('shown');
    promptTimer = setTimeout(() => revealCodeLines(i + 1), 220);
  }

  function tick() {
    text.textContent = promptText.slice(0, ++index);
    if (index < promptText.length) promptTimer = setTimeout(tick, 26);
    else promptTimer = setTimeout(() => revealCodeLines(0), 300);
  }
  tick();
}
const replay = document.getElementById('replay');
if (replay) replay.onclick = animatePrompt;
animatePrompt();

/* Модалка контактов */
const sheet = document.getElementById('contactSheet');
const status = document.getElementById('sheetStatus');
const summary = document.getElementById('summary');
const copy = document.getElementById('copyBrief');
const sheetTitleEl = document.getElementById('sheetTitle');
const sheetTitleEmEl = document.getElementById('sheetTitle_em');
const sheetIntroEl = document.getElementById('sheetIntro');
const sheetMessage = document.querySelector('.sheet-message');
let prepared = '';

/* Дефолтные тексты шторки — используются, если кнопка не передала свои через data-атрибуты */
const SHEET_DEFAULTS = {
  title: 'Давайте начнём',
  titleEm: 'с вашей идеи.',
  intro: 'Выберите удобный способ связи. Пары предложений достаточно.'
};

/* #sheetTitle — это <h2>, где основной текст лежит в текстовом узле рядом с <em id="sheetTitle_em">.
   Меняем только этот текстовый узел, не трогая <em>. */
function setSheetTitleMain(textValue) {
  if (!sheetTitleEl) return;
  const node = Array.from(sheetTitleEl.childNodes).find(n => n.nodeType === Node.TEXT_NODE);
  if (node) node.textContent = textValue;
}

function openSheet(options = {}) {
  if (!sheet) return;
  const { plan, title, titleEm, intro, summaryText } = options;

  if (copy) copy.classList.remove('is-copied'), copy.textContent = 'Скопировать сообщение';

status.textContent = '';

  setSheetTitleMain(title || SHEET_DEFAULTS.title);
  if (sheetTitleEmEl) sheetTitleEmEl.textContent = titleEm || SHEET_DEFAULTS.titleEm;

  sheetIntroEl.textContent = intro
    ? intro
    : plan
      ? 'Обсудим «' + plan + '». Выберите удобный способ связи.'
      : SHEET_DEFAULTS.intro;

  if (summaryText) {
    prepared = summaryText;
  } else if (plan && !prepared) {
    prepared = 'Здравствуйте, Анастасия! Меня интересует ' + plan + '. Хочу обсудить проект.';
  }

  summary.textContent = prepared;
  if (sheetMessage) sheetMessage.style.display = prepared ? '' : 'none';
  if (!sheet.open) { sheet.showModal(); document.body.style.overflow = 'hidden'; }
}

document.querySelectorAll('[data-contact]').forEach(btn => {
  btn.addEventListener('click', () => {
    prepared = '';
    openSheet({
      plan: btn.dataset.plan,
      title: btn.dataset.title,
      titleEm: btn.dataset.titleEm,
      intro: btn.dataset.intro,
      summaryText: btn.dataset.summary
    });
  });
});

function closeSheetAnimated() {
  if (!sheet || !sheet.open || sheet.classList.contains('is-closing')) return;
  sheet.classList.add('is-closing');
}

const sheetClose = document.querySelector('.sheet-close');
if (sheetClose) sheetClose.onclick = () => closeSheetAnimated();
if (sheet) {
  sheet.addEventListener('close', () => document.body.style.overflow = '');
  sheet.addEventListener('animationend', event => {
    if (event.animationName === 'slideDown' && sheet.classList.contains('is-closing')) {
      sheet.classList.remove('is-closing');
      sheet.close();
    }
  });
  sheet.addEventListener('cancel', event => {
    event.preventDefault();
    closeSheetAnimated();
  });
  sheet.addEventListener('click', event => {
    if (event.target !== sheet) return;
    const r = sheet.getBoundingClientRect();
    if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) closeSheetAnimated();
  });
}

/* Каналы связи */
/* Каналы связи — ссылки теперь в HTML (href), JS только докручивает поведение */
const names = { phone: 'Телефон', telegram: 'Telegram', max: 'MAX', email: 'Email' };

// В письмо подставляем актуальный текст заявки перед переходом
document.querySelectorAll('[data-channel="email"]').forEach(link => {
  link.addEventListener('click', () => {
    const body = encodeURIComponent(prepared || 'Здравствуйте, Анастасия! Хочу обсудить проект.');
    link.href = 'mailto:info@greendiz.ru?subject=' + encodeURIComponent('Обсудим сайт') + '&body=' + body;
  });
});

// Для telegram/max текст сообщения нельзя подставить в ссылку — просто подсказываем скопировать
document.querySelectorAll('[data-channel="telegram"], [data-channel="max"]').forEach(link => {
  link.addEventListener('click', () => {
    if (status) status.textContent = 'Чат открыт. Скопируйте подготовленное сообщение и отправьте его самостоятельно.';
  });
});
document.querySelectorAll('[data-channel]').forEach(btn => btn.onclick = () => useChannel(btn.dataset.channel));



if (copy) {
  const copyDefaultText = copy.textContent;

  function resetCopyState() {
    copy.classList.remove('is-copied');
    copy.textContent = copyDefaultText;
  }

  copy.onclick = async () => {
    try {
      await navigator.clipboard.writeText(prepared);
      status.textContent = 'Сообщение скопировано. Откройте чат и отправьте его.';
      copy.classList.add('is-copied');
      copy.textContent = 'Скопировано';
    } catch (e) {
      const selection = window.getSelection();
      const range = document.createRange();
      range.selectNodeContents(summary);
      selection.removeAllRanges(); selection.addRange(range);
      status.textContent = 'Текст выделен. Скопируйте его через меню устройства или Ctrl+C / ⌘C.';
    }
  };
}

/* Слайдер отзывов */
const reviewsTrack = document.getElementById('reviewsTrack');
if (reviewsTrack) {
  const prevBtn = document.getElementById('reviewsPrev');
  const nextBtn = document.getElementById('reviewsNext');
  function slideStep() {
    const card = reviewsTrack.querySelector('.review-card');
    if (!card) return reviewsTrack.clientWidth;
    const styles = getComputedStyle(reviewsTrack);
    const gap = parseFloat(styles.columnGap || styles.gap) || 0;
    return card.getBoundingClientRect().width + gap;
  }
  function updateSlider() {
    const max = reviewsTrack.scrollWidth - reviewsTrack.clientWidth - 2;
    prevBtn.disabled = reviewsTrack.scrollLeft <= 2;
    nextBtn.disabled = reviewsTrack.scrollLeft >= max;
  }
  prevBtn.addEventListener('click', () => reviewsTrack.scrollBy({ left: -slideStep(), behavior: reduced ? 'auto' : 'smooth' }));
  nextBtn.addEventListener('click', () => reviewsTrack.scrollBy({ left: slideStep(), behavior: reduced ? 'auto' : 'smooth' }));
  reviewsTrack.addEventListener('scroll', updateSlider, { passive: true });
  window.addEventListener('resize', updateSlider);
  updateSlider();
}

/* FAQ */
const faqItems = document.querySelectorAll('.faq details');
const faqTimers = new WeakMap();
function openFaq(item) {
  clearTimeout(faqTimers.get(item));
  item.open = true;
  void item.offsetHeight;
  item.classList.add('is-open');
}
function closeFaq(item) {
  clearTimeout(faqTimers.get(item));
  item.classList.remove('is-open');
  const timer = setTimeout(() => { item.open = false; faqTimers.delete(item); }, 400);
  faqTimers.set(item, timer);
}
faqItems.forEach(item => {
  if (item.open) item.classList.add('is-open');
  const summaryEl = item.querySelector('summary');
  summaryEl.addEventListener('click', event => {
    event.preventDefault();
    faqItems.forEach(other => {
      if (other !== item && other.classList.contains('is-open')) closeFaq(other);
    });
    item.classList.contains('is-open') ? closeFaq(item) : openFaq(item);
  });
});

document.addEventListener('DOMContentLoaded', function () {
   const hand = document.querySelector('.hero__hand');
   if (!hand) return;

   if (!('IntersectionObserver' in window)) {
      hand.classList.add('is-visible');
      return;
   }

   const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
         if (entry.isIntersecting) {
            void entry.target.offsetWidth;
            entry.target.classList.add('is-visible');
         } else {
            entry.target.classList.remove('is-visible');
         }
      });
   }, {
      threshold: 0.3
   });

   observer.observe(hand);
});

