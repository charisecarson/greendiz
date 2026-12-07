(function () {
    'use strict';

    var root = document.querySelector('[data-vd-demo]');
    if (root) initDemo(root);
    [].forEach.call(document.querySelectorAll('[data-vd-compare]'), initCompare);

    function initDemo(root) {
        var js = root.querySelector('.vd-demo__js');
        var video = js && js.querySelector('video');
        var tabs = [].slice.call(root.querySelectorAll('[role="tab"]'));
        var panel = root.querySelector('[role="tabpanel"]');
        var pp = root.querySelector('[data-vd-pp]');
        var stage = root.querySelector('[data-vd-stage]');
        if (!js || !video || !tabs.length) return;

        var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        var idx = 0, inView = false, paused = reduce, nextLoader = null;

        js.hidden = false;

        function setPP() {
            pp.classList.toggle('is-paused', paused);
            pp.setAttribute('aria-label', paused ? 'Воспроизвести' : 'Поставить на паузу');
        }

        function play() {
            var p = video.play();
            if (p && p.catch) p.catch(function () {});
        }

        function preloadNext() {
            var n = tabs[(idx + 1) % tabs.length];
            if (!nextLoader) {
                nextLoader = document.createElement('video');
                nextLoader.muted = true;
                nextLoader.preload = 'auto';
            }
            nextLoader.src = n.dataset.src;
        }

        function select(i, focus) {
            idx = (i + tabs.length) % tabs.length;
            tabs.forEach(function (t, k) {
                var on = k === idx;
                t.setAttribute('aria-selected', on ? 'true' : 'false');
                t.tabIndex = on ? 0 : -1;
                t.style.setProperty('--p', 0);
            });
            var d = tabs[idx].dataset;
            panel.setAttribute('aria-labelledby', tabs[idx].id);
            panel.querySelector('.vd-caption__t').textContent = d.title;
            panel.querySelector('.vd-caption__p').textContent = d.text;
            video.setAttribute('aria-label', 'Видео без звука: ' + d.title);
            video.poster = d.poster;
            video.src = d.src;
            video.load();
            if (focus) tabs[idx].focus({ preventScroll: true });
            var box = tabs[idx].parentNode;
            if (box.scrollWidth > box.clientWidth + 1 && box.scrollHeight <= box.clientHeight + 20) {
                box.scrollTo({ left: tabs[idx].offsetLeft - (box.clientWidth - tabs[idx].offsetWidth) / 2, behavior: reduce ? 'auto' : 'smooth' });
            }
            if (inView && !paused) play();
            if (inView) preloadNext();
        }

        tabs.forEach(function (t, k) {
            t.addEventListener('click', function () {
                paused = false;
                setPP();
                select(k);
            });
            t.addEventListener('keydown', function (e) {
                var to = null;
                if (e.key === 'ArrowRight' || e.key === 'ArrowDown') to = k + 1;
                else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') to = k - 1;
                else if (e.key === 'Home') to = 0;
                else if (e.key === 'End') to = tabs.length - 1;
                if (to === null) return;
                e.preventDefault();
                select(to, true);
            });
        });

        pp.addEventListener('click', function () {
            paused = !paused;
            setPP();
            if (paused) video.pause(); else play();
        });

        video.addEventListener('timeupdate', function () {
            if (video.duration) tabs[idx].style.setProperty('--p', Math.min(1, video.currentTime / video.duration));
        });
        video.addEventListener('ended', function () {
            if (!paused && inView) select(idx + 1);
        });

        if ('IntersectionObserver' in window) {
            new IntersectionObserver(function (entries) {
                inView = entries[0].isIntersecting;
                if (inView) preloadNext();
                if (inView && !paused) play(); else video.pause();
            }, { threshold: 0.5 }).observe(stage);
        } else {
            inView = true;
        }
        document.addEventListener('visibilitychange', function () {
            if (document.hidden) video.pause();
            else if (inView && !paused) play();
        });

        var x0 = null, y0 = 0;
        stage.addEventListener('pointerdown', function (e) { x0 = e.clientX; y0 = e.clientY; });
        stage.addEventListener('pointerup', function (e) {
            if (x0 === null) return;
            var dx = e.clientX - x0, dy = e.clientY - y0;
            x0 = null;
            if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) {
                paused = false;
                setPP();
                select(idx + (dx < 0 ? 1 : -1));
            }
        });
        stage.addEventListener('pointercancel', function () { x0 = null; });

        setPP();
        select(0);
    }

    function initCompare(fig) {
        var screen = fig.querySelector('.vd-cmp__screen');
        var range = fig.querySelector('.vd-cmp__range');
        if (!screen || !range) return;
        range.hidden = false;
        function upd() { screen.style.setProperty('--p', range.value + '%'); }
        range.addEventListener('input', upd);
        upd();
    }
})();
