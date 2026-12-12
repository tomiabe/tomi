(() => {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  const root = document.documentElement;

  const lenis =
    window.Lenis && !reduce.matches
      ? new window.Lenis({ autoRaf: true, anchors: true })
      : null;

  let leaving = false;

  window.addEventListener("pageshow", (event) => {
    if (!event.persisted) return;
    leaving = false;
    root.classList.remove("is-leaving");
  });

  function go(href) {
    if (leaving) return;
    if (reduce.matches) {
      location.assign(href);
      return;
    }
    leaving = true;
    root.classList.add("is-leaving");
    window.setTimeout(() => location.assign(href), 170);
  }

  function isInternal(href) {
    if (!href || href.startsWith("#")) return false;
    if (/^(mailto:|tel:|javascript:)/i.test(href)) return false;
    const url = new URL(href, location.href);
    return url.origin === location.origin;
  }

  document.addEventListener("click", (event) => {
    const link = event.target.closest("a[href]");
    if (!link) return;
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (link.target === "_blank" || link.hasAttribute("download")) return;
    const href = link.getAttribute("href");
    if (!isInternal(href)) return;
    const url = new URL(href, location.href);
    if (url.pathname === location.pathname && url.hash) return;
    event.preventDefault();
    go(url.pathname + url.search + url.hash);
  });

  if (!reduce.matches) {
    root.classList.add("is-entering");
    window.setTimeout(() => root.classList.remove("is-entering"), 420);
  }

  const sections = [...document.querySelectorAll("main > section")].slice(1);
  if (!reduce.matches && sections.length) {
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.classList.add("is-revealed");
          io.unobserve(entry.target);
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
    );
    for (const section of sections) {
      section.classList.add("reveal");
      io.observe(section);
    }
  }

  const panel = document.querySelector("[data-menu-panel]");
  const toggle = document.querySelector("[data-menu-toggle]");

  if (panel && toggle) {
    const close = panel.querySelector("[data-menu-close]");
    let previous = null;

    const open = () => {
      previous = document.activeElement;
      panel.hidden = false;
      document.body.classList.add("menu-open");
      toggle.setAttribute("aria-expanded", "true");
      if (lenis) lenis.stop();
      close.focus();
    };

    const closeMenu = (restore = true) => {
      if (panel.hidden) return;
      panel.hidden = true;
      document.body.classList.remove("menu-open");
      toggle.setAttribute("aria-expanded", "false");
      if (lenis) lenis.start();
      if (restore && previous) previous.focus();
    };

    toggle.addEventListener("click", open);
    close.addEventListener("click", () => closeMenu());

    panel.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        closeMenu();
        return;
      }
      if (event.key !== "Tab") return;
      const focusable = [...panel.querySelectorAll("a[href], button:not([disabled])")];
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    });

    panel.addEventListener("click", (event) => {
      const link = event.target.closest("a[href]");
      if (link) closeMenu(false);
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth > 700) closeMenu(false);
    });
  }

  if (document.body.classList.contains("page-viewer")) {
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        go("/archive/v1/photos/");
        return;
      }
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
      const control = document.querySelector(
        event.key === "ArrowLeft" ? "[data-viewer-prev]" : "[data-viewer-next]"
      );
      if (!control || control.hasAttribute("aria-disabled")) return;
      event.preventDefault();
      go(control.getAttribute("href"));
    });
  }
})();
