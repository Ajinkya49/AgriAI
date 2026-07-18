/* =========================================================
   vendor-init.js — AOS, Swiper, CountUp.
   Respects prefers-reduced-motion.
   ========================================================= */
(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* -------- 1. AOS -------- */
  if (window.AOS) {
    AOS.init({
      once: true,
      duration: 850,
      offset: 120,
      easing: "ease-out-cubic",
      disable: reduceMotion
    });
  }

  /* -------- 2. Swiper carousels -------- */
  if (window.Swiper) {
    /* Logo carousel — infinite marquee */
    var logoSwiper = new Swiper("#logoSwiper", {
      slidesPerView: "auto",
      spaceBetween: 40,
      loop: true,
      grabCursor: true,
      autoplay: reduceMotion
        ? false
        : { delay: 0, disableOnInteraction: false, pauseOnMouseEnter: true },
      speed: 5000,
      freeMode: true,
      freeModeMomentum: false,
      centeredSlides: true,
      breakpoints: {
        480:  { slidesPerView: 2 },
        768:  { slidesPerView: 3 },
        1024: { slidesPerView: 4 }
      }
    });

    /* News slider — prev/next + pagination */
    var newsSwiper = new Swiper("#newsSwiper", {
      slidesPerView: 1,
      spaceBetween: 24,
      loop: false,
      grabCursor: true,
      navigation: {
        prevEl: "#newsPrev",
        nextEl: "#newsNext"
      },
      pagination: {
        el: "#newsPag",
        clickable: true
      },
      autoplay: reduceMotion
        ? false
        : { delay: 5000, disableOnInteraction: false, pauseOnMouseEnter: true },
      speed: 600,
      breakpoints: {
        768:  { slidesPerView: 2 },
        1024: { slidesPerView: 3 }
      }
    });
  }

  /* -------- 3. CountUp ---- triggered by IntersectionObserver -------- */
  var counters = Array.prototype.slice.call(
    document.querySelectorAll("[data-countup]")
  );

  if (!window.countUp || !("IntersectionObserver" in window) || counters.length === 0) {
    /* Fallback: just drop the target number in */
    counters.forEach(function (el) {
      el.textContent = el.getAttribute("data-countup") + (el.getAttribute("data-suffix") || "");
    });
    return;
  }

  var started = false;

  function startCounters() {
    if (started) return;
    started = true;
    counters.forEach(function (el) {
      var target = parseFloat(el.getAttribute("data-countup")) || 0;
      var suffix = el.getAttribute("data-suffix") || "";
      var decimals = target % 1 !== 0 ? 1 : 0;
      if (reduceMotion) {
        el.textContent = target.toString() + suffix;
        return;
      }
      var opts = {
        startVal: 0,
        duration: 2.2,
        decimals: decimals,
        suffix: suffix,
        useEasing: true,
        separator: target >= 1000 ? "," : ""
      };
      new countUp.CountUp(el, target, opts).start();
    });
  }

  var grid = document.getElementById("statGrid");
  if (grid) {
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            startCounters();
            io.disconnect();
          }
        });
      },
      { threshold: 0.35 }
    );
    io.observe(grid);
  } else {
    /* If #statGrid is missing, start on load as a fallback */
    startCounters();
  }
})();
