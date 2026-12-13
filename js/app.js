(function () {
  "use strict";

  // ---------- Nav: marquer la page active ----------
  var here = location.pathname.split("/").pop() || "index.html";
  document.querySelectorAll("nav.main a").forEach(function (a) {
    var target = a.getAttribute("href");
    if (target === here) a.classList.add("active");
  });

  // ---------- Sommaires flottants simples ----------
  document.querySelectorAll("[data-toc]").forEach(function (box) {
    var items = [];
    document.querySelectorAll("main h2[id], main h3[id]").forEach(function (h) {
      items.push({ id: h.id, text: h.textContent, tag: h.tagName });
    });
    if (items.length < 3) return;
    var html = '<div class="card accent"><b>Sommaire</b><ul class="toc">';
    items.forEach(function (it) {
      html += '<li style="' + (it.tag === "H2" ? "font-weight:700;" : "padding-left:.8rem;") +
        '"><a href="#' + it.id + '">' + it.text + "</a></li>";
    });
    html += "</ul></div>";
    box.innerHTML = html;
  });

  // ---------- Flashcards ----------
  var deck = document.getElementById("flashcards");
  if (deck) {
    var initFlashcards = function () {
    var fcData = window.FC_DATA || [];
    if (!fcData.length) {
      deck.innerHTML = "<p>Aucune carte à afficher.</p>";
      return;
    }
    var idx = 0;
    var fcMeta = document.getElementById("fc-meta");
    function render() {
      var card = fcData[idx];
      deck.innerHTML =
        '<div class="fc" id="fc" tabindex="0">' +
        '<div class="q">' + card.q + "</div>" +
        '<div class="a">' + card.a + "</div>" +
        '<div class="hint">Cliquez (ou barre d\u2019espace) pour retourner la carte</div>' +
        "</div>";
      if (fcMeta) fcMeta.textContent = "Carte " + (idx + 1) + " / " + fcData.length;
      var el = document.getElementById("fc");
      el.addEventListener("click", function () { el.classList.toggle("show"); });
      el.addEventListener("keydown", function (e) {
        if (e.code === "Space") { e.preventDefault(); el.classList.toggle("show"); }
        if (e.code === "ArrowRight") next();
        if (e.code === "ArrowLeft") prev();
      });
    }
    function next() { idx = (idx + 1) % fcData.length; render(); }
    function prev() { idx = (idx - 1 + fcData.length) % fcData.length; render(); }
    var bN = document.getElementById("fc-next");
    var bP = document.getElementById("fc-prev");
    var bS = document.getElementById("fc-shuffle");
    if (bN) bN.addEventListener("click", next);
    if (bP) bP.addEventListener("click", prev);
    if (bS) bS.addEventListener("click", function () {
      for (var i = fcData.length - 1; i > 0; i--) {
        var j = Math.floor(Math.random() * (i + 1));
        var t = fcData[i]; fcData[i] = fcData[j]; fcData[j] = t;
      }
      idx = 0; render();
    });
    render();
    };
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", initFlashcards);
    } else {
      initFlashcards();
    }
  }

  // ---------- Minuteur : analyse (12 min) ou présentation (20 x 20 s) ----------
  var timer = document.getElementById("pk-timer");
  var clockEl = document.getElementById("pk-clock");
  var labelEl = document.getElementById("pk-label");
  var btnStart = document.getElementById("pk-start");
  var btnPrep = document.getElementById("pk-prep");
  var btnStop = document.getElementById("pk-stop");
  var btnHide = document.getElementById("pk-hide");
  var PK_TOTAL = 20 * 20;
  var PREP_TOTAL = 12 * 60;
  var mode = "pk";
  var elapsed = 0;
  var running = null;

  function total() { return mode === "prep" ? PREP_TOTAL : PK_TOTAL; }
  function fmt(s) {
    var m = Math.floor(s / 60);
    var r = s % 60;
    return (m < 10 ? "0" + m : m) + ":" + (r < 10 ? "0" + r : r);
  }
  function paint() {
    var left = total() - elapsed;
    clockEl.textContent = fmt(Math.max(left, 0));
    if (left <= 0) {
      clockEl.className = "clock warn";
      labelEl.textContent = mode === "prep"
        ? "Temps écoulé — place au tirage au sort !"
        : "Temps écoulé — 20 étapes passées !";
    } else if (mode === "prep") {
      clockEl.className = "clock " + (left <= 60 ? "warn" : "go");
      labelEl.textContent = "Analyse de toutes les images — " + fmt(left);
    } else {
      var step = Math.min(20, Math.floor(elapsed / 20) + 1);
      clockEl.className = "clock " + (left <= 60 ? "warn" : "go");
      labelEl.textContent = "Étape " + step + " / 20 — " + (20 - (elapsed % 20)) + " s restantes sur celle-ci";
    }
    var showSlide = mode === "pk";
    document.querySelectorAll(".pk .slide").forEach(function (sl) {
      var cur = showSlide && Number(sl.getAttribute("data-slide")) === Math.min(20, Math.floor(elapsed / 20) + 1);
      sl.classList.toggle("current", cur);
    });
  }
  function tick() {
    elapsed += 1;
    paint();
    if (elapsed >= total()) stop();
  }
  function start() {
    if (running) return;
    timer.classList.add("on");
    running = setInterval(tick, 1000);
    btnStart.textContent = mode === "prep" ? "Pause (analyse)" : "Pause";
    btnStart.dataset.state = "pause";
  }
  function pause() {
    clearInterval(running); running = null;
    btnStart.textContent = mode === "prep" ? "Reprendre l'analyse" : "Reprendre";
    btnStart.dataset.state = "play";
  }
  function stop() {
    clearInterval(running); running = null;
    elapsed = 0; paint();
    btnStart.textContent = mode === "prep" ? "L'analyse est prête" : "Présentation (20 × 20 s)";
    btnStart.dataset.state = "play";
  }
  function setMode(m, autostart) {
    mode = m;
    if (running) { clearInterval(running); running = null; }
    elapsed = 0;
    btnStart.dataset.state = "play";
    if (btnPrep) btnPrep.classList.toggle("active", m === "prep");
    paint();
    if (autostart) start();
    else btnStart.textContent = m === "prep" ? "Lancer l'analyse" : "Présentation (20 × 20 s)";
  }
  if (btnStart) {
    btnStart.addEventListener("click", function () {
      if (running) pause(); else start();
    });
    if (btnPrep) btnPrep.addEventListener("click", function () { setMode("prep", true); });
    btnStop.addEventListener("click", function () { setMode(mode, false); });
    btnHide.addEventListener("click", function () {
      timer.classList.remove("on");
    });
    paint();
    labelEl.textContent = "Choisissez : Analyse (12 min) ou Présentation (20 × 20 s)";
  }
  document.querySelectorAll("[data-open-timer]").forEach(function (b) {
    b.addEventListener("click", function () {
      timer.classList.add("on");
      window.scrollTo({ top: document.body.scrollHeight, behavior: "smooth" });
    });
  });

  // ---------- Tirage au sort d'une image (page analyses) ----------
  var drawBtn = document.getElementById("pk-draw");
  if (drawBtn) {
    var cards = Array.prototype.slice.call(document.querySelectorAll(".pk"));
    var remaining = [];
    var drawnCard = null;
    var drawInfo = document.getElementById("pk-draw-info");
    var drawResult = document.getElementById("pk-draw-result");
    function refill() {
      remaining = cards.slice();
      for (var i = remaining.length - 1; i > 0; i--) {
        var j = Math.floor(Math.random() * (i + 1));
        var t = remaining[i]; remaining[i] = remaining[j]; remaining[j] = t;
      }
    }
    function updateInfo() {
      if (drawInfo) drawInfo.textContent = remaining.length + " image(s) encore dans le tirage sur " + cards.length;
    }
    refill();
    updateInfo();
    drawBtn.addEventListener("click", function () {
      if (!remaining.length) refill();
      var card = remaining.pop();
      if (drawnCard) drawnCard.classList.remove("drawn");
      drawnCard = card;
      card.classList.add("drawn");
      var title = card.querySelector(".pk-title");
      if (drawResult) drawResult.textContent = "🎯 Image tirée : " + (title ? title.textContent : "image");
      updateInfo();
      card.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }
})();
