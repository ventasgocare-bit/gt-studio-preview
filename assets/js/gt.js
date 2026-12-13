/* GT — Prototipo home v0.1
   JS solo enriquece: todo el contenido está escrito en el HTML.
   Cada init aislado con try/catch para que un fallo no rompa el resto. */
(function () {
  "use strict";
  var root = document.documentElement;
  root.classList.add("js");

  function safe(fn, name) {
    try { fn(); } catch (e) { console.warn("[GT] " + name + " falló:", e); }
  }
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* Entrada del hero */
  function initLoad() {
    var go = function () { document.body.classList.add("is-loaded"); };
    requestAnimationFrame(go); setTimeout(go, 300);
  }

  /* Aparición al hacer scroll + red de seguridad de 6 s */
  function initReveal() {
    var els = document.querySelectorAll(".reveal");
    if (!("IntersectionObserver" in window)) {
      els.forEach(function (el) { el.classList.add("is-in"); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("is-in"); io.unobserve(en.target); }
      });
    }, { threshold: 0.05, rootMargin: "0px 0px -6% 0px" });
    els.forEach(function (el) { io.observe(el); });
    setTimeout(function () { els.forEach(function (el) { el.classList.add("is-in"); }); }, 6000);
  }

  /* Header: se oculta al bajar, reaparece al subir */
  function initHeader() {
    var h = document.querySelector("[data-header]");
    if (!h) return;
    var last = window.scrollY;
    window.addEventListener("scroll", function () {
      var y = window.scrollY;
      if (y > 300 && y > last + 4) h.classList.add("is-hidden");
      else if (y < last - 4 || y < 300) h.classList.remove("is-hidden");
      last = y;
    }, { passive: true });
  }

  /* Menú móvil */
  function initMenu() {
    var menu = document.querySelector("[data-menu]");
    var openBtn = document.querySelector("[data-menu-open]");
    var closeBtn = document.querySelector("[data-menu-close]");
    if (!menu || !openBtn) return;
    function set(open) {
      menu.classList.toggle("is-open", open);
      menu.setAttribute("aria-hidden", open ? "false" : "true");
      openBtn.setAttribute("aria-expanded", open ? "true" : "false");
      document.body.style.overflow = open ? "hidden" : "";
    }
    openBtn.addEventListener("click", function () { set(true); });
    closeBtn.addEventListener("click", function () { set(false); });
    menu.querySelectorAll("a").forEach(function (a) { a.addEventListener("click", function () { set(false); }); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") set(false); });
  }

  /* Pilares del hero: barra que sigue al cursor */
  function initPillars() {
    var bar = document.querySelector("[data-pillar-bar]");
    var pills = document.querySelectorAll(".pillar");
    if (!bar) return;
    pills.forEach(function (p, i) {
      p.addEventListener("mouseenter", function () { bar.style.transform = "translateX(" + (i * 100) + "%)"; });
    });
  }

  /* Parallax sutil (hero y editorial) */
  function initParallax() {
    if (reduce) return;
    var hero = document.querySelector("[data-parallax]");
    var imgs = document.querySelectorAll("[data-parallax-img]");
    var ticking = false;
    function update() {
      var y = window.scrollY;
      if (hero && y < window.innerHeight * 1.2) {
        hero.style.transform = "translate3d(0," + (y * 0.18) + "px,0) scale(" + (1 + y * 0.00008) + ")";
      }
      imgs.forEach(function (img) {
        var r = img.parentElement.getBoundingClientRect();
        if (r.bottom < 0 || r.top > window.innerHeight) return;
        var p = (r.top + r.height / 2 - window.innerHeight / 2) / window.innerHeight;
        img.style.transform = "translate3d(0," + (-7 + p * -10) + "%,0)";
      });
      ticking = false;
    }
    window.addEventListener("scroll", function () {
      if (!ticking) { requestAnimationFrame(update); ticking = true; }
    }, { passive: true });
    update();
  }

  /* Slider de productos: botones + barra de progreso */
  function initSlider() {
    var s = document.querySelector("[data-slider]");
    var prog = document.querySelector("[data-slider-progress]");
    if (!s) return;
    function upd() {
      var max = s.scrollWidth - s.clientWidth;
      var vis = s.clientWidth / s.scrollWidth;
      if (!prog) return;
      prog.style.width = Math.max(vis * 100, 12) + "%";
      prog.style.left = (max > 0 ? (s.scrollLeft / max) * (100 - Math.max(vis * 100, 12)) : 0) + "%";
    }
    s.addEventListener("scroll", upd, { passive: true });
    window.addEventListener("resize", upd);
    document.querySelectorAll("[data-slide]").forEach(function (b) {
      b.addEventListener("click", function () {
        var card = s.querySelector(".pcard");
        var step = card ? card.getBoundingClientRect().width + 12 : 300;
        s.scrollBy({ left: step * parseInt(b.getAttribute("data-slide"), 10), behavior: "smooth" });
      });
    });
    upd();
  }

  /* Modo revisión: muestra/oculta notas de contenido provisional */
  function initReview() {
    var b = document.querySelector("[data-review]");
    if (!b) return;
    b.addEventListener("click", function () {
      var on = document.body.classList.toggle("is-review");
      b.setAttribute("aria-pressed", on ? "true" : "false");
      b.textContent = on ? "Ocultar notas" : "Prototipo v0.2 · ver notas";
    });
  }

  function boot() {
    safe(initReview, "review");
    safe(initLoad, "load");
    safe(initReveal, "reveal");
    safe(initHeader, "header");
    safe(initMenu, "menu");
    safe(initPillars, "pillars");
    safe(initParallax, "parallax");
    safe(initSlider, "slider");
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
/* Variante de comparación: ?color muestra la portada a color */
(function () {
  try { if (/[?&]color\b/.test(location.search)) document.querySelector(".hero").classList.add("hero--color"); } catch (e) {}
})();
/* Página de línea: filtro por categoría · Ficha: puntos de la galería en móvil */
(function () {
  try {
    var btns = document.querySelectorAll("[data-cat]");
    var cards = document.querySelectorAll(".gcard[data-cat]");
    var count = document.querySelector("[data-count]");
    document.querySelectorAll(".lbar__cats button").forEach(function (b) {
      b.addEventListener("click", function () {
        var c = b.getAttribute("data-cat"), n = 0;
        document.querySelectorAll(".lbar__cats button").forEach(function (x) { x.classList.toggle("is-active", x === b); });
        cards.forEach(function (g) {
          var show = c === "todo" || g.getAttribute("data-cat") === c;
          g.classList.toggle("is-hidden", !show); if (show) { n++; g.classList.add("is-in"); }
        });
        if (count) count.textContent = n + (n === 1 ? " producto" : " productos");
      });
    });
    var gal = document.querySelector("[data-gallery]"), dots = document.querySelectorAll("[data-dots] span");
    if (gal && dots.length) gal.addEventListener("scroll", function () {
      var i = Math.round(gal.scrollLeft / gal.clientWidth);
      dots.forEach(function (d, k) { d.classList.toggle("is-active", k === i); });
    }, { passive: true });
  } catch (e) { console.warn("[GT] línea/ficha:", e); }
})();
/* Selector de color: al pasar el cursor o tocar un color, cambia la foto del producto */
(function () {
  try {
    document.querySelectorAll("[data-swatches]").forEach(function (box) {
      var card = box.closest(".pcard, .gcard"); if (!card) return;
      var img = card.querySelector("[data-swatch-img]"); if (!img) return;
      var alt = card.querySelector(".pcard__alt, .gcard__alt");
      box.querySelectorAll("button[data-img]").forEach(function (b) {
        var pre = new Image(); pre.src = b.getAttribute("data-img");
        var pick = function () {
          box.querySelectorAll("button").forEach(function (x) { x.classList.toggle("is-active", x === b); });
          if (alt) { if (b.getAttribute("data-alt")) alt.src = b.getAttribute("data-alt"); else alt.style.display = "none"; }
          img.classList.add("is-swapping");
          setTimeout(function () { img.style.objectPosition = /kids-life-/.test(b.getAttribute("data-img")) ? "50% 22%" : ""; img.src = b.getAttribute("data-img"); img.alt = (card.querySelector(".pcard__name, .gcard__name") || {}).textContent + " " + b.title.toLowerCase(); img.classList.remove("is-swapping"); }, 150);
        };
        b.addEventListener("mouseenter", pick); b.addEventListener("click", pick);
      });
    });
  } catch (e) { console.warn("[GT] swatches:", e); }
})();
/* Ficha: el selector de color cambia toda la galería */
(function () {
  try {
    var btns = document.querySelectorAll(".pdp__colors button[data-set]"); if (!btns.length) return;
    var name = document.querySelector("[data-color-name]");
    btns.forEach(function (b) {
      b.addEventListener("click", function () {
        var set = b.getAttribute("data-set"), label = b.getAttribute("aria-label");
        btns.forEach(function (x) { var on = x === b; x.classList.toggle("is-active", on); x.setAttribute("aria-pressed", on ? "true" : "false"); });
        if (name) name.textContent = label;
        document.querySelectorAll("[data-gallery] img[data-view]").forEach(function (img) {
          var v = img.getAttribute("data-view");
          var gal = img.closest("[data-gallery]"), pre = (gal && gal.getAttribute("data-prefix")) || "short-liso-", nm = (document.querySelector(".pdp__name") || {}).textContent || "";
          img.src = "assets/img/" + pre + set + "-" + v + ".webp";
          img.alt = nm + " " + label.toLowerCase() + (v === "frente" ? ", vista frontal" : v === "34" ? ", vista tres cuartos" : v === "espalda" ? ", espalda" : v === "look" ? " con short negro" : ", detalle");
        });
      });
    });
  } catch (e) { console.warn("[GT] colores ficha:", e); }
})();
/* Polera Kids: fotos con niño según color (solo colores que las tienen) */
(function () {
  try {
    var LIFE = { crema: 1, negro: 1, "azul-rey": 1, amarillo: 1, fucsia: 1, rojo: 1 };
    var figs = document.querySelectorAll("[data-gallery] figure[data-life]"); if (!figs.length) return;
    document.querySelectorAll(".pdp__colors button[data-set]").forEach(function (b) {
      b.addEventListener("click", function () {
        var set = b.getAttribute("data-set"), has = !!LIFE[set];
        figs.forEach(function (f) {
          f.style.display = has ? "" : "none";
          if (has) f.querySelector("img").src = "assets/img/kids-life-" + set + "-" + f.getAttribute("data-life") + ".jpg";
        });
        var gal = document.querySelector("[data-gallery]"); if (gal) gal.classList.toggle("has-life", has);
      });
    });
  } catch (e) { console.warn("[GT] kids life:", e); }
})();
/* Conjunto: selector de short (cambia nombre y foto del short) */
(function () {
  try {
    var wrap = document.querySelector("[data-short-pick]"); if (!wrap) return;
    var btns = wrap.querySelectorAll("button[data-short]"), name = document.querySelector("[data-short-name]"), img = document.querySelector("[data-short-img]");
    btns.forEach(function (b) {
      b.addEventListener("click", function () {
        btns.forEach(function (x) { var on = x === b; x.classList.toggle("is-active", on); x.setAttribute("aria-pressed", on ? "true" : "false"); });
        if (name) name.textContent = b.getAttribute("data-name");
        if (img) { img.src = b.getAttribute("data-short"); img.alt = "Short de buzo " + b.getAttribute("data-name").toLowerCase(); }
      });
    });
  } catch (e) { console.warn("[GT] short pick:", e); }
})();
/* Ficha: selección de talla */
(function () {
  try {
    document.querySelectorAll("[data-sizes]").forEach(function (g) {
      var bs = g.querySelectorAll("button");
      bs.forEach(function (b) { b.addEventListener("click", function () { bs.forEach(function (x) { var on = x === b; x.classList.toggle("is-active", on); x.setAttribute("aria-pressed", on ? "true" : "false"); }); }); });
    });
  } catch (e) { console.warn("[GT] tallas:", e); }
})();
