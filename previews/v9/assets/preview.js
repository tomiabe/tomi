(() => {
  const base = "/previews/v9/";
  const routes = {
    "P5Q42-5wtP": "",
    "CrWOjw1rqx": "me/",
    "WQvD7mmPwb": "career/",
    "VhM0CcRVNp": "work/",
    "dFJ8O48_5j": "work/ffcc/",
    "e4C16gnWbC": "studio/",
    "vm_3z3e39N": "journal/",
    "NVK-9t76-B": "journal/tracing-my-logo/",
    "WMUChQNrki": "photos/",
    "G9fvoMwFu7": "connect/",
    "fdqW_C9lAt": "photos/view/01/",
    "M3OBvd2k4S": "photos/view/02/",
    "qSBhwzEpaw": "photos/view/03/",
    "xaGIB-0-jP": "photos/view/04/",
    "n6YpVRuHlX": "photos/view/05/",
    "lrSdW029nW": "photos/view/06/",
    "8La_hT5wRF": "photos/view/07/",
    "0_pFLS-_xe": "photos/view/08/",
    "uEdQ0JekwK": "photos/view/09/"
  };
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  const isViewer = document.body.dataset.v9Page.startsWith("photos/view/");

  const lenis =
    window.Lenis && !reduced.matches
      ? new window.Lenis({ autoRaf: true, anchors: true })
      : null;

  let leaving = false;
  window.addEventListener("pageshow", (event) => {
    if (!event.persisted) return;
    leaving = false;
    document.documentElement.classList.remove("v9-leaving");
  });

  function go(path) {
    if (leaving) return;
    if (reduced.matches) {
      location.assign(path);
      return;
    }
    leaving = true;
    document.documentElement.classList.add("v9-leaving");
    window.setTimeout(() => location.assign(path), 170);
  }

  function scrollTo(selector) {
    const target = document.querySelector(selector);
    if (!target) return;
    if (lenis) lenis.scrollTo(target);
    else target.scrollIntoView({ behavior: reduced.matches ? "auto" : "smooth" });
  }

  function follow(action) {
    if (action.startsWith("navigate:")) {
      const path = routes[action.slice(9)];
      if (path !== undefined) go(base + path);
      return;
    }
    if (action.startsWith("scroll-to:")) {
      scrollTo(action.slice(10));
      return;
    }
    if (action.startsWith("url:")) location.assign(action.slice(4));
  }

  document.addEventListener("click", (event) => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const control = event.target.closest('[data-doop-on="click"][data-doop-action]');
    if (!control || control.hasAttribute("disabled")) return;
    event.preventDefault();
    follow(control.getAttribute("data-doop-action"));
  });

  if (isViewer) {
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        go(base + "photos/");
        return;
      }
      const selector =
        event.key === "ArrowLeft"
          ? ".v-prev[data-doop-action]"
          : event.key === "ArrowRight"
            ? ".v-next[data-doop-action]"
            : null;
      if (selector) {
        const control = document.querySelector(selector);
        if (control && !control.hasAttribute("disabled")) follow(control.getAttribute("data-doop-action"));
      }
    });
  }

  if (!reduced.matches) {
    document.documentElement.classList.add("v9-enter");
    window.setTimeout(() => document.documentElement.classList.remove("v9-enter"), 420);

    if (!isViewer) {
      const sections = [...document.querySelectorAll("main > section")].slice(1);
      if (sections.length) {
        const io = new IntersectionObserver(
          (entries) => {
            for (const entry of entries) {
              if (!entry.isIntersecting) continue;
              entry.target.classList.add("v9-revealed");
              io.unobserve(entry.target);
            }
          },
          { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
        );
        for (const section of sections) {
          section.classList.add("v9-reveal");
          io.observe(section);
        }
      }
    }
  }
})();
