/* =========================================================
   main.js — Navbar, mega-menu, hamburger, hero entrance,
   detect tabs, floating promo, mid-video pause, contact form.
   ========================================================= */
(function () {
  "use strict";

  /* -------- 0. Config / Constants -------- */
  var API_BASE = ''; /* Empty = same-origin relative URL in production */
  var GAUGE_RADIUS = 52;

  /* -------- 0b. Preloader Intro Animation -------- */
  var preloader = document.getElementById("preloader");
  var progressFill = document.getElementById("progressFill");
  var progressPct = document.getElementById("progressPct");
  var heroContent = document.getElementById("heroContent");

  function showHero() {
    if (heroContent) {
      heroContent.classList.add("is-visible");
    }
  }

  function hidePreloader() {
    if (!preloader) return;
    preloader.classList.add("preloader--exiting");
    document.body.style.overflow = "";
    if ("scrollRestoration" in history) history.scrollRestoration = "auto";
    /* After exit transition, fully remove preloader */
    setTimeout(function () {
      preloader.classList.add("preloader--hidden");
    }, 750);
  }

  function runPreloader() {
    var playedKey = "agriai_intro_played";
    var played = false;
    try { played = sessionStorage.getItem(playedKey) === "1"; } catch (e) {}

    var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    /* Skip conditions: already played, reduced motion, or no preloader element */
    if (played || reduceMotion || !preloader) {
      if (preloader) {
        preloader.classList.add("preloader--hidden");
      }
      document.body.style.overflow = "";
      showHero();
      return;
    }

    /* Lock scroll */
    document.body.style.overflow = "hidden";
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";

    /* Animate progress 0 → 100 over ~2s */
    var duration = 2000; /* ms */
    var elapsed = 0;
    var interval = 30;
    var targetPct = 100;

    function tick() {
      elapsed += interval;
      var pct = Math.min(Math.round((elapsed / duration) * targetPct), targetPct);
      if (progressFill) progressFill.style.width = pct + "%";
      if (progressPct) progressPct.textContent = pct + "%";

      if (elapsed < duration) {
        setTimeout(tick, interval);
      } else {
        /* Complete — pulse logo, then exit */
        var brand = preloader.querySelector(".preloader__brand");
        if (brand) brand.classList.add("preloader__brand--pulse");

        setTimeout(function () {
          hidePreloader();
          /* Mark as played */
          try { sessionStorage.setItem(playedKey, "1"); } catch (e) {}
          /* Trigger hero entrance now (staggered naturally behind overlay fade) */
          setTimeout(showHero, 400);
        }, 400);
      }
    }

    /* Start progress after a brief pause for the logo entrance */
    setTimeout(tick, 600);
  }

  /* Kick off preloader as early as possible */
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", runPreloader);
  } else {
    runPreloader();
  }

  /* -------- 0b. Dark Mode Toggle -------- */
  var themeToggle = document.getElementById('themeToggle');
  var themeToggleMobile = document.getElementById('themeToggleMobile');

  function setTheme(dark) {
    if (dark) {
      document.documentElement.classList.add('dark-mode');
    } else {
      document.documentElement.classList.remove('dark-mode');
    }
    try { localStorage.setItem('agriai_theme', dark ? 'dark' : 'light'); } catch (e) {}

    // Sync desktop toggle icons (sun/moon swap)
    var sunIcon = themeToggle && themeToggle.querySelector('.theme-toggle__sun');
    var moonIcon = themeToggle && themeToggle.querySelector('.theme-toggle__moon');
    if (sunIcon) sunIcon.hidden = dark;
    if (moonIcon) moonIcon.hidden = !dark;

    // Sync mobile toggle label + icon
    if (themeToggleMobile) {
      var mobileLabel = themeToggleMobile.querySelector('span');
      if (mobileLabel) mobileLabel.textContent = dark ? 'Light Mode' : 'Dark Mode';
    }
  }

  function toggleTheme() {
    var isDark = document.documentElement.classList.contains('dark-mode');
    setTheme(!isDark);
  }

  // Load saved preference or respect system preference
  var saved = null;
  try { saved = localStorage.getItem('agriai_theme'); } catch (e) {}
  if (saved) {
    setTheme(saved === 'dark');
  } else {
    var prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    setTheme(prefersDark);
  }

  if (themeToggle) themeToggle.addEventListener('click', toggleTheme);
  if (themeToggleMobile) themeToggleMobile.addEventListener('click', toggleTheme);

  /* -------- 1. Navbar shrink on scroll -------- */
  var navbar = document.getElementById("navbar");
  var SHRINK_AT = 50;

  function onScroll() {
    if (window.scrollY > SHRINK_AT) navbar.classList.add("scrolled");
    else navbar.classList.remove("scrolled");
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* -------- 2. Mobile hamburger + slide-in nav -------- */
  var hamburger   = document.getElementById("hamburger");
  var navLinks    = document.getElementById("navLinks");
  var navBackdrop = document.getElementById("navBackdrop");

  function closeMenu() {
    navLinks.classList.remove("open");
    navBackdrop.classList.remove("show");
    hamburger.classList.remove("open");
    hamburger.setAttribute("aria-expanded", "false");
    hamburger.setAttribute("aria-label", "Open menu");
  }
  function openMenu() {
    navLinks.classList.add("open");
    navBackdrop.classList.add("show");
    hamburger.classList.add("open");
    hamburger.setAttribute("aria-expanded", "true");
    hamburger.setAttribute("aria-label", "Close menu");
  }
  function toggleMenu() {
    if (navLinks.classList.contains("open")) closeMenu();
    else openMenu();
  }
  hamburger.addEventListener("click", toggleMenu);
  navBackdrop.addEventListener("click", closeMenu);
  navLinks.addEventListener("click", function (e) {
    if (e.target.closest("a")) closeMenu();
  });
  window.addEventListener("resize", function () {
    if (window.innerWidth > 1024 && navLinks.classList.contains("open")) closeMenu();
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && navLinks.classList.contains("open")) closeMenu();
  });

  /* -------- 3. Mega-menu (desktop hover + focus + Esc) -------- */
  var megaWrap = document.getElementById("megaWrap");
  var megaTrigger = document.getElementById("megaTrigger");
  var megaPanel = document.getElementById("megaPanel");

  /* hide mega-panel logic via CSS .is-open */
  if (megaWrap && megaTrigger && megaPanel) {
    function openMega() {
      megaWrap.classList.add("is-open");
      megaTrigger.setAttribute("aria-expanded", "true");
    }
    function closeMega() {
      megaWrap.classList.remove("is-open");
      megaTrigger.setAttribute("aria-expanded", "false");
    }
    function toggleMega() {
      if (megaWrap.classList.contains("is-open")) closeMega();
      else openMega();
    }

    /* Desktop hover */
    megaWrap.addEventListener("mouseenter", openMega);
    megaWrap.addEventListener("mouseleave", closeMega);

    /* Keyboard: toggle on Enter/Space, close on Esc, open on focus */
    megaTrigger.addEventListener("focus", openMega);
    megaTrigger.addEventListener("click", function (e) {
      e.preventDefault();
      toggleMega();
    });
    megaPanel.addEventListener("focusout", function (e) {
      /* Close if focus leaves the mega-wrap entirely */
      if (!megaWrap.contains(e.relatedTarget)) closeMega();
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && megaWrap.classList.contains("is-open")) {
        closeMega();
        megaTrigger.focus();
      }
    });
  }

  /* -------- 4. Hero entrance animation -------- */
  /* Note: hero entrance is now managed by the preloader (section 0).
     The code below is a fallback for when preloader is not present or skipped. */

  /* -------- 5. Detect Disease tabbed interface -------- */
  var tabButtons = Array.prototype.slice.call(
    document.querySelectorAll(".detect__tab")
  );
  var tabCases = Array.prototype.slice.call(
    document.querySelectorAll(".detect__case")
  );
  function setActiveTab(name) {
    tabButtons.forEach(function (btn) {
      var active = btn.getAttribute("data-tab") === name;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-selected", active ? "true" : "false");
    });
    tabCases.forEach(function (panel) {
      var active = panel.getAttribute("data-case") === name;
      panel.classList.toggle("is-active", active);
      if (active) panel.removeAttribute("hidden");
      else panel.setAttribute("hidden", "true");
    });
  }
  tabButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      setActiveTab(btn.getAttribute("data-tab"));
    });
  });

  /* -------- 6. Feature tabs: click, keyboard, and cross-fade -------- */
  var featureButtons = Array.prototype.slice.call(
    document.querySelectorAll(".feature-tabs__tab")
  );
  var featurePanels = Array.prototype.slice.call(
    document.querySelectorAll(".feature-tabs__panel")
  );

  function setActiveFeature(name) {
    featureButtons.forEach(function (btn) {
      var active = btn.getAttribute("data-feature") === name;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-selected", active ? "true" : "false");
      btn.tabIndex = active ? 0 : -1;
    });

    featurePanels.forEach(function (panel) {
      var active = panel.getAttribute("data-feature-panel") === name;

      if (active) {
        panel.removeAttribute("hidden");
        window.requestAnimationFrame(function () {
          panel.classList.add("is-active");
        });
      } else {
        panel.classList.remove("is-active");
        window.setTimeout(function () {
          if (!panel.classList.contains("is-active")) {
            panel.setAttribute("hidden", "true");
          }
        }, 380);
      }
    });
  }

  featureButtons.forEach(function (btn, index) {
    btn.addEventListener("click", function () {
      setActiveFeature(btn.getAttribute("data-feature"));
    });

    btn.addEventListener("keydown", function (e) {
      var nextIndex = index;

      if (e.key === "ArrowRight") nextIndex = (index + 1) % featureButtons.length;
      else if (e.key === "ArrowLeft") nextIndex = (index - 1 + featureButtons.length) % featureButtons.length;
      else if (e.key === "Home") nextIndex = 0;
      else if (e.key === "End") nextIndex = featureButtons.length - 1;
      else return;

      e.preventDefault();
      featureButtons[nextIndex].focus();
      setActiveFeature(featureButtons[nextIndex].getAttribute("data-feature"));
    });
  });

  /* -------- 7. Pull quote scroll reveal -------- */
  var pullQuote = document.querySelector(".pull-quote__text");
  if (pullQuote) {
    if ("IntersectionObserver" in window) {
      var quoteObserver = new IntersectionObserver(
        function (entries, observer) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              observer.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.25 }
      );
      quoteObserver.observe(pullQuote);
    } else {
      pullQuote.classList.add("is-visible");
    }
  }

  /* -------- 8. Floating promo banner -------- */
  var promo = document.getElementById("promo");
  var promoClose = document.getElementById("promoClose");
  var PROMO_KEY = "agriai_promo_dismissed";
  if (promo && promoClose) {
    var dismissed = false;
    try { dismissed = localStorage.getItem(PROMO_KEY) === "1"; } catch (e) {}
    if (!dismissed) {
      setTimeout(function () { promo.classList.add("show"); }, 3000);
    }
    promoClose.addEventListener("click", function () {
      promo.classList.remove("show");
      try { localStorage.setItem(PROMO_KEY, "1"); } catch (e) {}
    });
  }

  /* -------- 9. Mid-page video: pause when offscreen -------- */
  var midVideo = document.getElementById("midVideo");
  if (midVideo && "IntersectionObserver" in window) {
    var vo = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            midVideo.play().catch(function () {});
          } else {
            midVideo.pause();
          }
        });
      },
      { threshold: 0.15 }
    );
    vo.observe(midVideo);
  }

  /* Disable hero video autoplay on mobile to save data */
  var heroVideo = document.querySelector(".hero__video");
  function maybeDisableHeroVideo() {
    if (!heroVideo) return;
    if (window.innerWidth <= 768) {
      heroVideo.pause();
      heroVideo.removeAttribute("autoplay");
    } else {
      heroVideo.play().catch(function () {});
    }
  }
  window.addEventListener("resize", maybeDisableHeroVideo);
  maybeDisableHeroVideo();

  /* -------- 10. Contact form (fake submit) -------- */
  var form = document.getElementById("contactForm");
  var note = document.getElementById("contactNote");
  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var data = new FormData(form);
      var name = (data.get("name") || "").toString().trim();
      var email = (data.get("email") || "").toString().trim();
      var emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
      if (!name || !emailOk) {
        form.querySelectorAll("[required]").forEach(function (el) {
          if (!el.value.trim()) el.style.borderColor = "#d32f2f";
        });
        if (note) note.textContent = "⚠ Please fill name and a valid email.";
        note.style.color = "#d32f2f";
        note.hidden = false;
        return;
      }
      form.querySelectorAll("input, textarea, button").forEach(function (el) {
        el.disabled = true;
      });
      if (note) {
        note.hidden = false;
        note.style.color = "var(--green)";
        note.textContent = "✅ Thanks! We'll be in touch within 2 business days.";
      }
    });
  }

  /* -------- 11. Demo / Upload Interface (Phase 3) -------- */
  var demoUpload    = document.getElementById("demoUpload");
  var demoDropzone  = document.getElementById("demoDropzone");
  var demoFileInput = document.getElementById("demoFileInput");
  var demoLoader    = document.getElementById("demoLoader");
  var demoResultH   = document.getElementById("demoResultHigh");
  var demoResultL   = document.getElementById("demoResultLow");
  var demoChat      = document.getElementById("demoChat");
  var demoReset     = document.getElementById("demoReset");
  var scenarioBtns  = Array.prototype.slice.call(
    document.querySelectorAll(".demo__scenario-btn")
  );

  var currentScenario = "high";

  /* Scenario selector */
  scenarioBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      scenarioBtns.forEach(function (b) { b.classList.remove("is-active"); });
      btn.classList.add("is-active");
      currentScenario = btn.getAttribute("data-scenario");
    });
  });

  /* ── Camera capture ── */
  var cameraBtn = document.getElementById('demoCameraBtn');
  var cameraStream = null;

  function openCamera() {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      alert('Camera not supported in this browser. Try using a file upload instead.');
      return;
    }

    navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment', width: { ideal: 1280 }, height: { ideal: 720 } } })
      .then(function (stream) {
        cameraStream = stream;

        var overlay = document.createElement('div');
        overlay.className = 'demo__camera-preview';
        overlay.innerHTML =
          '<video autoplay playsinline></video>' +
          '<div class="demo__camera-actions">' +
          '  <button class="demo__camera-close" type="button">Cancel</button>' +
          '  <button class="demo__camera-capture" type="button" aria-label="Capture photo"></button>' +
          '</div>';
        document.body.appendChild(overlay);

        var video = overlay.querySelector('video');
        video.srcObject = stream;

        var closeBtn = overlay.querySelector('.demo__camera-close');
        var captureBtn = overlay.querySelector('.demo__camera-capture');

        function stopCamera() {
          if (cameraStream) {
            cameraStream.getTracks().forEach(function (t) { t.stop(); });
            cameraStream = null;
          }
          if (overlay.parentNode) overlay.parentNode.removeChild(overlay);
        }

        closeBtn.addEventListener('click', stopCamera);

        captureBtn.addEventListener('click', function () {
          var canvas = document.createElement('canvas');
          canvas.width = video.videoWidth;
          canvas.height = video.videoHeight;
          var ctx = canvas.getContext('2d');
          ctx.drawImage(video, 0, 0);

          canvas.toBlob(function (blob) {
            var file = new File([blob], 'camera-capture.jpg', { type: 'image/jpeg' });
            stopCamera();
            triggerDemo(file);
          }, 'image/jpeg', 0.92);
        });
      })
      .catch(function (err) {
        console.error('Camera error:', err);
        alert('Could not access camera: ' + err.message);
      });
  }

  if (cameraBtn) {
    cameraBtn.addEventListener('click', openCamera);
  }

  /* Drag-and-drop */
  if (demoDropzone) {
    demoDropzone.addEventListener("dragover", function (e) {
      e.preventDefault();
      demoDropzone.classList.add("is-dragover");
    });
    demoDropzone.addEventListener("dragleave", function () {
      demoDropzone.classList.remove("is-dragover");
    });
    demoDropzone.addEventListener("drop", function (e) {
      e.preventDefault();
      demoDropzone.classList.remove("is-dragover");
      if (e.dataTransfer.files.length > 0) {
        triggerDemo(e.dataTransfer.files[0]);
      } else {
        triggerDemo();
      }
    });
    demoDropzone.addEventListener("click", function () {
      demoFileInput.click();
    });
    demoFileInput.addEventListener("change", function () {
      if (demoFileInput.files.length > 0) {
        triggerDemo(demoFileInput.files[0]);
      }
    });
  }

  function triggerDemo(file) {
    /* Hide upload, show loader */
    demoUpload.hidden = true;
    demoLoader.hidden = false;
    demoResultH.hidden = true;
    demoResultL.hidden = true;
    demoChat.hidden = true;
    demoReset.hidden = true;

    if (file) {
      /* Real API integration */
      var formData = new FormData();
      formData.append('image', file);

      fetch(API_BASE + '/api/detect', {
        method: 'POST',
        body: formData
      })
      .then(response => response.json())
      .then(data => {
        demoLoader.hidden = true;
        
        // Show high confidence card and update DOM with real data
        demoResultH.hidden = false;
        demoChat.hidden = false;
        demoReset.hidden = false;
        
        var card = demoResultH;
        card.querySelector('.demo__disease-name').textContent = data.diseaseName || 'Unknown';
        card.querySelector('.demo__pathogen-name').textContent = data.pathogenName || '';
        updateGauge(card, data.confidence || 0);
        
        var severityEl = card.querySelector('.demo__severity');
        var severityMsg = card.querySelector('.demo__severity strong');
        var severitySub = card.querySelector('.demo__severity span:last-child');
        
        if (data.severity === 'high') {
          severityEl.className = 'demo__severity demo__severity--warn';
          severityMsg.textContent = data.severityMessage || 'Urgent action required';
          severitySub.textContent = 'High severity — act immediately';
        } else if (data.severity === 'low') {
          severityEl.className = 'demo__severity demo__severity--ok';
          severityMsg.textContent = data.severityMessage || 'Monitor carefully';
          severitySub.textContent = 'Low severity — keep an eye on it';
        } else {
          severityEl.className = 'demo__severity demo__severity--warn';
          severityMsg.textContent = data.severityMessage || 'Treat soon';
          severitySub.textContent = 'Moderate severity — act soon to prevent spread';
        }

        if (data.recommendation) {
          var org = card.querySelectorAll('.demo__treatment-option')[0];
          var chem = card.querySelectorAll('.demo__treatment-option')[1];
          if (org && data.recommendation.organic) {
            org.querySelector('p').textContent = data.recommendation.organic.action;
            org.querySelector('.demo__treatment-cost').textContent = data.recommendation.organic.cost;
          }
          if (chem && data.recommendation.chemical) {
            chem.querySelector('p').textContent = data.recommendation.chemical.action;
            chem.querySelector('.demo__treatment-cost').textContent = data.recommendation.chemical.cost;
          }
        }          /* Update preview image */
        var reader = new FileReader();
        reader.onload = function(e) {
          card.querySelector('.demo__preview img').src = e.target.result;
        };
        reader.readAsDataURL(file);
        
        card.scrollIntoView({ behavior: "smooth", block: "start" });
        
        // Save disease context for chat
        window.currentDiseaseContext = data.diseaseName;
      })
      .catch(err => {
        console.error('Detection API error:', err);
        demoLoader.hidden = true;
        demoUpload.hidden = false;
        showDemoError('Something went wrong analyzing this image — please try again.');
      });
      
    } else {
      /* Simulate processing time for mock scenarios */
      setTimeout(function () {
        demoLoader.hidden = true;

        if (currentScenario === "high") {
          demoResultH.hidden = false;
          demoResultL.hidden = true;
        } else {
          demoResultH.hidden = true;
          demoResultL.hidden = false;
        }

        /* Animate gauge on result card */
        var targetCard = currentScenario === 'high' ? demoResultH : demoResultL;
        var pctEl = targetCard ? targetCard.querySelector('.demo__gauge-text') : null;
        if (pctEl) {
          var pct = parseInt(pctEl.textContent) || 0;
          updateGauge(targetCard, pct);
        }

        /* Set disease context for mock scenarios */
        window.currentDiseaseContext = currentScenario === 'high' ? 'Tomato Blight' : 'Powdery Mildew';

        /* Show chat widget after result (only for high confidence) */
        if (currentScenario === "high") {
          demoChat.hidden = false;
        }

        demoReset.hidden = false;

        /* Scroll result into view */
        var resultEl = currentScenario === "high" ? demoResultH : demoResultL;
        resultEl.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 1800);
    }
  }

  /* Reset */
  if (demoReset) {
    demoReset.addEventListener("click", function () {
      demoUpload.hidden = false;
      demoResultH.hidden = true;
      demoResultL.hidden = true;
      demoChat.hidden = true;
      demoReset.hidden = true;
      demoLoader.hidden = true;
      demoFileInput.value = "";

      /* Reset gauge to 0 */
      var gaugeFillReset = document.getElementById('gaugeFill');
      if (gaugeFillReset) {
        gaugeFillReset.style.strokeDashoffset = 2 * Math.PI * GAUGE_RADIUS;
      }

      /* Reset feedback buttons */
      Array.prototype.slice.call(
        document.querySelectorAll(".demo__feedback-btn")
      ).forEach(function (btn) { btn.classList.remove("is-voted"); });
      Array.prototype.slice.call(
        document.querySelectorAll(".demo__feedback-note")
      ).forEach(function (n) { n.hidden = true; });

      /* Scroll back to upload */
      demoUpload.scrollIntoView({ behavior: "smooth", block: "center" });
    });
  }

  /* Feedback buttons */
  Array.prototype.slice.call(
    document.querySelectorAll(".demo__feedback-btn")
  ).forEach(function (btn) {
    btn.addEventListener("click", function () {
      var parent = btn.closest(".demo__feedback");
      var siblBtns = Array.prototype.slice.call(
        parent.querySelectorAll(".demo__feedback-btn")
      );
      siblBtns.forEach(function (b) { b.classList.remove("is-voted"); });
      btn.classList.add("is-voted");
      var noteEl = parent.querySelector(".demo__feedback-note");
      if (noteEl) noteEl.hidden = false;
    });
  });

  /* -------- 11b. Show inline error in demo card -------- */
  var demoError = document.getElementById('demoError');
  var demoErrorText = document.getElementById('demoErrorText');
  function showDemoError(msg) {
    if (demoError && demoErrorText) {
      demoErrorText.textContent = msg;
      demoError.hidden = false;
      demoError.scrollIntoView({ behavior: "smooth", block: "center" });
      setTimeout(function () { demoError.hidden = true; }, 6000);
    }
  }

  /* -------- 11c. Gauge update helper -------- */
  function updateGauge(card, confidence) {
    var gaugeFill = card ? card.querySelector('.demo__gauge-fill') : document.getElementById('gaugeFill');
    var gaugeText = card ? card.querySelector('.demo__gauge-text') : null;
    if (!gaugeFill) return;

    var circumference = 2 * Math.PI * GAUGE_RADIUS;
    var offset = circumference - (confidence / 100) * circumference;
    gaugeFill.style.strokeDasharray = circumference;
    gaugeFill.style.strokeDashoffset = offset;

    // Color: red < 50, orange 50-75, green > 75
    var color = confidence < 50 ? '#d32f2f' : confidence < 75 ? '#ED6C02' : '#2E7D32';
    gaugeFill.style.setProperty('--gauge-color', color);
    gaugeFill.style.stroke = color;

    if (gaugeText) gaugeText.textContent = confidence + '%';
  }

  /* -------- 12. Demo Chat: Language Toggle -------- */
  var langBtns = Array.prototype.slice.call(
    document.querySelectorAll(".demo-chat__lang-btn")
  );
  var chatBody = document.getElementById("demoChatBody");
  var currentLang = "en";

  langBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      langBtns.forEach(function (b) { b.classList.remove("is-active"); });
      btn.classList.add("is-active");
      currentLang = btn.getAttribute("data-lang");

      /* Swap message text */
      if (chatBody) {
        Array.prototype.slice.call(
          chatBody.querySelectorAll(".demo-chat__msg")
        ).forEach(function (msg) {
          var text = msg.getAttribute("data-" + currentLang);
          if (text) msg.textContent = text;
        });
      }
    });
  });

  /* -------- 12b. Demo Chat: Voice Input (Speech-to-Text) -------- */
  var micBtn = document.getElementById('demoChatMic');
  var SpeechRecognitionAPI = window.SpeechRecognition || window.webkitSpeechRecognition;
  var recognition = null;

  if (micBtn && SpeechRecognitionAPI) {
    recognition = new SpeechRecognitionAPI();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = 'en-US';

    micBtn.addEventListener('click', function () {
      if (micBtn.classList.contains('is-listening')) {
        recognition.stop();
        micBtn.classList.remove('is-listening');
        micBtn.setAttribute('aria-label', 'Voice input');
        return;
      }

      // Set language based on current chat language
      recognition.lang = currentLang === 'hi' ? 'hi-IN' : 'en-US';

      try {
        recognition.start();
        micBtn.classList.add('is-listening');
        micBtn.setAttribute('aria-label', 'Listening...');
      } catch (e) {
        console.error('Speech recognition error:', e);
      }
    });

    recognition.addEventListener('result', function (e) {
      var transcript = e.results[0][0].transcript;
      if (chatInput) {
        chatInput.value = transcript;
        // Auto-send after voice input
        setTimeout(sendDemoMsg, 300);
      }
    });

    recognition.addEventListener('end', function () {
      micBtn.classList.remove('is-listening');
      micBtn.setAttribute('aria-label', 'Voice input');
    });

    recognition.addEventListener('error', function (e) {
      console.error('Speech recognition error:', e.error);
      micBtn.classList.remove('is-listening');
      micBtn.setAttribute('aria-label', 'Voice input');
      if (e.error !== 'no-speech' && e.error !== 'aborted') {
        alert('Voice input error: ' + e.error + '. Try typing instead.');
      }
    });
  } else if (micBtn) {
    // Speech recognition not supported - hide mic button
    micBtn.style.display = 'none';
  }

  /* -------- 13. Demo Chat: Send simulation -------- */
  var chatInput = document.getElementById("demoChatInput");
  var chatSend  = document.getElementById("demoChatSend");

  var botReplies = {
    en: [
      "That's a great question. Based on our database, the recommended dosage is typically printed on the product label. Always follow local guidelines.",
      "For organic alternatives, neem oil is widely available and effective. You can also try a baking soda solution (1 tsp per litre) as a mild fungicide.",
      "I'd recommend monitoring the crop for 3–5 more days. If symptoms spread, escalate to chemical treatment.",
      "Good question — crop rotation is one of the best long-term prevention strategies. Try planting a different family next season."
    ],
    hi: [
      "यह बहुत अच्छा सवाल है। हमारे डेटाबेस के अनुसार, अनुशंसित खुराक आमतौर पर उत्पाद लेबल पर छपी होती है। हमेशा स्थानीय दिशानिर्देशों का पालन करें।",
      "जैविक विकल्पों के लिए, नीम का तेल व्यापक रूप से उपलब्ध और प्रभावी है। आप बेकिंग सोडा का घोल (1 चम्मच प्रति लीटर) भी आज़मा सकते हैं।",
      "मैं 3-5 दिनों तक फसल की निगरानी करने की सलाह दूंगा। अगर लक्षण बढ़ते हैं, तो रासायनिक उपचार अपनाएं।",
      "अच्छा सवाल — फसल चक्रण सबसे अच्छी दीर्घकालिक रोकथाम रणनीतियों में से एक है। अगले सीज़न में अलग परिवार का पौधा लगाएं।"
    ]
  };
  var replyIdx = 0;

  function sendDemoMsg() {
    if (!chatInput || !chatBody) return;
    var text = chatInput.value.trim();
    if (!text) return;

    /* Add user message */
    var userMsg = document.createElement("div");
    userMsg.className = "demo-chat__msg demo-chat__msg--user";
    userMsg.textContent = text;
    userMsg.setAttribute("data-en", text);
    userMsg.setAttribute("data-hi", text);
    chatBody.appendChild(userMsg);
    chatInput.value = "";
    chatBody.scrollTop = chatBody.scrollHeight;

    /* Typing indicator */
    var typingEl = document.createElement("div");
    typingEl.className = "demo-chat__msg demo-chat__msg--bot";
    typingEl.innerHTML = '<span style="display:inline-flex;gap:4px;"><span class="demo-typing-dot"></span><span class="demo-typing-dot"></span><span class="demo-typing-dot"></span></span>';
    typingEl.style.opacity = ".6";
    chatBody.appendChild(typingEl);
    chatBody.scrollTop = chatBody.scrollHeight;

    /* Real API call for chat */
    var payload = {
      message: text,
      context: window.currentDiseaseContext || (currentScenario === 'high' ? 'Tomato Blight' : 'Unknown'),
      language: currentLang
    };

    fetch(API_BASE + '/api/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(payload)
    })
    .then(response => response.json())
    .then(data => {
      chatBody.removeChild(typingEl);

      var reply = data.reply || "Sorry, I couldn't process that request.";

      var botMsg = document.createElement("div");
      botMsg.className = "demo-chat__msg demo-chat__msg--bot";
      botMsg.textContent = reply;
      botMsg.setAttribute("data-" + currentLang, reply);

      chatBody.appendChild(botMsg);
      chatBody.scrollTop = chatBody.scrollHeight;
    })
    .catch(err => {
      console.error('Chat API error:', err);
      chatBody.removeChild(typingEl);
      var botMsg = document.createElement("div");
      botMsg.className = "demo-chat__msg demo-chat__msg--bot";
      botMsg.textContent = "Couldn\'t reach the advisor right now — please try again.";
      chatBody.appendChild(botMsg);
      chatBody.scrollTop = chatBody.scrollHeight;
    });
  }

  if (chatSend) {
    chatSend.addEventListener("click", sendDemoMsg);
  }
  if (chatInput) {
    chatInput.addEventListener("keydown", function (e) {
      if (e.key === "Enter") {
        e.preventDefault();
        sendDemoMsg();
      }
    });
  }
})();
