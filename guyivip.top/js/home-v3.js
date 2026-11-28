/* ==========================================================================
   俗人的博客 — Homepage v3 Kinetic Motion Engine
   Pure Vanilla JS · Zero Dependencies · Auto-Pauses Offscreen
   ========================================================================== */
(function () {
  "use strict";

  var PER_PAGE = 6;
  var RING_CIRCUMFERENCE = 2 * Math.PI * 21; // r=21 => 131.95
  var REDUCED_MOTION =
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var DESKTOP_POINTER =
    window.matchMedia &&
    window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  /* DOM References */
  var header = document.getElementById("site-header");
  var progressBar = document.getElementById("scroll-progress-bar");
  var heroSection = document.getElementById("hero");
  var heroInner = document.getElementById("hero-inner");
  var heroCanvas = document.getElementById("hero-canvas");

  var siteNav = document.getElementById("site-nav");
  var navHoverPill = document.getElementById("nav-hover-pill");
  var dropdown = document.getElementById("nav-others");
  var dropdownBtn = document.getElementById("nav-others-btn");

  var menuToggle = document.getElementById("menu-toggle");
  var mobileDrawer = document.getElementById("mobile-drawer");
  var mobileBackdrop = document.getElementById("mobile-drawer-backdrop");

  var filterTabsContainer = document.getElementById("filter-tabs");
  var filterTabs = Array.prototype.slice.call(
    document.querySelectorAll(".filter-tab")
  );
  var filterIndicator = document.getElementById("filter-indicator");
  var postsMeta = document.getElementById("posts-meta");
  var postsGrid = document.getElementById("posts-grid");
  var allCards = Array.prototype.slice.call(
    document.querySelectorAll(".post-card")
  );

  var paginationEl = document.getElementById("pagination");
  var prevBtn = document.getElementById("prev-page");
  var nextBtn = document.getElementById("next-page");
  var pageNumbersEl = document.getElementById("page-numbers");

  var backToTopBtn = document.getElementById("back-to-top");
  var backToTopFill = document.getElementById("back-to-top-fill");

  var state = {
    category: "all",
    page: 1,
    initialized: false
  };

  /* ========================================================================
     1. Interactive Architectural Ink-Mesh Canvas (Hero Background)
        - Zero server load, pauses via IntersectionObserver & visibilitychange
     ======================================================================== */
  (function initHeroMesh() {
    if (!heroCanvas || !heroSection || REDUCED_MOTION) return;
    var ctx = heroCanvas.getContext("2d");
    if (!ctx) return;

    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var width = 0;
    var height = 0;
    var nodes = [];
    var rafId = null;
    var isVisible = true;
    var time = 0;

    var pointer = { x: -9999, y: -9999, active: false };

    function buildNodes() {
      nodes = [];
      var isCompact = width < 720;
      var cols = isCompact ? 6 : 11;
      var rows = isCompact ? 4 : 5;
      var padX = width * 0.06;
      var padY = height * 0.12;
      var stepX = (width - padX * 2) / Math.max(cols - 1, 1);
      var stepY = (height - padY * 2) / Math.max(rows - 1, 1);

      for (var r = 0; r < rows; r++) {
        for (var c = 0; c < cols; c++) {
          var ox = padX + c * stepX + (r % 2 === 1 ? stepX * 0.25 : 0);
          var oy = padY + r * stepY;
          nodes.push({
            ox: ox,
            oy: oy,
            x: ox,
            y: oy,
            vx: 0,
            vy: 0,
            phase: (c * 0.7 + r * 1.15) % (Math.PI * 2),
            accent: (r * cols + c) % 11 === 4,
            radius: (r * cols + c) % 11 === 4 ? 2.4 : 1.55
          });
        }
      }
    }

    function resize() {
      var rect = heroSection.getBoundingClientRect();
      width = Math.max(rect.width, 300);
      height = Math.max(rect.height, 260);
      heroCanvas.width = Math.round(width * dpr);
      heroCanvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      buildNodes();
    }

    function frame() {
      if (!isVisible || document.hidden) {
        rafId = null;
        return;
      }

      time += 0.008;
      ctx.clearRect(0, 0, width, height);

      var influenceRadius = 190;
      var linkDist = width < 720 ? 115 : 145;
      var i, j, a, b, dx, dy, dist, force;

      for (i = 0; i < nodes.length; i++) {
        a = nodes[i];
        var targetX = a.ox + Math.cos(time + a.phase) * 7;
        var targetY = a.oy + Math.sin(time * 0.9 + a.phase) * 6;

        if (pointer.active) {
          dx = a.x - pointer.x;
          dy = a.y - pointer.y;
          dist = Math.sqrt(dx * dx + dy * dy) || 1;
          if (dist < influenceRadius) {
            force = (1 - dist / influenceRadius) * 26;
            targetX += (dx / dist) * force;
            targetY += (dy / dist) * force;
          }
        }

        // Damped spring integration
        a.vx = (a.vx + (targetX - a.x) * 0.085) * 0.8;
        a.vy = (a.vy + (targetY - a.y) * 0.085) * 0.8;
        a.x += a.vx;
        a.y += a.vy;
      }

      // Draw subtle architectural mesh lines
      ctx.lineWidth = 0.8;
      for (i = 0; i < nodes.length; i++) {
        a = nodes[i];
        for (j = i + 1; j < nodes.length; j++) {
          b = nodes[j];
          dx = a.x - b.x;
          dy = a.y - b.y;
          dist = dx * dx + dy * dy;
          if (dist < linkDist * linkDist) {
            var alpha = (1 - Math.sqrt(dist) / linkDist) * 0.11;
            ctx.strokeStyle = "rgba(22, 22, 20, " + alpha.toFixed(3) + ")";
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }

        // Warm vermilion pointer tether lines
        if (pointer.active) {
          dx = a.x - pointer.x;
          dy = a.y - pointer.y;
          dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 165) {
            var pAlpha = (1 - dist / 165) * 0.28;
            ctx.strokeStyle = "rgba(200, 75, 49, " + pAlpha.toFixed(3) + ")";
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(pointer.x, pointer.y);
            ctx.stroke();
          }
        }
      }

      // Draw nodes
      for (i = 0; i < nodes.length; i++) {
        a = nodes[i];
        ctx.beginPath();
        ctx.arc(a.x, a.y, a.radius, 0, Math.PI * 2);
        ctx.fillStyle = a.accent
          ? "rgba(200, 75, 49, 0.45)"
          : "rgba(22, 22, 20, 0.18)";
        ctx.fill();
      }

      rafId = window.requestAnimationFrame(frame);
    }

    function start() {
      if (!rafId && isVisible && !document.hidden) {
        rafId = window.requestAnimationFrame(frame);
      }
    }

    if (DESKTOP_POINTER) {
      heroSection.addEventListener(
        "pointermove",
        function (e) {
          var rect = heroSection.getBoundingClientRect();
          pointer.x = e.clientX - rect.left;
          pointer.y = e.clientY - rect.top;
          pointer.active = true;
        },
        { passive: true }
      );

      heroSection.addEventListener("pointerleave", function () {
        pointer.active = false;
      });
    }

    if ("IntersectionObserver" in window) {
      var heroObs = new IntersectionObserver(
        function (entries) {
          isVisible = entries[0].isIntersecting;
          if (isVisible) start();
        },
        { threshold: 0.01 }
      );
      heroObs.observe(heroSection);
    }

    document.addEventListener("visibilitychange", function () {
      if (!document.hidden) start();
    });

    var resizeTimer = null;
    window.addEventListener("resize", function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(resize, 120);
    });

    resize();
    start();
  })();

  /* ========================================================================
     2. Desktop Nav Hover-Tracking Pill + Dropdown + Mobile Drawer
     ======================================================================== */
  if (siteNav && navHoverPill && DESKTOP_POINTER) {
    var navItems = siteNav.querySelectorAll(".nav-link");
    navItems.forEach(function (link) {
      link.addEventListener("mouseenter", function () {
        var navRect = siteNav.getBoundingClientRect();
        var linkRect = link.getBoundingClientRect();
        navHoverPill.style.width = linkRect.width + "px";
        navHoverPill.style.transform =
          "translate3d(" + (linkRect.left - navRect.left) + "px, -50%, 0)";
        navHoverPill.style.opacity = "1";
      });
    });

    siteNav.addEventListener("mouseleave", function () {
      navHoverPill.style.opacity = "0";
    });
  }

  function setDropdown(open) {
    if (!dropdown || !dropdownBtn) return;
    dropdown.classList.toggle("is-open", open);
    dropdownBtn.setAttribute("aria-expanded", String(open));
  }

  if (dropdownBtn) {
    dropdownBtn.addEventListener("click", function (e) {
      e.stopPropagation();
      setDropdown(!dropdown.classList.contains("is-open"));
    });
  }

  document.addEventListener("click", function (e) {
    if (dropdown && !dropdown.contains(e.target)) {
      setDropdown(false);
    }
  });

  function setDrawer(open) {
    if (!menuToggle || !mobileDrawer) return;
    mobileDrawer.classList.toggle("is-open", open);
    menuToggle.setAttribute("aria-expanded", String(open));
    mobileDrawer.setAttribute("aria-hidden", String(!open));
    document.body.style.overflow = open ? "hidden" : "";
  }

  if (menuToggle) {
    menuToggle.addEventListener("click", function () {
      setDrawer(!mobileDrawer.classList.contains("is-open"));
    });
  }

  if (mobileBackdrop) {
    mobileBackdrop.addEventListener("click", function () {
      setDrawer(false);
    });
  }

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") {
      setDropdown(false);
      setDrawer(false);
    }
  });

  /* ========================================================================
     3. Magnetic Cursor Pull on Key Interactive Elements
     ======================================================================== */
  if (DESKTOP_POINTER && !REDUCED_MOTION) {
    var magnetics = document.querySelectorAll("[data-magnetic]");
    magnetics.forEach(function (el) {
      var strength = parseFloat(el.getAttribute("data-magnetic")) || 0.22;
      el.addEventListener(
        "pointermove",
        function (e) {
          var rect = el.getBoundingClientRect();
          var relX = e.clientX - (rect.left + rect.width / 2);
          var relY = e.clientY - (rect.top + rect.height / 2);
          el.style.transition = "transform 0.14s ease-out";
          el.style.transform =
            "translate3d(" +
            (relX * strength).toFixed(2) +
            "px, " +
            (relY * strength).toFixed(2) +
            "px, 0)";
        },
        { passive: true }
      );

      el.addEventListener("pointerleave", function () {
        el.style.transition = "transform 0.55s cubic-bezier(0.16, 1, 0.3, 1)";
        el.style.transform = "";
      });
    });
  }

  /* ========================================================================
     4. Physics-Interpolated 3D Perspective Tilt + Specular Sheen on Cards
        (On-demand rAF loop: stops immediately once card settles to rest)
     ======================================================================== */
  if (DESKTOP_POINTER && !REDUCED_MOTION) {
    allCards.forEach(function (card) {
      var curRx = 0;
      var curRy = 0;
      var curTy = 0;
      var targetRx = 0;
      var targetRy = 0;
      var targetTy = 0;
      var raf = null;

      function tick() {
        curRx += (targetRx - curRx) * 0.14;
        curRy += (targetRy - curRy) * 0.14;
        curTy += (targetTy - curTy) * 0.14;

        var settled =
          Math.abs(targetRx - curRx) < 0.015 &&
          Math.abs(targetRy - curRy) < 0.015 &&
          Math.abs(targetTy - curTy) < 0.02;

        if (settled && targetRx === 0 && targetRy === 0 && targetTy === 0) {
          card.style.transform = "";
          raf = null;
          return;
        }

        card.style.transform =
          "translate3d(0, " +
          curTy.toFixed(2) +
          "px, 0) rotateX(" +
          curRx.toFixed(2) +
          "deg) rotateY(" +
          curRy.toFixed(2) +
          "deg)";

        raf = window.requestAnimationFrame(tick);
      }

      card.addEventListener(
        "pointermove",
        function (e) {
          if (card.classList.contains("is-revealed")) {
            card.classList.remove("is-revealed");
          }
          var rect = card.getBoundingClientRect();
          var px = (e.clientX - rect.left) / rect.width;
          var py = (e.clientY - rect.top) / rect.height;

          card.style.setProperty("--glare-x", (px * 100).toFixed(1) + "%");
          card.style.setProperty("--glare-y", (py * 100).toFixed(1) + "%");

          targetRx = (0.5 - py) * 5.2;
          targetRy = (px - 0.5) * 6.0;
          targetTy = -5;

          if (!raf) raf = window.requestAnimationFrame(tick);
        },
        { passive: true }
      );

      card.addEventListener("pointerleave", function () {
        targetRx = 0;
        targetRy = 0;
        targetTy = 0;
        if (!raf) raf = window.requestAnimationFrame(tick);
      });
    });
  }

  /* ========================================================================
     5. Scroll Progress, Sticky Header, Subtle Hero Parallax & Back-to-Top
     ======================================================================== */
  var scrollTicking = false;

  function updateScrollUI() {
    scrollTicking = false;
    var scrollTop =
      window.pageYOffset || document.documentElement.scrollTop || 0;
    var docHeight = Math.max(
      document.documentElement.scrollHeight - window.innerHeight,
      1
    );
    var ratio = Math.min(Math.max(scrollTop / docHeight, 0), 1);

    if (header) {
      header.classList.toggle("is-scrolled", scrollTop > 14);
    }
    if (progressBar) {
      progressBar.style.transform = "scaleX(" + ratio.toFixed(4) + ")";
    }
    if (heroInner && !REDUCED_MOTION && scrollTop < 600) {
      heroInner.style.transform =
        "translate3d(0, " + (scrollTop * 0.14).toFixed(1) + "px, 0)";
      heroInner.style.opacity = String(Math.max(1 - scrollTop / 520, 0.25));
    }
    if (backToTopBtn) {
      backToTopBtn.classList.toggle("is-visible", scrollTop > 340);
    }
    if (backToTopFill) {
      backToTopFill.style.strokeDashoffset = (
        RING_CIRCUMFERENCE *
        (1 - ratio)
      ).toFixed(2);
    }
  }

  window.addEventListener(
    "scroll",
    function () {
      if (!scrollTicking) {
        scrollTicking = true;
        window.requestAnimationFrame(updateScrollUI);
      }
    },
    { passive: true }
  );

  if (backToTopBtn) {
    backToTopBtn.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  /* ========================================================================
     6. Category Filter Pill + True FLIP Layout Morphing + Pagination
     ======================================================================== */
  function moveFilterIndicator(activeTab) {
    if (!filterIndicator || !filterTabsContainer || !activeTab) return;
    filterIndicator.style.width = activeTab.offsetWidth + "px";
    filterIndicator.style.transform =
      "translate3d(" + (activeTab.offsetLeft - 5) + "px, 0, 0)";
    filterIndicator.style.opacity = "1";
  }

  function getFilteredCards() {
    if (state.category === "all") return allCards;
    return allCards.filter(function (card) {
      return (
        (card.getAttribute("data-category") || "").toLowerCase() ===
        state.category
      );
    });
  }

  function render(opts) {
    var options = opts || {};
    var animateFlip = Boolean(options.flip) && !REDUCED_MOTION;
    var shouldScroll = Boolean(options.scroll);

    // FIRST: capture current rects of currently visible cards
    var firstRects = new Map();
    if (animateFlip) {
      allCards.forEach(function (card) {
        if (!card.classList.contains("is-hidden")) {
          card.style.transform = "";
          firstRects.set(card, card.getBoundingClientRect());
        }
      });
    }

    var filtered = getFilteredCards();
    var total = filtered.length;
    var totalPages = Math.max(Math.ceil(total / PER_PAGE), 1);

    if (state.page > totalPages) state.page = totalPages;
    if (state.page < 1) state.page = 1;

    var start = (state.page - 1) * PER_PAGE;
    var end = start + PER_PAGE;
    var pageItems = filtered.slice(start, end);
    var visibleSet = new Set(pageItems);
    var isSolo = pageItems.length === 1;

    var enteringIndex = 0;
    allCards.forEach(function (card) {
      var show = visibleSet.has(card);
      var wasVisible = firstRects.has(card);

      card.classList.toggle("is-hidden", !show);
      card.classList.toggle("post-card--solo", show && isSolo);
      card.classList.remove("is-awaiting-reveal");
      card.classList.remove("is-revealed");

      if (show && !wasVisible && state.initialized && !REDUCED_MOTION) {
        card.style.setProperty("--stagger", enteringIndex * 55 + "ms");
        void card.offsetWidth;
        card.classList.add("is-revealed");
        enteringIndex += 1;
      }
    });

    // LAST -> INVERT -> PLAY for cards that stayed visible
    if (animateFlip) {
      pageItems.forEach(function (card) {
        var first = firstRects.get(card);
        if (!first) return;
        var last = card.getBoundingClientRect();
        if (Math.abs(first.width - last.width) > 40) return;
        var dx = first.left - last.left;
        var dy = first.top - last.top;
        if (Math.abs(dx) < 1 && Math.abs(dy) < 1) return;

        card.style.transition = "none";
        card.style.transform = "translate3d(" + dx + "px, " + dy + "px, 0)";
        void card.offsetWidth;
        card.style.transition =
          "transform 0.52s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.4s cubic-bezier(0.16, 1, 0.3, 1), border-color 0.35s ease";
        card.style.transform = "translate3d(0, 0, 0)";

        setTimeout(function () {
          card.style.transition = "";
          card.style.transform = "";
        }, 540);
      });
    }

    // Update meta text
    if (postsMeta) {
      var showFrom = total === 0 ? 0 : start + 1;
      var showTo = Math.min(end, total);
      postsMeta.textContent =
        "第 " + showFrom + "–" + showTo + " 篇 · 共 " + total + " 篇";
    }

    // Update pagination
    if (paginationEl && pageNumbersEl && prevBtn && nextBtn) {
      paginationEl.classList.toggle("is-hidden", totalPages <= 1);
      prevBtn.disabled = state.page <= 1;
      nextBtn.disabled = state.page >= totalPages;

      pageNumbersEl.innerHTML = "";
      for (var p = 1; p <= totalPages; p++) {
        (function (pageNum) {
          var btn = document.createElement("button");
          btn.type = "button";
          btn.className =
            "page-btn" + (pageNum === state.page ? " is-current" : "");
          btn.textContent = String(pageNum);
          btn.setAttribute("aria-label", "第 " + pageNum + " 页");
          if (pageNum === state.page) {
            btn.setAttribute("aria-current", "page");
          }
          btn.addEventListener("click", function () {
            if (state.page !== pageNum) {
              state.page = pageNum;
              render({ flip: false, scroll: true });
            }
          });
          pageNumbersEl.appendChild(btn);
        })(p);
      }
    }

    if (shouldScroll && postsGrid) {
      var top = postsGrid.getBoundingClientRect().top + window.pageYOffset - 135;
      window.scrollTo({ top: Math.max(top, 0), behavior: "smooth" });
    }
  }

  function selectCategory(cat, shouldScroll) {
    var changed = cat !== state.category;
    state.category = cat;
    state.page = 1;

    var activeTab = null;
    filterTabs.forEach(function (tab) {
      var isMatch = tab.getAttribute("data-filter") === cat;
      tab.classList.toggle("is-active", isMatch);
      tab.setAttribute("aria-selected", String(isMatch));
      if (isMatch) activeTab = tab;
    });

    moveFilterIndicator(activeTab);
    render({ flip: state.initialized && changed, scroll: Boolean(shouldScroll) });
  }

  filterTabs.forEach(function (tab) {
    tab.addEventListener("click", function () {
      var cat = tab.getAttribute("data-filter") || "all";
      if (cat !== state.category) {
        selectCategory(cat, false);
      }
    });
  });

  // Clicking a card's category badge jumps straight to that category
  document.addEventListener("click", function (e) {
    var badge = e.target.closest(".badge[data-filter-target]");
    if (!badge) return;
    e.preventDefault();
    var targetCat = badge.getAttribute("data-filter-target");
    if (targetCat) {
      selectCategory(targetCat, true);
    }
  });

  if (prevBtn) {
    prevBtn.addEventListener("click", function () {
      if (state.page > 1) {
        state.page -= 1;
        render({ flip: false, scroll: true });
      }
    });
  }

  if (nextBtn) {
    nextBtn.addEventListener("click", function () {
      var totalPages = Math.ceil(getFilteredCards().length / PER_PAGE);
      if (state.page < totalPages) {
        state.page += 1;
        render({ flip: false, scroll: true });
      }
    });
  }

  /* ========================================================================
     7. Initial Scroll-Triggered Reveal (IntersectionObserver)
     ======================================================================== */
  function setupInitialScrollReveal() {
    if (REDUCED_MOTION || !("IntersectionObserver" in window)) return;
    var visibleCards = allCards.filter(function (c) {
      return !c.classList.contains("is-hidden");
    });

    visibleCards.forEach(function (card) {
      card.classList.add("is-awaiting-reveal");
    });

    var revealBatch = 0;
    var cardObs = new IntersectionObserver(
      function (entries, observer) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          var el = entry.target;
          el.style.setProperty("--stagger", (revealBatch % 2) * 90 + "ms");
          revealBatch += 1;
          el.classList.remove("is-awaiting-reveal");
          el.classList.add("is-revealed");
          observer.unobserve(el);
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -30px 0px" }
    );

    visibleCards.forEach(function (card) {
      cardObs.observe(card);
    });
  }

  // Release .is-revealed after cardReveal finishes so inline 3D tilt & FLIP transforms are never overridden
  allCards.forEach(function (card) {
    card.addEventListener("animationend", function (e) {
      if (e.animationName === "cardReveal") {
        card.classList.remove("is-revealed");
        card.style.removeProperty("--stagger");
      }
    });
  });

  /* ========================================================================
     8. Initialize
     ======================================================================== */
  window.addEventListener("resize", function () {
    var activeTab = filterTabsContainer
      ? filterTabsContainer.querySelector(".filter-tab.is-active")
      : null;
    moveFilterIndicator(activeTab);
  });

  updateScrollUI();
  selectCategory("all", false);
  setupInitialScrollReveal();
  state.initialized = true;
})();
