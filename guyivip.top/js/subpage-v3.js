/* ==========================================================================
   俗人的博客 — Shared Subpage Interaction Engine v3
   Pure Vanilla JS · Zero Dependencies · Server-Light
   ========================================================================== */
(function () {
  "use strict";

  var RING_CIRCUMFERENCE = 2 * Math.PI * 21; // 131.95
  var REDUCED_MOTION =
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var DESKTOP_POINTER =
    window.matchMedia &&
    window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  var header = document.getElementById("site-header");
  var progressBar = document.getElementById("scroll-progress-bar");
  var backToTopBtn = document.getElementById("back-to-top");
  var backToTopFill = document.getElementById("back-to-top-fill");

  var siteNav = document.getElementById("site-nav");
  var navHoverPill = document.getElementById("nav-hover-pill");
  var dropdown = document.getElementById("nav-others");
  var dropdownBtn = document.getElementById("nav-others-btn");
  var menuToggle = document.getElementById("menu-toggle");
  var mobileDrawer = document.getElementById("mobile-drawer");
  var mobileBackdrop = document.getElementById("mobile-drawer-backdrop");

  /* ------------------------------------------------------------------------
     1. Nav Hover-Tracking Pill, Dropdown & Mobile Drawer
     ------------------------------------------------------------------------ */
  if (siteNav && navHoverPill && DESKTOP_POINTER) {
    siteNav.querySelectorAll(".nav-link").forEach(function (link) {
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

  /* ------------------------------------------------------------------------
     2. Scroll Progress, Sticky Header & Back-to-Top
     ------------------------------------------------------------------------ */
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

    if (header) header.classList.toggle("is-scrolled", scrollTop > 12);
    if (progressBar) {
      progressBar.style.transform = "scaleX(" + ratio.toFixed(4) + ")";
    }
    if (backToTopBtn) {
      backToTopBtn.classList.toggle("is-visible", scrollTop > 300);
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

  /* ------------------------------------------------------------------------
     3. Magnetic Hover Pull on Key Interactive Elements
     ------------------------------------------------------------------------ */
  if (DESKTOP_POINTER && !REDUCED_MOTION) {
    document.querySelectorAll("[data-magnetic]").forEach(function (el) {
      var strength = parseFloat(el.getAttribute("data-magnetic")) || 0.2;
      el.addEventListener(
        "pointermove",
        function (e) {
          var rect = el.getBoundingClientRect();
          var dx = (e.clientX - (rect.left + rect.width / 2)) * strength;
          var dy = (e.clientY - (rect.top + rect.height / 2)) * strength;
          el.style.transition = "transform 0.14s ease-out";
          el.style.transform =
            "translate3d(" + dx.toFixed(2) + "px, " + dy.toFixed(2) + "px, 0)";
        },
        { passive: true }
      );
      el.addEventListener("pointerleave", function () {
        el.style.transition = "transform 0.55s cubic-bezier(0.16, 1, 0.3, 1)";
        el.style.transform = "";
      });
    });
  }

  /* ------------------------------------------------------------------------
     4. Article Enhancements: Reading Time, Code Copy, Auto Sticky TOC + ScrollSpy
     ------------------------------------------------------------------------ */
  var prose = document.getElementById("article-prose");
  var readingTimeEl = document.getElementById("reading-time");
  var articleLayout = document.getElementById("article-layout");
  var tocAside = document.getElementById("article-toc");
  var tocList = document.getElementById("article-toc-list");

  if (prose) {
    // Reading time based on real character count
    if (readingTimeEl) {
      var text = (prose.textContent || "").replace(/\s+/g, " ").trim();
      var cnChars = (text.match(/[\u4e00-\u9fa5]/g) || []).length;
      var enWords = (text.replace(/[\u4e00-\u9fa5]/g, " ").match(/[A-Za-z0-9_]+/g) || []).length;
      var minutes = Math.max(1, Math.round(cnChars / 380 + enWords / 220));
      readingTimeEl.textContent = "约 " + minutes + " 分钟阅读";
    }

    // One-click copy button on every <pre> and .code-block
    prose.querySelectorAll("pre, .code-block").forEach(function (block) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "code-copy-btn";
      btn.textContent = "复制";
      btn.addEventListener("click", function () {
        var codeEl = block.querySelector("code");
        var codeText = (codeEl ? codeEl.textContent : block.textContent).replace(/复制$|已复制 ✓$/, "").trim();
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(codeText).then(function () {
            btn.textContent = "已复制 ✓";
            btn.classList.add("is-copied");
            setTimeout(function () {
              btn.textContent = "复制";
              btn.classList.remove("is-copied");
            }, 1800);
          });
        }
      });
      block.appendChild(btn);
    });

    // Auto Sticky TOC when article has 3+ section headings (or blockquotes as fallback for news1/news6)
    if (tocAside && tocList && articleLayout) {
      var headings = Array.prototype.slice.call(
        prose.querySelectorAll("h2, h3, .step-title")
      );
      if (headings.length < 3) {
        headings = Array.prototype.slice.call(prose.querySelectorAll("blockquote"));
      }
      if (headings.length >= 3) {
        articleLayout.classList.add("has-toc");
        tocAside.hidden = false;

        var tocLinks = [];
        headings.forEach(function (h, idx) {
          if (!h.id) h.id = "sec-" + (idx + 1);
          var li = document.createElement("li");
          var a = document.createElement("a");
          a.href = "#" + h.id;
          a.className =
            "article-toc__link" +
            (h.tagName === "H3" ? " article-toc__link--sub" : "");
          a.textContent = h.textContent.trim();
          li.appendChild(a);
          tocList.appendChild(li);
          tocLinks.push({ id: h.id, el: h, link: a });
        });

        if ("IntersectionObserver" in window && tocLinks.length) {
          var setActive = function (id) {
            tocLinks.forEach(function (item) {
              item.link.classList.toggle("is-active", item.id === id);
            });
          };
          setActive(tocLinks[0].id);

          var tocObs = new IntersectionObserver(
            function (entries) {
              entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                  setActive(entry.target.id);
                }
              });
            },
            { rootMargin: "-90px 0px -70% 0px", threshold: 0.01 }
          );

          tocLinks.forEach(function (item) {
            tocObs.observe(item.el);
          });
        }
      }
    }
  }

  /* ------------------------------------------------------------------------
     5. Lightweight Image Lightbox (replaces jQuery Fancybox)
     ------------------------------------------------------------------------ */
  var zoomTargets = document.querySelectorAll(
    ".prose img, .about-photo img, .wechat-qr-box img"
  );
  if (zoomTargets.length) {
    var lightbox = document.createElement("div");
    lightbox.className = "lightbox";
    lightbox.setAttribute("role", "dialog");
    lightbox.setAttribute("aria-modal", "true");
    lightbox.setAttribute("aria-label", "图片放大预览");
    var lbImg = document.createElement("img");
    lightbox.appendChild(lbImg);
    document.body.appendChild(lightbox);

    function closeLightbox() {
      lightbox.classList.remove("is-open");
    }

    zoomTargets.forEach(function (img) {
      img.addEventListener("click", function () {
        lbImg.src = img.currentSrc || img.src;
        lbImg.alt = img.alt || "";
        lightbox.classList.add("is-open");
      });
    });

    lightbox.addEventListener("click", closeLightbox);
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") {
        closeLightbox();
        setDropdown(false);
        setDrawer(false);
      }
    });
  } else {
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") {
        setDropdown(false);
        setDrawer(false);
      }
    });
  }

  /* ------------------------------------------------------------------------
     6. Copy-Text Helper (e.g., WeChat ID on contact.html)
     ------------------------------------------------------------------------ */
  document.querySelectorAll("[data-copy-text]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var val = btn.getAttribute("data-copy-text");
      if (!val || !navigator.clipboard) return;
      var orig = btn.textContent;
      navigator.clipboard.writeText(val).then(function () {
        btn.textContent = "已复制 ✓";
        setTimeout(function () {
          btn.textContent = orig;
        }, 1800);
      });
    });
  });

  updateScrollUI();
})();
