/*
 * 쿠팡 파트너스 다이나믹 배너 로더 (bizlifenote 5개 사이트 공통)
 *
 * 페이지 안의 .cp-widget-wrap 에 배너를 붙이면서, 로딩 중에는 안내 문구를 보여 주고
 * 스크립트·배너가 차단되거나 응답하지 않으면 .cp-ad-box 를 통째로 숨깁니다.
 *   - 로딩 중: "추천 상품을 불러오는 중입니다…" (.cp-widget-status)
 *   - iframe 생성 감지(MutationObserver) → data-cp-state="ready", 로딩 문구 제거
 *   - 9초 내 iframe 미생성 / g.js onerror / 15초 스크립트 타임아웃
 *       → data-cp-state="hidden" + .cp-ad-box 통째로 hidden (높이 0)
 *
 * 배너 파라미터(trackingCode AF4996371, bannerId 1072283 등)는 기존 인라인 스크립트와 동일합니다.
 */
(function () {
  "use strict";

  var BANNER_PARAMS = {"id":1072283,"template":"carousel","trackingCode":"AF4996371","width":"100%","height":"140","tsource":"","container":".cp-widget-wrap"};
  var SCRIPT_URL = "https://ads-partners.coupang.com/g.js";
  var CONTAINER_SELECTOR = ".cp-widget-wrap";
  var MOUNT_TIMEOUT_MS = 9000;
  var SCRIPT_TIMEOUT_MS = 15000;
  var PENDING_TEXT = "추천 상품을 불러오는 중입니다…";

  var containers = document.querySelectorAll(CONTAINER_SELECTOR);
  if (!containers.length) return;

  var record = { state: "pending", reason: "", mounted: false };

  function adBoxOf(el) {
    return el && el.closest ? el.closest(".cp-ad-box") : null;
  }

  function ensureStatus(el) {
    var status = el.querySelector(".cp-widget-status");
    if (!status) {
      status = document.createElement("div");
      status.className = "cp-widget-status";
      status.setAttribute("role", "status");
      status.textContent = PENDING_TEXT;
      el.appendChild(status);
    }
    return status;
  }

  function hideBox(el, reason) {
    el.setAttribute("data-cp-state", "hidden");
    if (reason) el.setAttribute("data-cp-reason", reason);
    record.state = "hidden";
    record.reason = reason || "";
    var box = adBoxOf(el);
    if (box) box.hidden = true;
  }

  function watchContainer(el, timeoutMs) {
    if (el.getAttribute("data-cp-watch") === "true") return;
    el.setAttribute("data-cp-watch", "true");
    ensureStatus(el);
    var done = false;
    var observer = null;
    var timer = null;

    function ready() {
      if (done) return;
      done = true;
      if (observer) observer.disconnect();
      if (timer) clearTimeout(timer);
      el.setAttribute("data-cp-state", "ready");
      el.removeAttribute("data-cp-reason");
      record.state = "ready";
      record.reason = "";
      var status = el.querySelector(".cp-widget-status");
      if (status && status.parentNode) status.parentNode.removeChild(status);
      var box = adBoxOf(el);
      if (box) box.hidden = false;
    }

    function check() {
      if (el.querySelector("iframe")) ready();
    }

    if (window.MutationObserver) {
      observer = new MutationObserver(check);
      observer.observe(el, { childList: true, subtree: true });
    }
    check();
    if (!done) {
      timer = setTimeout(function () {
        if (observer) observer.disconnect();
        if (!done && !el.querySelector("iframe")) hideBox(el, "no-iframe");
      }, timeoutMs);
    }
  }

  function failAll(reason) {
    for (var i = 0; i < containers.length; i++) {
      if (!containers[i].querySelector("iframe")) hideBox(containers[i], reason);
    }
  }

  function mountAll() {
    for (var i = 0; i < containers.length; i++) {
      var el = containers[i];
      if (el.getAttribute("data-cp-mounted") === "true") continue;
      watchContainer(el, MOUNT_TIMEOUT_MS);
      try {
        if (!window.PartnersCoupang || typeof window.PartnersCoupang.G !== "function") {
          throw new Error("PartnersCoupang.G is not available");
        }
        new window.PartnersCoupang.G(BANNER_PARAMS);
        record.mounted = true;
        el.setAttribute("data-cp-mounted", "true");
      } catch (err) {
        /* 위젯을 표시하지 못해도 본문은 그대로 동작합니다. */
        record.mounted = false;
        record.reason = String((err && err.message) || err);
        hideBox(el, "mount-error");
      }
    }
  }

  window.BizCpBanner = {
    params: BANNER_PARAMS,
    get state() { return record.state; },
    get reason() { return record.reason; }
  };

  /* 스크립트를 불러오는 동안에도 빈 상자가 보이지 않도록 로딩 문구를 먼저 넣습니다. */
  for (var c = 0; c < containers.length; c++) ensureStatus(containers[c]);

  if (window.PartnersCoupang && typeof window.PartnersCoupang.G === "function") {
    mountAll();
    return;
  }

  var script = document.createElement("script");
  script.src = SCRIPT_URL;
  script.async = true;
  script.onload = function () { mountAll(); };
  script.onerror = function () { failAll("script-error"); };
  var scriptTimer = setTimeout(function () {
    if (!window.PartnersCoupang || typeof window.PartnersCoupang.G !== "function") failAll("script-timeout");
  }, SCRIPT_TIMEOUT_MS);
  script.addEventListener("load", function () { clearTimeout(scriptTimer); });
  script.addEventListener("error", function () { clearTimeout(scriptTimer); });
  document.head.appendChild(script);
})();
