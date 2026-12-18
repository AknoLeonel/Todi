/* Barbearia Todi · motion e marcação. JavaScript puro, sem dependências. */
(function () {
  "use strict";

  var root = document.documentElement;
  // ?motion=1 força o motion (demonstração em máquinas com "reduzir movimento" ligado)
  var forceMotion = /[?&]motion=1/.test(location.search);
  if (forceMotion) root.classList.add("force-motion");
  var reduceMotion = !forceMotion && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  var WHATSAPP = "351934251905";

  window.todiReady = true;
  root.classList.add("js");

  /* ---------- Entrada: saltar se o visitante tocar, carregar numa tecla ou já estiver a meio da página ---------- */
  function skipIntro() { root.classList.add("intro-skip"); }
  if (window.scrollY > 120 || reduceMotion) skipIntro();
  ["pointerdown", "keydown"].forEach(function (ev) {
    window.addEventListener(ev, function once() {
      if (performance.now() < 2600) skipIntro();
      window.removeEventListener(ev, once);
    }, { passive: true });
  });

  /* ---------- Hora de Lisboa (o horário da barbearia é local) ---------- */
  function lisbonNow() {
    var parts = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Europe/Lisbon", year: "numeric", month: "2-digit", day: "2-digit",
      hour: "2-digit", minute: "2-digit", hourCycle: "h23"
    }).formatToParts(new Date());
    var o = {};
    parts.forEach(function (p) { o[p.type] = p.value; });
    return { y: +o.year, m: +o.month, d: +o.day, minutes: (+o.hour) * 60 + (+o.minute) };
  }

  /* Horário real: segunda a sábado, 09:00–12:30 e 15:00–19:00 */
  var OPEN_RANGES = [[9 * 60, 12 * 60 + 30], [15 * 60, 19 * 60]];
  var SLOT_STEP = 30;
  function isOpenDay(date) { return date.getUTCDay() !== 0; } /* domingo encerrado */

  /* ---------- Um só ciclo de scroll (rAF): cabeçalho, progresso, parallax, faixa ---------- */
  var header = document.querySelector(".header");
  var progressBar = document.querySelector(".progress__bar");
  var parallaxEls = reduceMotion ? [] : Array.prototype.slice.call(document.querySelectorAll("[data-speed]"));
  var marquee = document.querySelector(".marquee");
  var rows = marquee ? Array.prototype.slice.call(marquee.querySelectorAll(".marquee__row")) : [];
  var rowState = rows.map(function (r) { return { el: r, x: 0, w: 0, dir: +r.getAttribute("data-dir") || 1 }; });
  var marqueeVisible = false;
  var lastY = window.scrollY, velocity = 0, vh = window.innerHeight, docH = 1;
  var parallaxData = [];

  function measure() {
    vh = window.innerHeight;
    docH = Math.max(1, document.documentElement.scrollHeight - vh);
    var sy = window.scrollY;
    parallaxData = parallaxEls.map(function (el) {
      var prev = el.style.transform;
      el.style.transform = "";
      var r = el.getBoundingClientRect();
      el.style.transform = prev;
      return { el: el, center: r.top + sy + r.height / 2, speed: parseFloat(el.getAttribute("data-speed")) || 0 };
    });
    rowState.forEach(function (s) { s.w = s.el.firstElementChild ? s.el.firstElementChild.offsetWidth : 0; });
  }

  function frame() {
    var y = window.scrollY;
    var dy = y - lastY;
    lastY = y;
    velocity += (dy - velocity) * 0.18;

    if (header) header.classList.toggle("is-scrolled", y > 24);
    if (progressBar) progressBar.style.transform = "scaleX(" + Math.min(1, y / docH).toFixed(4) + ")";

    for (var i = 0; i < parallaxData.length; i++) {
      var p = parallaxData[i];
      var offset = (p.center - (y + vh / 2));
      if (Math.abs(offset) < vh * 1.5) p.el.style.transform = "translate3d(0," + (offset * p.speed).toFixed(1) + "px,0)";
    }

    if (marqueeVisible && !reduceMotion) {
      var boost = Math.min(Math.abs(velocity) * 0.35, 18);
      rowState.forEach(function (s) {
        if (!s.w) return;
        s.x -= (0.6 + boost) * s.dir * (velocity < 0 ? -1 : 1);
        if (s.x <= -s.w) s.x += s.w;
        if (s.x > 0) s.x -= s.w;
        s.el.style.transform = "translate3d(" + s.x.toFixed(1) + "px,0,0)";
      });
    }

    if (marqueeVisible || Math.abs(velocity) > 0.1) {
      requestAnimationFrame(frame);
    } else {
      running = false;
    }
  }
  var running = false;
  function kick() { if (!running) { running = true; requestAnimationFrame(frame); } }

  rowState.forEach(function (s) { if (s.dir < 0) s.x = -1; });
  window.addEventListener("scroll", kick, { passive: true });
  window.addEventListener("resize", function () { measure(); kick(); }, { passive: true });
  window.addEventListener("load", function () { measure(); kick(); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { measure(); kick(); });
  measure();
  kick();

  if (marquee && "IntersectionObserver" in window) {
    new IntersectionObserver(function (entries) {
      marqueeVisible = entries[0].isIntersecting;
      if (marqueeVisible) { rowState.forEach(function (s) { if (s.dir < 0 && s.x === -1) s.x = -s.w / 2; }); kick(); }
    }).observe(marquee);
  }

  /* ---------- Contadores ---------- */
  function formatNumber(value, decimals) {
    return value.toLocaleString("pt-PT", { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
  }
  function runCounter(el) {
    var target = parseFloat(el.getAttribute("data-count"));
    var decimals = parseInt(el.getAttribute("data-decimals") || "0", 10);
    if (reduceMotion) { el.textContent = formatNumber(target, decimals); return; }
    var duration = 1500, start = null;
    function step(t) {
      if (start === null) start = t;
      var p = Math.min((t - start) / duration, 1);
      el.textContent = formatNumber(target * (1 - Math.pow(1 - p, 4)), decimals);
      if (p < 1) requestAnimationFrame(step);
    }
    el.textContent = formatNumber(0, decimals);
    requestAnimationFrame(step);
  }

  /* ---------- Revelar ao rolar ---------- */
  var revealEls = document.querySelectorAll(".reveal, .reveal-clip");
  document.querySelectorAll(".services, .gallery, .faq").forEach(function (group) {
    Array.prototype.forEach.call(group.children, function (child, i) {
      child.style.setProperty("--d", (i % 4) * 90 + "ms");
    });
  });

  if ("IntersectionObserver" in window && !reduceMotion) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-in");
        io.unobserve(entry.target);
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.12 });
    revealEls.forEach(function (el) { io.observe(el); });

    /* Rede de segurança: se o IntersectionObserver não disparar (separador em segundo plano,
       scroll muito rápido), o próprio scroll revela o que já entrou no ecrã. */
    var pendingReveal = Array.prototype.slice.call(revealEls);
    function revealSweep() {
      var vh = window.innerHeight || 800;
      pendingReveal = pendingReveal.filter(function (el) {
        if (el.classList.contains("is-in")) return false;
        if (el.getBoundingClientRect().top < vh * 0.96) { el.classList.add("is-in"); io.unobserve(el); return false; }
        return true;
      });
      if (!pendingReveal.length) window.removeEventListener("scroll", revealSweep);
    }
    window.addEventListener("scroll", revealSweep, { passive: true });
    setTimeout(revealSweep, 1200);

    var cio = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        if (entry.target.hasAttribute("data-count")) runCounter(entry.target);
        else entry.target.classList.add("is-filled");
        cio.unobserve(entry.target);
      });
    }, { threshold: 0.6 });
    document.querySelectorAll("[data-count], .stars--lg").forEach(function (el) { cio.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("is-in"); });
    document.querySelectorAll(".stars--lg").forEach(function (el) { el.classList.add("is-filled"); });
  }

  /* ---------- Botões magnéticos (só rato) ---------- */
  if (finePointer && !reduceMotion) {
    document.querySelectorAll(".magnetic").forEach(function (btn) {
      btn.addEventListener("pointermove", function (e) {
        var r = btn.getBoundingClientRect();
        var x = (e.clientX - r.left - r.width / 2) * 0.22;
        var y = (e.clientY - r.top - r.height / 2) * 0.3;
        btn.style.setProperty("--mx", Math.max(-10, Math.min(10, x)).toFixed(1) + "px");
        btn.style.setProperty("--my", Math.max(-8, Math.min(8, y)).toFixed(1) + "px");
      });
      btn.addEventListener("pointerleave", function () {
        btn.style.setProperty("--mx", "0px");
        btn.style.setProperty("--my", "0px");
      });
    });
  }

  /* ---------- Aberto agora? ---------- */
  var openNow = document.getElementById("open-now");
  if (openNow) {
    var n = lisbonNow();
    var today = new Date(Date.UTC(n.y, n.m - 1, n.d, 12));
    var open = isOpenDay(today) && OPEN_RANGES.some(function (r) { return n.minutes >= r[0] && n.minutes < r[1]; });
    openNow.textContent = open ? "Aberto agora" : "Fechado agora";
    if (open) openNow.classList.add("is-open");
    openNow.hidden = false;
  }
  var yearEl = document.getElementById("ano");
  if (yearEl) yearEl.textContent = String(lisbonNow().y);

  /* ---------- Botão fixo: some quando a marcação está à vista ---------- */
  var sticky = document.getElementById("sticky-cta");
  var bookingSection = document.getElementById("marcar");
  if (sticky && bookingSection && "IntersectionObserver" in window) {
    new IntersectionObserver(function (entries) {
      sticky.classList.toggle("is-hidden", entries[0].isIntersecting);
    }, { threshold: 0.15 }).observe(bookingSection);
  }

  /* ---------- Galeria: inclinação 3D + lightbox ---------- */
  var gallery = document.getElementById("gallery");
  var lb = document.getElementById("lightbox");
  if (gallery) {
    var items = Array.prototype.slice.call(gallery.querySelectorAll(".gallery__btn"));
    if (finePointer && !reduceMotion) {
      items.forEach(function (btn) {
        btn.addEventListener("pointermove", function (e) {
          var r = btn.getBoundingClientRect();
          var px = (e.clientX - r.left) / r.width - 0.5;
          var py = (e.clientY - r.top) / r.height - 0.5;
          btn.classList.add("is-tilting");
          btn.style.setProperty("--ry", (px * 9).toFixed(2) + "deg");
          btn.style.setProperty("--rx", (-py * 9).toFixed(2) + "deg");
        });
        btn.addEventListener("pointerleave", function () {
          btn.classList.remove("is-tilting");
          btn.style.setProperty("--ry", "0deg");
          btn.style.setProperty("--rx", "0deg");
        });
      });
    }

    if (lb && typeof lb.showModal === "function") {
      var lbImg = document.getElementById("lb-img");
      var lbCap = document.getElementById("lb-cap");
      var current = 0, lastFocus = null;

      var show = function (i) {
        current = (i + items.length) % items.length;
        var img = items[current].querySelector("img");
        lbImg.classList.remove("is-in");
        lbImg.src = img.currentSrc || img.src;
        lbImg.alt = img.alt;
        lbImg.width = img.naturalWidth || img.width;
        lbImg.height = img.naturalHeight || img.height;
        lbCap.textContent = img.alt + " · " + (current + 1) + "/" + items.length;
        void lbImg.offsetWidth;
        if (!reduceMotion) lbImg.classList.add("is-in");
      };

      items.forEach(function (btn, i) {
        btn.addEventListener("click", function () {
          lastFocus = btn;
          show(i);
          lb.showModal();
        });
      });
      lb.addEventListener("click", function (e) {
        var action = e.target.closest("[data-lb]");
        if (action) {
          var a = action.getAttribute("data-lb");
          if (a === "close") lb.close();
          if (a === "prev") show(current - 1);
          if (a === "next") show(current + 1);
        } else if (e.target === lb) {
          lb.close();
        }
      });
      lb.addEventListener("keydown", function (e) {
        if (e.key === "ArrowLeft") { e.preventDefault(); show(current - 1); }
        if (e.key === "ArrowRight") { e.preventDefault(); show(current + 1); }
      });
      lb.addEventListener("close", function () { if (lastFocus) lastFocus.focus(); });

      var startX = null;
      lb.addEventListener("pointerdown", function (e) { startX = e.clientX; }, { passive: true });
      lb.addEventListener("pointerup", function (e) {
        if (startX === null) return;
        var dx = e.clientX - startX;
        startX = null;
        if (Math.abs(dx) > 50) show(current + (dx < 0 ? 1 : -1));
      }, { passive: true });
    }
  }

  /* ---------- Marcação ---------- */
  var form = document.getElementById("booking");
  if (!form) return;

  var daysEl = document.getElementById("days");
  var hoursEl = document.getElementById("hours");
  var nameEl = document.getElementById("nome");
  var summaryEl = document.getElementById("summary");
  var confirmBtn = document.getElementById("confirm");
  var ticket = document.getElementById("ticket");
  var state = { service: null, day: null, hour: null };
  var wasReady = false;

  var fmtWeekdayShort = new Intl.DateTimeFormat("pt-PT", { weekday: "short", timeZone: "UTC" });
  var fmtWeekdayLong = new Intl.DateTimeFormat("pt-PT", { weekday: "long", timeZone: "UTC" });
  var fmtMonth = new Intl.DateTimeFormat("pt-PT", { month: "short", timeZone: "UTC" });

  function pad(v) { return (v < 10 ? "0" : "") + v; }
  function toHHMM(min) { return pad(Math.floor(min / 60)) + ":" + pad(min % 60); }
  function clean(s) { return s.replace(/\./g, ""); }

  function select(group, btn) {
    group.querySelectorAll("[aria-checked]").forEach(function (b) { b.setAttribute("aria-checked", "false"); });
    if (btn) {
      btn.setAttribute("aria-checked", "true");
      if (!reduceMotion) {
        btn.classList.remove("is-pop");
        void btn.offsetWidth;
        btn.classList.add("is-pop");
      }
    }
  }

  function slotsFor(isToday, nowMinutes) {
    var list = [];
    OPEN_RANGES.forEach(function (r, idx) {
      for (var m = r[0]; m <= r[1] - SLOT_STEP; m += SLOT_STEP) {
        list.push({ min: m, period: idx, past: isToday && m < nowMinutes + 30 });
      }
    });
    return list;
  }

  function buildDays() {
    var n = lisbonNow();
    var base = new Date(Date.UTC(n.y, n.m - 1, n.d, 12));
    var html = "", count = 0;
    for (var i = 0; count < 14 && i < 24; i++) {
      var d = new Date(base.getTime() + i * 864e5);
      if (!isOpenDay(d)) continue;
      var isToday = i === 0;
      if (isToday && slotsFor(true, n.minutes).every(function (s) { return s.past; })) continue;
      var wd = i === 0 ? "Hoje" : i === 1 ? "Amanhã" : clean(fmtWeekdayShort.format(d));
      var iso = d.toISOString().slice(0, 10);
      html += '<button type="button" class="day" role="radio" aria-checked="false" data-date="' + iso + '" data-today="' + (isToday ? 1 : 0) + '">' +
        '<span class="day__wd">' + wd + '</span>' +
        '<span class="day__n">' + d.getUTCDate() + '</span>' +
        '<span class="day__m">' + clean(fmtMonth.format(d)) + '</span></button>';
      count++;
    }
    daysEl.innerHTML = html;
  }

  function buildHours() {
    if (!state.day) {
      hoursEl.innerHTML = '<p class="hours__empty">Escolha primeiro o dia.</p>';
      return;
    }
    var n = lisbonNow();
    var slots = slotsFor(state.day.today, n.minutes);
    var labels = ["Manhã", "Tarde"];
    var html = "", lastPeriod = -1, k = 0;
    slots.forEach(function (s) {
      if (s.period !== lastPeriod) {
        html += '<p class="hours__group" style="--i:' + (k++) + '">' + labels[s.period] + "</p>";
        lastPeriod = s.period;
      }
      var t = toHHMM(s.min);
      html += '<button type="button" class="hour" style="--i:' + (k++) + '" role="radio" aria-checked="' + (state.hour === t ? "true" : "false") + '" data-hour="' + t + '"' + (s.past ? " disabled" : "") + ">" + t + "</button>";
    });
    hoursEl.classList.remove("is-cascade");
    hoursEl.innerHTML = html;
    if (!reduceMotion) { void hoursEl.offsetWidth; hoursEl.classList.add("is-cascade"); }
  }

  function dayLabel() {
    var d = state.day.date;
    return fmtWeekdayLong.format(d) + ", " + pad(d.getUTCDate()) + "/" + pad(d.getUTCMonth() + 1);
  }

  function snip() {
    if (!ticket || reduceMotion) return;
    var cut = ticket.querySelector(".ticket__cut");
    if (cut) ticket.style.setProperty("--cut-w", cut.offsetWidth + "px");
    ticket.classList.remove("is-snip");
    void ticket.offsetWidth;
    ticket.classList.add("is-snip");
  }

  function updateSummary() {
    var ready = !!(state.service && state.day && state.hour);
    if (ready) {
      summaryEl.innerHTML = "<strong>" + state.service + "</strong><br>" + dayLabel() + " às <strong>" + state.hour + "</strong>";
    } else {
      var missing = [];
      if (!state.service) missing.push("o serviço");
      if (!state.day) missing.push("o dia");
      if (!state.hour) missing.push("a hora");
      summaryEl.textContent = "Falta escolher " + missing.join(", ").replace(/, ([^,]*)$/, " e $1") + ".";
    }
    confirmBtn.disabled = !ready;
    if (ticket) ticket.classList.toggle("is-ready", ready);
    if (ready && !wasReady) snip();
    wasReady = ready;
  }

  form.querySelector(".chips").addEventListener("click", function (e) {
    var btn = e.target.closest(".chip");
    if (!btn) return;
    select(this, btn);
    state.service = btn.getAttribute("data-service");
    updateSummary();
  });

  daysEl.addEventListener("click", function (e) {
    var btn = e.target.closest(".day");
    if (!btn) return;
    select(daysEl, btn);
    state.day = { date: new Date(btn.getAttribute("data-date") + "T12:00:00Z"), today: btn.getAttribute("data-today") === "1" };
    state.hour = null;
    buildHours();
    updateSummary();
  });

  hoursEl.addEventListener("click", function (e) {
    var btn = e.target.closest(".hour");
    if (!btn || btn.disabled) return;
    select(hoursEl, btn);
    state.hour = btn.getAttribute("data-hour");
    updateSummary();
  });

  /* "Marcar" nos cartões de serviço já escolhe o serviço */
  document.querySelectorAll("[data-pick]").forEach(function (link) {
    link.addEventListener("click", function () {
      var chip = form.querySelector('.chip[data-service="' + link.getAttribute("data-pick") + '"]');
      if (chip) chip.click();
    });
  });

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (!(state.service && state.day && state.hour)) return;
    var name = nameEl.value.trim();
    if (!name) {
      nameEl.focus();
      nameEl.setAttribute("aria-invalid", "true");
      nameEl.placeholder = "Escreva o seu nome para confirmar";
      return;
    }
    nameEl.removeAttribute("aria-invalid");
    var msg = "Olá! Queria marcar " + state.service + " para " + dayLabel() + " às " + state.hour + ". Nome: " + name;
    var url = "https://wa.me/" + WHATSAPP + "?text=" + encodeURIComponent(msg);
    var win = window.open(url, "_blank");
    if (win) win.opener = null;
    else window.location.href = url;
  });

  buildDays();
  updateSummary();
})();
