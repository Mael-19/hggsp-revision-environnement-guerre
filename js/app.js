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
  var fcData = (window.FC_DATA = window.FC_DATA || []);
  var deck = document.getElementById("flashcards");
  if (deck) {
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
  }

  // ---------- Timer Pecha Kucha (20 x 20 s) ----------
  var timer = document.getElementById("pk-timer");
  var clockEl = document.getElementById("pk-clock");
  var labelEl = document.getElementById("pk-label");
  var btnStart = document.getElementById("pk-start");
  var btnStop = document.getElementById("pk-stop");
  var btnHide = document.getElementById("pk-hide");
  var total = 20 * 20; // secondes
  var elapsed = 0;
  var running = null;

  function fmt(s) {
    var m = Math.floor(s / 60);
    var r = s % 60;
    return (m < 10 ? "0" + m : m) + ":" + (r < 10 ? "0" + r : r);
  }
  function paint() {
    var left = total - elapsed;
    clockEl.textContent = fmt(left);
    var slide = Math.min(20, Math.floor(elapsed / 20) + 1);
    if (left <= 0) {
      clockEl.className = "clock warn";
      labelEl.textContent = "Temps écoulé — 20 diapositives passées !";
    } else {
      clockEl.className = "clock " + (left <= 60 ? "warn" : "go");
      labelEl.textContent = "Diapositive " + slide + " / 20 — " + (20 - (elapsed % 20)) + " s restantes sur celle-ci";
    }
    document.querySelectorAll(".pk .slide").forEach(function (sl) {
      sl.classList.toggle("current", Number(sl.getAttribute("data-slide")) === slide);
    });
  }
  function tick() {
    elapsed += 1;
    paint();
    if (elapsed >= total) stop();
  }
  function start() {
    if (running) return;
    timer.classList.add("on");
    running = setInterval(tick, 1000);
    btnStart.textContent = "Pause";
    btnStart.dataset.state = "pause";
  }
  function pause() {
    clearInterval(running); running = null;
    btnStart.textContent = "Reprendre";
    btnStart.dataset.state = "play";
  }
  function stop() {
    clearInterval(running); running = null;
    elapsed = 0; paint();
    btnStart.textContent = "Démarrer (20 × 20 s)";
    btnStart.dataset.state = "play";
  }
  if (btnStart) {
    btnStart.addEventListener("click", function () {
      if (running) pause(); else start();
    });
    btnStop.addEventListener("click", stop);
    btnHide.addEventListener("click", function () {
      timer.classList.remove("on");
    });
    paint();
  }
  document.querySelectorAll("[data-open-timer]").forEach(function (b) {
    b.addEventListener("click", function () {
      timer.classList.add("on");
      window.scrollTo({ top: document.body.scrollHeight, behavior: "smooth" });
    });
  });
})();
