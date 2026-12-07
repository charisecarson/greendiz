<div class="popup" id="mainPopup" aria-hidden="true">
  <div class="popup__overlay" data-popup-close></div>
  <div class="popup__content" role="dialog" aria-modal="true">
    <button class="popup__close" data-popup-close aria-label="Закрыть">
      <span aria-hidden="true">&times;</span>
    </button>

    <!-- Заголовок и мета-информация (цена/сроки) -->
    <div class="popup__header">
      <h3 class="popup__title" id="popupTitle"></h3>
      <div class="popup__meta" id="popupMeta" style="display:none;">
        <span class="popup__time" id="popupTime"></span>
        <span class="popup__price" id="popupPrice"></span>
      </div>
    </div>

    <!-- Основное содержимое -->
    <div class="popup__body" id="popupBody"></div>

    <!-- Футер с кнопками (примеры, контакт) -->
    <div class="popup__footer" id="popupFooter" style="display:none;">
      <a href="#" class="button popup__btn--outline" id="popupExamples" target="_blank" rel="noopener">Примеры сайтов</a>
      <a href="#contact" class="button popup__btn--primary" data-popup-close>Обсудить такой сайт</a>
    </div>

    <!-- Навигация (влево/вправо) -->
    <button class="popup__nav popup__nav--prev" data-popup-nav="prev" aria-label="Предыдущий">‹</button>
    <button class="popup__nav popup__nav--next" data-popup-nav="next" aria-label="Следующий">›</button>
  </div>
</div>