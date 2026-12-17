/**
 * Greendiz — Opt-in Cookie & Yandex.Metrika Consent (152-ФЗ)
 * Яндекс.Метрика (21215953) загружается только после явного нажатия «Принять».
 */
(function () {
    'use strict';

    var STORAGE_KEY = 'gd_cookie_consent_v1';
    var METRIKA_ID  = 21215953;
    var TTL_MS      = 180 * 24 * 60 * 60 * 1000; // ~6 месяцев

    var panel      = document.getElementById('cookie-notice');
    var btnAccept  = document.getElementById('cookie-notice-accept');
    var btnReject  = document.getElementById('cookie-notice-reject');
    var metrikaLoaded = false;

    function readConsent() {
        try {
            var raw = localStorage.getItem(STORAGE_KEY);
            if (!raw) return null;
            var data = JSON.parse(raw);
            if (!data || (data.choice !== 'accepted' && data.choice !== 'rejected')) return null;
            if (!data.expires || Date.now() > data.expires) {
                localStorage.removeItem(STORAGE_KEY);
                return null;
            }
            return data;
        } catch (e) {
            return null;
        }
    }

    function saveConsent(choice) {
        try {
            var now = Date.now();
            localStorage.setItem(STORAGE_KEY, JSON.stringify({
                choice: choice,
                at: now,
                expires: now + TTL_MS
            }));
        } catch (e) {}
    }

    function loadMetrika() {
        if (metrikaLoaded) return;
        metrikaLoaded = true;

        (function (m, e, t, r, i, k, a) {
            m[i] = m[i] || function () { (m[i].a = m[i].a || []).push(arguments); };
            m[i].l = 1 * new Date();
            for (var j = 0; j < document.scripts.length; j++) {
                if (document.scripts[j].src === r) return;
            }
            k = e.createElement(t);
            a = e.getElementsByTagName(t)[0];
            k.async = 1;
            k.src = r;
            a.parentNode.insertBefore(k, a);
        })(window, document, 'script', 'https://mc.yandex.ru/metrika/tag.js', 'ym');

        window.ym(METRIKA_ID, 'init', {
            clickmap: true,
            referrer: document.referrer,
            url: location.href,
            accurateTrackBounce: true,
            trackLinks: true
        });
    }

    function showPanel() {
        if (panel) {
            panel.hidden = false;
            panel.classList.add('is-visible');
        }
    }

    function hidePanel() {
        if (panel) {
            panel.hidden = true;
            panel.classList.remove('is-visible');
        }
    }

    var saved = readConsent();
    if (saved && saved.choice === 'accepted') {
        hidePanel();
        loadMetrika();
    } else if (saved && saved.choice === 'rejected') {
        hidePanel();
    } else {
        showPanel();
    }

    if (btnAccept) {
        btnAccept.addEventListener('click', function () {
            saveConsent('accepted');
            hidePanel();
            loadMetrika();
        });
    }

    if (btnReject) {
        btnReject.addEventListener('click', function () {
            var wasLoaded = metrikaLoaded;
            saveConsent('rejected');
            hidePanel();
            if (wasLoaded) {
                window.location.reload();
            }
        });
    }

    // Повторное открытие настроек cookie из футера
    document.addEventListener('click', function (e) {
        var trigger = e.target.closest ? e.target.closest('[data-cookie-settings]') : null;
        if (trigger) {
            e.preventDefault();
            showPanel();
        }
    });
})();
