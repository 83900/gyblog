/* ==========================================================================
   俗人的博客 — About Page Kinetic Engine v4
   Interactive Ink-Mesh Canvas + Physics 3D Tilt Cards + Scroll Reveal
   Zero server load · Auto-pauses offscreen
   ========================================================================== */
(function () {
  "use strict";

  var REDUCED_MOTION =
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var DESKTOP_POINTER =
    window.matchMedia &&
    window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  /* 1. Kinetic Ink-Mesh Canvas (same calm architectural language as homepage) */
  (function initAboutCanvas() {
    var hero = document.getElementById("about-hero");
    var canvas = document.getElementById("about-canvas");
    if (!hero || !canvas || REDUCED_MOTION) return;
    var ctx = canvas.getContext("2d");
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
      var compact = width < 720;
      var cols = compact ? 6 : 10;
      var rows = compact ? 3 : 4;
      var padX = width * 0.06;
      var padY = height * 0.14;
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
            phase: (c * 0.75 + r * 1.1) % (Math.PI * 2),
            accent: (r * cols + c) % 9 === 3,
            radius: (r * cols + c) % 9 === 3 ? 2.3 : 1.5
          });
        }
      }
    }

    function resize() {
      var rect = hero.getBoundingClientRect();
      width = Math.max(rect.width, 300);
      height = Math.max(rect.height, 220);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      buildNodes();
    }

    function frame() {
      if (!isVisible || document.hidden) {
        rafId = null;
        return;
      }
      time += 0.0075;
      ctx.clearRect(0, 0, width, height);

      var linkDist = width < 720 ? 115 : 145;
      var i, j, a, b, dx, dy, dist;

      for (i = 0; i < nodes.length; i++) {
        a = nodes[i];
        var tx = a.ox + Math.cos(time + a.phase) * 6;
        var ty = a.oy + Math.sin(time * 0.85 + a.phase) * 5;
        if (pointer.active) {
          dx = a.x - pointer.x;
          dy = a.y - pointer.y;
          dist = Math.sqrt(dx * dx + dy * dy) || 1;
          if (dist < 180) {
            var f = (1 - dist / 180) * 24;
            tx += (dx / dist) * f;
            ty += (dy / dist) * f;
          }
        }
        a.vx = (a.vx + (tx - a.x) * 0.085) * 0.8;
        a.vy = (a.vy + (ty - a.y) * 0.085) * 0.8;
        a.x += a.vx;
        a.y += a.vy;
      }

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
        if (pointer.active) {
          dx = a.x - pointer.x;
          dy = a.y - pointer.y;
          dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 160) {
            var pAlpha = (1 - dist / 160) * 0.26;
            ctx.strokeStyle = "rgba(200, 75, 49, " + pAlpha.toFixed(3) + ")";
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(pointer.x, pointer.y);
            ctx.stroke();
          }
        }
      }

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
      hero.addEventListener(
        "pointermove",
        function (e) {
          var rect = hero.getBoundingClientRect();
          pointer.x = e.clientX - rect.left;
          pointer.y = e.clientY - rect.top;
          pointer.active = true;
        },
        { passive: true }
      );
      hero.addEventListener("pointerleave", function () {
        pointer.active = false;
      });
    }

    if ("IntersectionObserver" in window) {
      new IntersectionObserver(
        function (entries) {
          isVisible = entries[0].isIntersecting;
          if (isVisible) start();
        },
        { threshold: 0.01 }
      ).observe(hero);
    }

    document.addEventListener("visibilitychange", function () {
      if (!document.hidden) start();
    });

    var timer = null;
    window.addEventListener("resize", function () {
      clearTimeout(timer);
      timer = setTimeout(resize, 120);
    });

    resize();
    start();
  })();

  /* 2. Bento Cards Scroll Reveal + Physics 3D Tilt + Specular Sheen */
  var cards = Array.prototype.slice.call(document.querySelectorAll(".bento-card"));

  if (!REDUCED_MOTION && "IntersectionObserver" in window && cards.length) {
    cards.forEach(function (card, idx) {
      card.classList.add("is-awaiting");
      card.style.setProperty("--delay", idx * 75 + "ms");
      card.addEventListener("animationend", function (e) {
        if (e.animationName === "aboutCardIn") {
          card.classList.remove("is-shown");
          card.style.removeProperty("--delay");
        }
      });
    });

    var obs = new IntersectionObserver(
      function (entries, observer) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          entry.target.classList.remove("is-awaiting");
          entry.target.classList.add("is-shown");
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.08 }
    );
    cards.forEach(function (c) { obs.observe(c); });
  }

  if (DESKTOP_POINTER && !REDUCED_MOTION) {
    cards.forEach(function (card) {
      var rx = 0, ry = 0, ty = 0;
      var trx = 0, try_ = 0, tty = 0;
      var raf = null;

      function tick() {
        rx += (trx - rx) * 0.14;
        ry += (try_ - ry) * 0.14;
        ty += (tty - ty) * 0.14;
        if (
          Math.abs(trx - rx) < 0.015 &&
          Math.abs(try_ - ry) < 0.015 &&
          Math.abs(tty - ty) < 0.02 &&
          trx === 0 && try_ === 0 && tty === 0
        ) {
          card.style.transform = "";
          raf = null;
          return;
        }
        card.style.transform =
          "translate3d(0," + ty.toFixed(2) + "px,0) rotateX(" + rx.toFixed(2) + "deg) rotateY(" + ry.toFixed(2) + "deg)";
        raf = window.requestAnimationFrame(tick);
      }

      card.addEventListener(
        "pointermove",
        function (e) {
          if (card.classList.contains("is-shown")) card.classList.remove("is-shown");
          var rect = card.getBoundingClientRect();
          var px = (e.clientX - rect.left) / rect.width;
          var py = (e.clientY - rect.top) / rect.height;
          card.style.setProperty("--glare-x", (px * 100).toFixed(1) + "%");
          card.style.setProperty("--glare-y", (py * 100).toFixed(1) + "%");
          trx = (0.5 - py) * 4.4;
          try_ = (px - 0.5) * 5.0;
          tty = -4;
          if (!raf) raf = window.requestAnimationFrame(tick);
        },
        { passive: true }
      );

      card.addEventListener("pointerleave", function () {
        trx = 0;
        try_ = 0;
        tty = 0;
        if (!raf) raf = window.requestAnimationFrame(tick);
      });
    });
  }

  /* 3. Lightbox Trigger for Photo Print Frame */
  var photoFrame = document.getElementById("about-photo-frame");
  if (photoFrame) {
    var img = photoFrame.querySelector("img");
    if (img) {
      var lb = document.querySelector(".lightbox");
      if (!lb) {
        lb = document.createElement("div");
        lb.className = "lightbox";
        lb.setAttribute("role", "dialog");
        lb.setAttribute("aria-modal", "true");
        lb.setAttribute("aria-label", "图片放大预览");
        var lbImg = document.createElement("img");
        lb.appendChild(lbImg);
        document.body.appendChild(lb);
        lb.addEventListener("click", function () { lb.classList.remove("is-open"); });
        document.addEventListener("keydown", function (e) {
          if (e.key === "Escape") lb.classList.remove("is-open");
        });
      }
      photoFrame.addEventListener("click", function () {
        var target = lb.querySelector("img");
        if (target) {
          target.src = img.currentSrc || img.src;
          target.alt = img.alt || "";
        }
        lb.classList.add("is-open");
      });
    }
  }
})();
