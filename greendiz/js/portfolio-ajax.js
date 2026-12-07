(function($) {
    $(document).ready(function() {
        const container = $('.portfolio__grid');
        const filtersWrapper = $('.portfolio__filters');
        const defaultFilter = 'all';

        // Определяем активный фильтр из URL при загрузке страницы
        function getFilterFromUrl() {
            const params = new URLSearchParams(window.location.search);
            return params.get('filter') || defaultFilter;
        }

        function updateUrl(filter) {
            const url = new URL(window.location.href);
            if (filter === defaultFilter) {
                url.searchParams.delete('filter');
            } else {
                url.searchParams.set('filter', filter);
            }
            history.pushState({ filter: filter }, '', url);
        }

        function setActiveButton(filter) {
            filtersWrapper.find('.filter-btn').each(function() {
                const btnFilter = $(this).data('filter');
                if (btnFilter === filter) {
                    $(this).addClass('is-active');
                } else {
                    $(this).removeClass('is-active');
                }
            });
        }

        function loadPosts(filter, updateHistory = true) {
            $.ajax({
                url: portfolio_ajax.ajax_url,
                type: 'POST',
                data: {
                    action: 'portfolio_filter',
                    nonce: portfolio_ajax.nonce,
                    filter: filter
                },
                beforeSend: function() {
                    container.addClass('is-loading');
                },
                success: function(response) {
                    if (response.success) {
                        container.replaceWith(response.data);
                        // после замены контейнера нужно обновить ссылку на новый контейнер
                        // (или использовать делегирование, но проще заново получить)
                        // В вашем шаблоне контейнер – это div.portfolio__grid
                        // Можно просто переопределить переменную container после обновления DOM
                        container = $('.portfolio__grid');
                    }
                },
                complete: function() {
                    container.removeClass('is-loading');
                }
            });

            if (updateHistory) {
                updateUrl(filter);
                setActiveButton(filter);
            }
        }

        // Обработчик клика по кнопкам фильтра
        filtersWrapper.on('click', '.filter-btn', function(e) {
            e.preventDefault();
            const filter = $(this).data('filter');
            loadPosts(filter);
        });

        // Обработка перехода по истории (кнопки "назад/вперёд")
        window.addEventListener('popstate', function(e) {
            const filter = e.state ? e.state.filter : getFilterFromUrl();
            loadPosts(filter, false);
            setActiveButton(filter);
        });

        // Инициализация при первой загрузке страницы
        const initialFilter = getFilterFromUrl();
        if (initialFilter !== defaultFilter) {
            // Если в URL уже есть фильтр, выполнить запрос
            loadPosts(initialFilter, false);
            setActiveButton(initialFilter);
        }
    });
})(jQuery);