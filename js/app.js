/* GameDev Junior (Unity) install landing — логіка. Дані — у js/data.js */
(function () {
  "use strict";
  var D = window.LANDING;
  var body = document.body;

  /* ---------- Заглушка: телефони й планшети ----------
     Unity для уроку потрібен на комп'ютері (Windows / Mac).
     Перевірка вручну — #phone в адресі. */
  function isPhone() {
    if (location.hash === "#phone") return true;
    var ua = navigator.userAgent || "";
    if (/iPhone|iPod|iPad|Android|Mobile/i.test(ua)) return true;
    // iPadOS видає себе за Mac — відрізняємо за сенсорним екраном
    if (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1) return true;
    var touch = "ontouchstart" in window || navigator.maxTouchPoints > 0;
    var minSide = Math.min(screen.width, screen.height);
    return touch && minSide < 600;
  }

  function renderStub() {
    var stub = document.querySelector(".phone-stub");
    if (!stub) return;
    var link = location.href.split("#")[0];
    stub.innerHTML =
      '<div class="phone-stub__card">' +
        (D.stubArt ? '<img class="phone-stub__art" src="' + D.stubArt + '" alt="">' : '') +
        '<div class="phone-stub__icon" aria-hidden="true">' +
          '<svg viewBox="0 0 24 24" fill="none"><rect x="6" y="2.5" width="12" height="19" rx="2.5" stroke="currentColor" stroke-width="2"/><path d="M11 18h2" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="M3.5 3.5l17 17" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>' +
        '</div>' +
        '<h1 class="phone-stub__title">' + D.stub.title + '</h1>' +
        '<p class="phone-stub__sub">' + D.stub.sub + '</p>' +
        '<p class="phone-stub__text">' + D.stub.text + '</p>' +
        '<button type="button" class="btn btn--primary btn--block phone-stub__btn" data-copy-link>' +
          '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="8" y="8" width="12" height="12" rx="2.5" stroke="currentColor" stroke-width="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" stroke="currentColor" stroke-width="2"/></svg>' +
          '<span>Скопіювати посилання</span>' +
        '</button>' +
        '<p class="phone-stub__hint">' + D.stub.hint + '</p>' +
        '<a href="#" class="phone-stub__skip" data-skip-stub>Все одно переглянути інструкцію</a>' +
      '</div>';
    stub.hidden = false;
    body.classList.add("has-stub");

    stub.querySelector("[data-copy-link]").addEventListener("click", function (e) {
      var label = e.currentTarget.querySelector("span");
      copyText(link).then(function () {
        label.textContent = "Посилання скопійовано ✓";
        setTimeout(function () { label.textContent = "Скопіювати посилання"; }, 2500);
      }, function () {
        label.textContent = "Не вдалося — скопіюйте з адресного рядка";
      });
    });
    stub.querySelector("[data-skip-stub]").addEventListener("click", function (e) {
      e.preventDefault();
      stub.hidden = true;
      body.classList.remove("has-stub");
      if (location.hash === "#phone") history.replaceState(null, "", location.pathname + location.search);
    });
  }

  function copyText(t) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(t);
    return new Promise(function (res) {
      var ta = document.createElement("textarea");
      ta.value = t; ta.style.position = "fixed"; ta.style.opacity = "0";
      document.body.appendChild(ta); ta.select();
      try { document.execCommand("copy"); } catch (e) {}
      ta.remove(); res();
    });
  }

  if (isPhone()) renderStub();

  /* ---------- Головна ---------- */
  if (body.classList.contains("page-home")) {
    // Після оновлення сторінка завжди відкривається з першого екрана.
    // Виняток — перехід «Інший пристрій» (index.html#devices): скролимо
    // до вибору пристрою і прибираємо #devices з адреси, щоб оновлення
    // знову відкривало верх сторінки.
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    if (location.hash === "#devices") {
      history.replaceState(null, "", location.pathname + location.search);
      window.addEventListener("load", function () {
        document.getElementById("devices").scrollIntoView();
      });
    } else {
      window.scrollTo(0, 0);
      window.addEventListener("load", function () { window.scrollTo(0, 0); });
    }

    // Підсвітити ймовірний пристрій
    var ua = navigator.userAgent;
    var guess =
      /Windows/i.test(ua) ? "windows" :
      /Macintosh/i.test(ua) ? "mac" : null;
    if (guess) {
      var card = document.querySelector('.device-card[data-device="' + guess + '"]');
      if (card) card.classList.add("is-detected");
    }

    // Кнопка «Оберіть пристрій» (як на ленді Minecraft): з'являється через 5 с
    // на першому екрані; ховається під час прокрутки й знову з'являється,
    // коли повернулися нагору. Після кліку на неї чи вибору пристрою — більше не показується.
    var hint = document.querySelector(".choose-hint");
    var devices = document.getElementById("devices");
    var hintUsed = false, hintTimer;
    function hintCheck() {
      clearTimeout(hintTimer);
      if (hintUsed || window.scrollY >= 40) { hint.classList.remove("is-visible"); return; }
      hintTimer = setTimeout(function () {
        if (!hintUsed && window.scrollY < 40) hint.classList.add("is-visible");
      }, 5000);
    }
    hintCheck();
    window.addEventListener("scroll", function () {
      if (window.scrollY >= 40) { hint.classList.remove("is-visible"); clearTimeout(hintTimer); }
      else if (!hint.classList.contains("is-visible")) hintCheck();
    }, { passive: true });
    hint.addEventListener("click", function () {
      hintUsed = true; clearTimeout(hintTimer); hint.classList.remove("is-visible");
      devices.scrollIntoView({ behavior: "smooth" });
    });
    devices.addEventListener("click", function (e) {
      if (e.target.closest(".device-card")) { hintUsed = true; hint.classList.remove("is-visible"); }
    });
  }

  /* ---------- Сторінка інструкції ---------- */
  if (body.classList.contains("page-install")) {
    var key = body.dataset.device;
    var dev = D.devices[key];
    var storeKey = D.storePrefix + key;

    document.querySelector("[data-os-chip]").innerHTML = osIcon(key) + dev.name;
    document.querySelector("[data-os-title]").textContent = dev.title;

    // Кроки
    var stepsEl = document.querySelector("[data-steps]");
    stepsEl.innerHTML = dev.steps.map(function (s, i) {
      return (
        '<article class="step" data-step="' + i + '">' +
          '<div class="step__head">' +
            '<span class="step__num">' + (i + 1) + '</span>' +
            '<h2 class="step__title">' + s.title + '</h2>' +
            '<label class="step__check"><input type="checkbox" data-check="' + i + '"><span class="step__box" aria-hidden="true"></span><span class="step__check-label">Готово</span></label>' +
          '</div>' +
          '<p class="step__text">' + s.text + '</p>' +
          actionHtml(s, dev) +
          videoHtml(s) +
          (s.img ? '<figure class="step__img"><img src="' + s.img + '" alt="' + s.title + '" loading="lazy"></figure>' : '') +
        '</article>'
      );
    }).join("") +
    '<div class="done-banner" data-done hidden>' +
      '<span class="done-banner__emoji" aria-hidden="true">🎉</span>' +
      '<div><b>Супер, все готово!</b><br>' + D.course + ' встановлено — до зустрічі на пробному уроці.</div>' +
    '</div>';

    // Бічні блоки
    document.querySelector("[data-notes]").innerHTML = (dev.notes || D.notes).map(function (n) {
      return "<li>" + n.replace("{meet}", D.meetUrl) + "</li>";
    }).join("");
    document.querySelector("[data-help]").innerHTML = D.help.map(function (n) { return "<li>" + n + "</li>"; }).join("");
    document.querySelector("[data-req]").innerHTML = dev.requirements.map(function (r) {
      return "<div><dt>" + r[0] + "</dt><dd>" + r[1] + "</dd></div>";
    }).join("");

    // Стан
    var state = load();
    function load() {
      try { return JSON.parse(localStorage.getItem(storeKey)) || []; } catch (e) { return []; }
    }
    function save() {
      try { localStorage.setItem(storeKey, JSON.stringify(state)); } catch (e) {}
    }
    function setDone(i, v) {
      state[i] = !!v; save(); paint();
    }
    function paint() {
      dev.steps.forEach(function (_, i) {
        var done = !!state[i];
        document.querySelector('[data-step="' + i + '"]').classList.toggle("is-done", done);
        document.querySelector('[data-check="' + i + '"]').checked = done;
      });
      // Підсвітити перший невиконаний крок
      var cur = -1;
      dev.steps.forEach(function (_, i) { if (cur < 0 && !state[i]) cur = i; });
      dev.steps.forEach(function (_, i) {
        document.querySelector('[data-step="' + i + '"]').classList.toggle("is-current", i === cur);
      });
      var all = dev.steps.every(function (_, i) { return state[i]; });
      document.querySelector("[data-done]").hidden = !all;
    }

    stepsEl.addEventListener("change", function (e) {
      var c = e.target.closest("[data-check]");
      if (c) setDone(+c.dataset.check, c.checked);
    });
    stepsEl.addEventListener("click", function (e) {
      var a = e.target.closest("[data-auto]");
      if (!a) return;
      var i = +a.closest("[data-step]").dataset.step;
      if (a.dataset.auto === "confirm") {
        setDone(i, true);
        dev.steps.forEach(function (_, k) { state[k] = true; });
        save(); paint();
        document.querySelector("[data-done]").scrollIntoView({ behavior: "smooth", block: "center" });
      } else {
        setTimeout(function () { setDone(i, true); }, 400);
      }
    });

    paint();

    // Відео: YouTube вантажиться лише після кліку (сторінка легша)
    stepsEl.addEventListener("click", function (e) {
      var v = e.target.closest("[data-video]");
      if (!v) return;
      v.innerHTML = '<iframe src="https://www.youtube-nocookie.com/embed/' + v.dataset.video + '?autoplay=1&rel=0" title="Відео" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>';
      v.classList.add("is-playing");
    });

    // Фото кроків з'являються, коли користувач доходить до них
    var imgs = document.querySelectorAll(".step__img");
    if ("IntersectionObserver" in window) {
      var revealObs = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (!en.isIntersecting) return;
          var el = en.target;
          revealObs.unobserve(el);
          setTimeout(function () { el.classList.add("is-shown"); }, 400);
        });
      }, { threshold: 0.45, rootMargin: "0px 0px -8% 0px" });
      imgs.forEach(function (el) { el.classList.add("reveal"); revealObs.observe(el); });
    }
  }

  function actionHtml(s, dev) {
    if (s.action === "download") {
      var dl = dev.download;
      return '<div class="step__actions">' + dl.links.map(function (l, i) {
        return '<a class="btn ' + (l.ghost ? "btn--ghost" : "btn--primary btn--lg") + '" data-auto="download" href="' + l.url + '" target="_blank" rel="noopener">' +
          (l.icon === "windows" ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#1e88ff" d="M3 5.5 10.5 4.4v7.1H3zM11.5 4.3 21 3v8.5h-9.5zM3 12.5h7.5v7.1L3 18.5zM11.5 12.5H21V21l-9.5-1.3z"/></svg>' :
           l.ghost ? "" : '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 4v11M7 10l5 5 5-5M5 20h14" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></svg>') +
          l.label + '</a>';
      }).join("") + '</div>' +
      (dl.safe ? '<p class="step__safe"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2 4 5v6c0 5 3.4 9.4 8 11 4.6-1.6 8-6 8-11V5l-8-3Z" fill="#1fb36b"/><path d="m8.5 12 2.4 2.4 4.6-4.8" stroke="#fff" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>' + dl.safe + '</p>' : "") +
      (dl.meta ? '<p class="step__meta">' + dl.meta + '</p>' : "");
    }
    if (s.action === "link" && s.link) {
      return '<div class="step__actions"><a class="btn btn--ghost" data-auto="link" href="' + s.link.url + '" target="_blank" rel="noopener">' + s.link.label + ' ↗</a></div>';
    }
    if (s.action === "materials" && D.materials) {
      return '<div class="step__actions"><a class="btn btn--primary btn--lg" data-auto="materials" href="' + D.materials.url + '" target="_blank" rel="noopener">' +
        '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M3 7.5A2.5 2.5 0 0 1 5.5 5H10l2 2.5h6.5A2.5 2.5 0 0 1 21 10v7.5a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 17.5z" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M12 10.5v6M9.5 14l2.5 2.5 2.5-2.5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
        D.materials.label + '</a></div>' +
        '<p class="step__meta">Файл на Google Диску: натисніть значок завантаження ⤓ угорі праворуч.</p>';
    }
    if (s.action === "meet" && dev.meet) {
      return '<a class="btn btn--ghost" data-auto="meet" href="' + dev.meet.url + '" target="_blank" rel="noopener">' + dev.meet.label + ' ↗</a>';
    }
    if (s.action === "confirm") {
      return '<button type="button" class="btn btn--yellow btn--lg" data-auto="confirm">Так, все працює!</button>';
    }
    return "";
  }

  function videoHtml(s) {
    var v = s.video && D.videos && D.videos[s.video];
    if (!v) return "";
    return '<div class="step__video">' +
      '<p class="step__video-title">' + v.title + '</p>' +
      '<button type="button" class="video" data-video="' + v.id + '" aria-label="Відтворити: ' + v.title + '">' +
        '<img src="https://i.ytimg.com/vi/' + v.id + '/hqdefault.jpg" alt="" loading="lazy">' +
        '<span class="video__play" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M8 5.8v12.4c0 .8.9 1.3 1.6.8l9.4-6.2c.6-.4.6-1.2 0-1.6L9.6 5c-.7-.5-1.6 0-1.6.8Z" fill="currentColor"/></svg></span>' +
      '</button>' +
      '<a class="step__video-link" href="https://www.youtube.com/watch?v=' + v.id + '" target="_blank" rel="noopener">Відкрити на YouTube ↗</a>' +
    '</div>';
  }

  function osIcon(k) {
    var icons = {
      windows: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M3 5.5 10.5 4.4v7.1H3zM11.5 4.3 21 3v8.5h-9.5zM3 12.5h7.5v7.1L3 18.5zM11.5 12.5H21V21l-9.5-1.3z"/></svg>',
      mac: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="4" y="4" width="16" height="11" rx="1.5" stroke="currentColor" stroke-width="2"/><path d="M2 19h20" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
      android: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2.5" stroke="currentColor" stroke-width="2"/><circle cx="18" cy="12" r="1" fill="currentColor"/></svg>',
      ipad: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="5" y="2.5" width="14" height="19" rx="2.5" stroke="currentColor" stroke-width="2"/><path d="M11 18.5h2" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>'
    };
    return icons[k] || "";
  }
})();
