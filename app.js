(function () {
  'use strict';

  var searchInput = document.querySelector('[data-search]');
  var chips = Array.prototype.slice.call(document.querySelectorAll('[data-filter]'));
  var cards = Array.prototype.slice.call(document.querySelectorAll('[data-post]'));
  var countEl = document.querySelector('[data-result-count]');
  var emptyEl = document.querySelector('[data-empty]');

  if (!cards.length) return;

  var state = { category: 'all', query: '' };

  function normalize(value) {
    return (value || '').toLowerCase().replace(/\s+/g, ' ').trim();
  }

  function labelFor(category) {
    for (var i = 0; i < chips.length; i++) {
      if (chips[i].getAttribute('data-filter') === category) {
        return chips[i].getAttribute('data-label') || category;
      }
    }
    return category;
  }

  function apply() {
    var q = normalize(state.query);
    var shown = 0;

    cards.forEach(function (card) {
      var cat = card.getAttribute('data-category') || '';
      var haystack = normalize(card.getAttribute('data-keywords') + ' ' + card.textContent);
      var catOk = state.category === 'all' || cat === state.category;
      var queryOk = !q || haystack.indexOf(q) !== -1;
      var visible = catOk && queryOk;
      card.hidden = !visible;
      if (visible) shown += 1;
    });

    if (countEl) {
      if (state.category !== 'all' && state.query) {
        countEl.textContent = '‘' + labelFor(state.category) + '’ + 검색어 ‘' + state.query + '’ 결과 ' + shown + '종 (전체 ' + cards.length + '종)';
      } else if (state.category !== 'all') {
        countEl.textContent = labelFor(state.category) + ' 카테고리 ' + shown + '종 (전체 ' + cards.length + '종)';
      } else if (state.query) {
        countEl.textContent = '검색어 ‘' + state.query + '’ 결과 ' + shown + '종 (전체 ' + cards.length + '종)';
      } else {
        countEl.textContent = '전체 ' + cards.length + '종의 양식';
      }
    }

    if (emptyEl) {
      emptyEl.hidden = shown !== 0;
    }
  }

  chips.forEach(function (chip) {
    chip.addEventListener('click', function () {
      state.category = chip.getAttribute('data-filter') || 'all';
      chips.forEach(function (c) {
        var active = c === chip;
        c.classList.toggle('is-active', active);
        c.setAttribute('aria-pressed', active ? 'true' : 'false');
      });
      apply();
    });
  });

  var hubSearchLink = document.querySelector('[data-hub-search]');
  function syncHubSearchLink() {
    if (!hubSearchLink || !searchInput) return;
    var value = (searchInput.value || '').trim();
    hubSearchLink.href = value
      ? 'https://bizlifenote.com/?q=' + encodeURIComponent(value)
      : 'https://bizlifenote.com/';
  }

  if (searchInput) {
    searchInput.addEventListener('input', function () {
      state.query = searchInput.value || '';
      apply();
      syncHubSearchLink();
    });
    searchInput.addEventListener('keydown', function (event) {
      if (event.key === 'Escape') {
        searchInput.value = '';
        state.query = '';
        apply();
        syncHubSearchLink();
      }
    });
  }
  syncHubSearchLink();

  // ?cat=카테고리키 로 진입하면 해당 카테고리로 필터
  try {
    var params = new URLSearchParams(window.location.search);
    var initialCat = params.get('cat');
    if (initialCat) {
      for (var i = 0; i < chips.length; i++) {
        if (chips[i].getAttribute('data-filter') === initialCat) {
          chips[i].click();
          break;
        }
      }
    }
  } catch (err) {
    /* URLSearchParams 미지원 환경은 전체 목록으로 동작 */
  }

  apply();
})();
