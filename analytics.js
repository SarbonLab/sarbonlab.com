/* Аналитика SarbonLab.
   Здесь живут счётчики и отправка целей по кликам.

   На сайте нет страницы «спасибо»: все обращения уходят кликом в WhatsApp,
   на телефон или на почту. Поэтому конверсии считаются событиями на клики,
   а не переходом на отдельный адрес.

   Цели:
     form_whatsapp  — заполнил форму на контактах и нажал отправку (самый горячий)
     whatsapp_click — любая другая кнопка WhatsApp
     phone_click    — клик по номеру телефона
     email_click    — клик по почте
     instagram_click — клик по ссылке на Instagram
     telegram_click — клик по ссылке на Telegram-канал
     checklist_click — запрос чек-листа в WhatsApp (вместе с whatsapp_click)
*/
(function () {
  'use strict';

  // Локальный просмотр (localhost) в статистику и рекламные конверсии не попадает.
  if (/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname)) { return; }

  var YM_ID = 112184697;
  var GA_ID = 'G-8T0C5TFS6K';
  var AW_ID = 'AW-18425048791';   // Google Ads
  // Метки конверсий Google Ads: какие цели считаются конверсиями в рекламе
  var AW_LABELS = {
    form_whatsapp: 'AW-18425048791/k5QZCMSZ5vAcENfd39FE',
    phone_click:   'AW-18425048791/Ec5cCMeZ5vAcENfd39FE'
  };

  /* ---------- Google Analytics 4 ---------- */
  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { window.dataLayer.push(arguments); };
  gtag('js', new Date());
  gtag('config', GA_ID);
  gtag('config', AW_ID);
  (function () {
    var s = document.createElement('script');
    s.async = 1;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA_ID;
    (document.head || document.getElementsByTagName('head')[0]).appendChild(s);
  })();

  /* ---------- Яндекс.Метрика ---------- */
  (function (m, e, t, r, i, k, a) {
    m[i] = m[i] || function () { (m[i].a = m[i].a || []).push(arguments); };
    m[i].l = 1 * new Date();
    for (var j = 0; j < document.scripts.length; j++) {
      if (document.scripts[j].src === r) { return; }
    }
    k = e.createElement(t); a = e.getElementsByTagName(t)[0];
    k.async = 1; k.src = r; a.parentNode.insertBefore(k, a);
  })(window, document, 'script', 'https://mc.yandex.ru/metrika/tag.js?id=' + YM_ID, 'ym');

  ym(YM_ID, 'init', {
    ssr: true,
    webvisor: true,
    clickmap: true,
    ecommerce: 'dataLayer',
    referrer: document.referrer,
    url: location.href,
    accurateTrackBounce: true,
    trackLinks: true
  });

  /* ---------- Отправка цели ---------- */
  function goal(name, params) {
    try { if (window.ym) { ym(YM_ID, 'reachGoal', name, params); } } catch (e) {}
    try { if (window.gtag) { window.gtag('event', name, params); } } catch (e) {}
    try { if (window.gtag && AW_LABELS[name]) { window.gtag('event', 'conversion', { send_to: AW_LABELS[name] }); } } catch (e) {}
  }

  /* ---------- Клики ---------- */
  document.addEventListener('click', function (ev) {
    var el = ev.target;
    if (!el || !el.closest) { return; }
    var node = el.closest('a, button');
    if (!node) { return; }

    var params = { page: location.pathname };

    // Кнопка формы на странице контактов — самое горячее обращение.
    if (node.id === 'send') {
      params.place = 'form';
      goal('form_whatsapp', params);
      return;
    }

    var href = node.getAttribute('href') || '';
    if (href.indexOf('wa.me') !== -1) {
      params.place = node.getAttribute('data-place')
                   || (node.classList.contains('btn-sm') ? 'header'
                   : node.closest('.mbar') ? 'mbar'
                   : 'body');
      goal('whatsapp_click', params);
      if (node.getAttribute('data-goal')) { goal(node.getAttribute('data-goal'), params); }
    } else if (href.indexOf('tel:') === 0) {
      goal('phone_click', params);
    } else if (href.indexOf('mailto:') === 0) {
      goal('email_click', params);
    } else if (href.indexOf('instagram.com') !== -1) {
      goal('instagram_click', params);
    } else if (href.indexOf('t.me/') !== -1) {
      goal('telegram_click', params);
    }
  }, true);
})();
