/* 맨 위로 가기 버튼 — 300px 이상 스크롤하면 우측 하단에 표시, 클릭 시 최상단으로 이동 */
(function () {
  'use strict';

  var THRESHOLD = 300;

  function init() {
    var isEnglish = (document.documentElement.lang || '').toLowerCase().indexOf('en') === 0;
    var label = isEnglish ? 'Back to top' : '맨 위로';
    var btn = document.querySelector('.back-to-top');

    if (!btn) {
      btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'back-to-top';
      document.body.appendChild(btn);
    }
    if (!btn.firstChild) {
      var arrow = document.createElement('span');
      arrow.setAttribute('aria-hidden', 'true');
      arrow.textContent = '↑';
      btn.appendChild(arrow);
    }
    if (!btn.getAttribute('aria-label')) btn.setAttribute('aria-label', label);
    if (!btn.getAttribute('title')) btn.setAttribute('title', label);

    var ticking = false;

    function paint() {
      ticking = false;
      var y = window.pageYOffset || document.documentElement.scrollTop || 0;
      var show = y >= THRESHOLD;
      btn.classList.toggle('is-visible', show);
      btn.tabIndex = show ? 0 : -1;
      btn.setAttribute('aria-hidden', show ? 'false' : 'true');
    }

    function onScroll() {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(paint);
      }
    }

    btn.addEventListener('click', function () {
      var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      try {
        window.scrollTo({ top: 0, left: 0, behavior: reduce ? 'auto' : 'smooth' });
      } catch (err) {
        window.scrollTo(0, 0);
      }
    });

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    paint();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
