(() => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const prefersReduce = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;
  const mqDesktop = window.matchMedia("(min-width:900px)");

  function track(event, params = {}) {
    try {
      if (window.plausible) window.plausible(event, { props: params });
      if (window.gtag) window.gtag("event", event, params);
    } catch (_) {}
  }

  function onScrollHeader() {
    if (window.scrollY > 8) {
      document.documentElement.classList.add("scrolled");
    } else {
      document.documentElement.classList.remove("scrolled");
    }
  }
  window.addEventListener("scroll", onScrollHeader, { passive: true });
  onScrollHeader();

  (function mobileNav() {
    const nav = document.querySelector("[data-nav]");
    const toggle = document.querySelector(".nav-toggle");
    const mqDesktop = window.matchMedia("(min-width:900px)");
    const prefersReduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (!nav || !toggle) return;

    const isDesktop = () => mqDesktop.matches;

    const openMenu = () => {
      if (isDesktop()) return;
      nav.classList.remove("closing");
      nav.classList.add("open");
      toggle.classList.add("is-open");
      toggle.setAttribute("aria-expanded", "true");
      toggle.setAttribute("aria-label", "Закрити меню");

      if (!prefersReduce) {
        const items = nav.querySelectorAll("a");
        items.forEach((el, i) => {
          el.style.opacity = "0";
          el.style.transform = "translateY(4px)";
          el.style.transitionDelay = `${i * 40}ms`;
          requestAnimationFrame(() => {
            el.style.opacity = "1";
            el.style.transform = "none";
          });
        });
      }
      nav.querySelector("a")?.focus();
    };

    const finishClose = () => {
      nav.classList.remove("closing", "open");
      toggle.classList.remove("is-open");
      toggle.setAttribute("aria-expanded", "false");
      toggle.setAttribute("aria-label", "Відкрити меню");
    };

    const closeMenu = () => {
      if (!nav.classList.contains("open")) {
        finishClose();
        return;
      }
      const animName = getComputedStyle(nav).animationName || "";
      if (!prefersReduce && !isDesktop() && /dropdown/i.test(animName)) {
        nav.classList.add("closing");
        nav.addEventListener(
          "animationend",
          function onEnd() {
            nav.removeEventListener("animationend", onEnd);
            finishClose();
          },
          { once: true },
        );
      } else {
        finishClose();
      }
    };

    toggle.addEventListener("click", (e) => {
      e.stopPropagation();
      if (isDesktop()) return;
      nav.classList.contains("open") ? closeMenu() : openMenu();
    });

    nav.addEventListener("click", (e) => {
      const link = e.target instanceof Element ? e.target.closest("a") : null;
      if (link) closeMenu();
    });

    window.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeMenu();
    });

    document.addEventListener("click", (e) => {
      if (isDesktop()) return;
      const target = e.target;
      const clickOnToggle =
        target instanceof Element && toggle.contains(target);
      const clickInNav = target instanceof Element && nav.contains(target);
      if (!clickOnToggle && !clickInNav && nav.classList.contains("open")) {
        closeMenu();
      }
    });

    mqDesktop.addEventListener?.("change", () => {
      if (isDesktop()) closeMenu();
    });
    if (isDesktop()) closeMenu();
  })();

  (function reveal() {
    [
      "#dfm .section-head",
      "#dfm .dfm-grid .card",
      "#dfm .dfm-cta .btn",

      "#calc .section-head",
      "#calc .calc-box",

      "#equipment .section-head",
      "#equipment .equip-filters .chip",
      "#equipment .equip-grid .equip",

      "#clients .section-head",
      "#clients .logos .logo",
      "#clients .quotes blockquote",

      "#rfq .section-head",
      "#rfq .form",

      "#cases .section-head",
      "#cases .cases-track .case",

      "#materials .section-head",
      "#materials .data-table",
      "#materials .data-table tbody tr",
    ].forEach((sel) => {
      document
        .querySelectorAll(sel)
        .forEach((el) => el.classList.add("reveal"));
    });

    const els = Array.from(document.querySelectorAll(".reveal"));
    if (!els.length) return;

    if (!("IntersectionObserver" in window)) {
      els.forEach((el) => el.classList.add("visible"));
      return;
    }

    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.classList.add("visible");
            io.unobserve(e.target);
          }
        }
      },
      { threshold: 0.2 },
    );

    els.forEach((el, i) => {
      el.style.transitionDelay = `${Math.min(i * 60, 420)}ms`;
      io.observe(el);
    });
  })();

  (function tilt() {
    const tiltHost = $("[data-tilt]") || $(".tilt-layer");
    if (!tiltHost) return;

    let raf = null,
      targetRX = 0,
      targetRY = 0,
      rx = 0,
      ry = 0,
      rect = null;

    const onMove = (e) => {
      if (!rect) return;
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      targetRY = x * 6;
      targetRX = -y * 6;
    };
    const onLeave = () => {
      targetRX = 0;
      targetRY = 0;
    };

    const animate = () => {
      rx += (targetRX - rx) * 0.12;
      ry += (targetRY - ry) * 0.12;
      tiltHost.style.transform = `rotateX(${rx}deg) rotateY(${ry}deg)`;
      raf = requestAnimationFrame(animate);
    };

    function start() {
      if (prefersReduce || !mqDesktop.matches) return;
      rect = tiltHost.getBoundingClientRect();
      window.addEventListener("resize", () => {
        rect = tiltHost.getBoundingClientRect();
      });
      tiltHost.addEventListener("pointermove", onMove);
      tiltHost.addEventListener("pointerleave", onLeave);
      if (!raf) animate();
    }
    function stop() {
      cancelAnimationFrame(raf);
      raf = null;
      tiltHost.style.transform = "";
      tiltHost.removeEventListener("pointermove", onMove);
      tiltHost.removeEventListener("pointerleave", onLeave);
    }
    mqDesktop.addEventListener?.("change", (e) => {
      e.matches ? start() : stop();
    });
    if (mqDesktop.matches) start();
  })();

  (function railProgress() {
    const sec = document.querySelector("#process");
    const rail = document.querySelector("[data-scroll-rail]");
    if (!sec || !rail) return;

    let raf = null;
    const compute = () => {
      const r = sec.getBoundingClientRect();
      const vh = window.innerHeight;
      const start = vh * 0.15;
      const end = r.height + vh * 0.15;
      const passed = Math.min(Math.max(vh - r.top - start, 0), end);
      const ratio = Math.max(0, Math.min(1, passed / end));
      rail.style.setProperty("--rail-k", ratio.toFixed(4));
    };

    const onScroll = () => {
      if (raf == null)
        raf = requestAnimationFrame(() => {
          raf = null;
          compute();
        });
    };
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", onScroll);
    compute();
  })();

  (function counters() {
    const items = $$("[data-count]");
    if (!items.length || prefersReduce) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries)
          if (e.isIntersecting) {
            io.unobserve(e.target);
            const el = e.target;
            const goal = parseInt(el.getAttribute("data-count") || "0", 10);
            const suffix = el.getAttribute("data-suffix") || "";
            const t0 = performance.now(),
              dur = 900;
            const tick = (t) => {
              const k = Math.min(1, (t - t0) / dur);
              const v = Math.round(goal * (0.5 - Math.cos(Math.PI * k) / 2));
              el.textContent = `${v}${suffix}`;
              if (k < 1) requestAnimationFrame(tick);
            };
            requestAnimationFrame(tick);
          }
      },
      { threshold: 0.6 },
    );
    items.forEach((el) => io.observe(el));
  })();

  (function buttons() {
    document.addEventListener(
      "pointermove",
      (e) => {
        const btn =
          e.target instanceof Element ? e.target.closest(".btn") : null;
        if (!btn) return;
        const r = btn.getBoundingClientRect();
        const x = ((e.clientX - r.left) / r.width) * 100;
        const y = ((e.clientY - r.top) / r.height) * 100;
        btn.style.setProperty("--mx", `${x}%`);
        btn.style.setProperty("--my", `${y}%`);
      },
      { passive: true },
    );

    $$(".btn").forEach((btn) => {
      btn.addEventListener("pointerdown", () => {
        if (!prefersReduce) btn.classList.add("is-pressing");
      });
      const release = () => btn.classList.remove("is-pressing");
      btn.addEventListener("pointerup", release);
      btn.addEventListener("pointercancel", release);
      btn.addEventListener("pointerleave", () => {
        release();
        btn.style.removeProperty("--mx");
        btn.style.removeProperty("--my");
      });
    });
  })();

  (function rfqForm() {
    const rfq = document.querySelector("[data-rfq]");
    if (!rfq) return;

    const filesInput = rfq.querySelector('input[type="file"]');
    const fileList = rfq.querySelector("[data-file-list]");
    const showToast = (msg) => {
      const toast = document.querySelector("[data-toast]");
      if (!toast) return;
      toast.textContent = msg;
      toast.hidden = false;
      setTimeout(() => {
        toast.hidden = true;
        toast.textContent = "";
      }, 4200);
    };

    const ALLOWED_EXT = [
      "pdf",
      "dwg",
      "dxf",
      "step",
      "stp",
      "iges",
      "zip",
      "rar",
      "jpg",
      "png",
    ];
    const MAX_FILE_MB = 20;

    if (filesInput && fileList) {
      filesInput.addEventListener("change", () => {
        fileList.innerHTML = "";
        const files = Array.from(filesInput.files || []);
        files.forEach((f) => {
          const ext = f.name.split(".").pop()?.toLowerCase() || "";
          const okExt = ALLOWED_EXT.includes(ext);
          const okSz = f.size <= MAX_FILE_MB * 1024 * 1024;
          const pill = document.createElement("span");
          pill.className = "file-pill";
          pill.textContent = `${f.name}${!okExt || !okSz ? " (недопустимо)" : ""}`;
          fileList.appendChild(pill);
        });
      });
    }

    rfq.addEventListener("submit", async (e) => {
      e.preventDefault();
      const form = e.currentTarget;
      const fd = new FormData(form);
      if ((fd.get("website") || "").toString().trim() !== "") return;
      const company = fd.get("company") || "Замовнику";
      const endpoint = form.dataset.endpoint;
      const btn = form.querySelector('button[type="submit"]');
      btn?.setAttribute("disabled", "true");

      try {
        const params = new URLSearchParams(window.location.search);
        [
          "utm_source",
          "utm_medium",
          "utm_campaign",
          "utm_term",
          "utm_content",
        ].forEach((k) => {
          if (params.get(k)) fd.append(k, params.get(k));
        });
        fd.append("_submittedAt", new Date().toISOString());

        if (endpoint) {
          const res = await fetch(endpoint, { method: "POST", body: fd });
          if (!res.ok) throw new Error("Помилка відправки форми");
        }

        form.reset();
        fileList && (fileList.innerHTML = "");
        showToast(
          `Дякуємо, ${company}! Ми надішлемо комерційну пропозицію протягом 1–2 роб. днів.`,
        );
        track("rfq_submit_success", {
          qty: (fd.get("qty") || "").toString(),
          type: (fd.get("type") || "").toString(),
        });
      } catch (err) {
        console.error(err);
        showToast(
          "Сталася помилка при відправці. Спробуйте ще раз або напишіть на sales@zavodproject.ua",
        );
      } finally {
        btn?.removeAttribute("disabled");
      }
    });
  })();

  (function injectGalleryCSS() {
    if (document.getElementById("gallery-perf-css")) return;
    const css = `

      .grid-gallery figcaption.plate-inset::before{
        background-image: none;
        filter: none;
        opacity: var(--plate-opacity);
      }
      @media (min-width: 900px){
        .grid-gallery figcaption.plate-inset.is-on::before{
          background-image: var(--plate-url, none);
          background-repeat: repeat;
          background-size: var(--plate-size) var(--plate-size);
          background-position: 50% 50%;
          background-attachment: fixed;
        }
        .grid-gallery .tile{
          content-visibility: auto;
          contain-intrinsic-size: 220px 280px;
        }
      }
      @media (max-width: 899px), (prefers-reduced-motion: reduce){
        .grid-gallery figcaption.plate-inset.is-on::before{
          background-attachment: local;
        }
      }
    `.trim();
    const style = document.createElement("style");
    style.id = "gallery-perf-css";
    style.textContent = css;
    document.head.appendChild(style);
  })();

  (function galleryFixedToggle() {
    const caps = document.querySelectorAll(
      ".grid-gallery figcaption.plate-inset",
    );
    if (!caps.length || !("IntersectionObserver" in window)) return;

    const toggle = (el, on) => el.classList.toggle("is-on", !!on);

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          toggle(e.target, e.isIntersecting && mqDesktop.matches);
        });
      },
      { rootMargin: "200px 0px 200px 0px", threshold: 0.01 },
    );

    caps.forEach((el) => io.observe(el));

    mqDesktop.addEventListener?.("change", () => {
      caps.forEach((el) => {
        const r = el.getBoundingClientRect();
        const near = r.bottom >= -200 && r.top <= window.innerHeight + 200;
        toggle(el, mqDesktop.matches && near);
      });
    });
  })();

  (function yearStamp() {
    const y = document.querySelector("[data-year]");
    if (y) y.textContent = String(new Date().getFullYear());
  })();
})();
