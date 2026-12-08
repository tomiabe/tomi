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

  function follow(action) {
    if (action.startsWith("navigate:")) {
      const path = routes[action.slice(9)];
      if (path !== undefined) location.assign(base + path);
      return;
    }
    if (action.startsWith("scroll-to:")) {
      document.querySelector(action.slice(10))?.scrollIntoView({ behavior: "smooth" });
      return;
    }
    if (action.startsWith("url:")) location.assign(action.slice(4));
  }

  document.addEventListener("click", (event) => {
    const control = event.target.closest('[data-doop-on="click"][data-doop-action]');
    if (!control || control.hasAttribute("disabled")) return;
    event.preventDefault();
    follow(control.getAttribute("data-doop-action"));
  });

  if (document.body.dataset.v9Page.startsWith("photos/view/")) {
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") location.assign(base + "photos/");
      const selector = event.key === "ArrowLeft" ? ".v-prev[data-doop-action]" : event.key === "ArrowRight" ? ".v-next[data-doop-action]" : null;
      if (selector) {
        const control = document.querySelector(selector);
        if (control && !control.hasAttribute("disabled")) follow(control.getAttribute("data-doop-action"));
      }
    });
  }
})();
