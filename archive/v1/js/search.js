(() => {
  const layer = document.querySelector("[data-search-layer]");
  if (!layer) return;
  const input = layer.querySelector("[data-search-input]");
  const results = layer.querySelector("[data-search-results]");
  const triggers = [...document.querySelectorAll("[data-search-open]")];
  let documents = null;
  let previousFocus = null;

  const normalized = (value) => String(value).toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "");

  function ranked(query) {
    const terms = normalized(query).trim().split(/\s+/).filter(Boolean);
    if (!terms.length) {
      const featured = ["/archive/v1/work/", "/archive/v1/journal/", "/archive/v1/photos/", "/archive/v1/me/"];
      return featured.map((url) => documents.find((item) => item.url === url)).filter(Boolean);
    }
    return documents.map((item) => {
      const title = normalized(item.title);
      const summary = normalized(item.summary);
      const body = normalized(item.text);
      const score = terms.reduce((total, term) => total + (title.includes(term) ? 8 : 0) + (summary.includes(term) ? 4 : 0) + (body.includes(term) ? 1 : 0), 0);
      return { item, score };
    }).filter(({ score }) => score > 0).sort((a, b) => b.score - a.score).slice(0, 8).map(({ item }) => item);
  }

  function render() {
    results.replaceChildren();
    if (!documents) return;
    const query = input.value.trim();
    const items = ranked(query);
    const label = document.createElement("p");
    label.className = "search-results-title";
    label.textContent = query ? `${items.length} ${items.length === 1 ? "result" : "results"}` : "Start here";
    results.append(label);
    if (!items.length) {
      const empty = document.createElement("p");
      empty.className = "search-empty";
      empty.textContent = "No matching pages. Try another word.";
      results.append(empty);
      return;
    }
    for (const item of items) {
      const link = document.createElement("a");
      link.className = "search-result";
      link.href = item.url;
      const room = document.createElement("span");
      room.className = "search-result-room";
      room.textContent = item.room;
      const title = document.createElement("span");
      title.className = "search-result-title";
      title.textContent = item.title;
      const summary = document.createElement("span");
      summary.className = "search-result-summary";
      summary.textContent = item.summary;
      link.append(room, title, summary);
      results.append(link);
    }
  }

  async function open(event) {
    previousFocus = event.currentTarget;
    const menu = document.querySelector("[data-menu-panel]");
    if (menu && !menu.hidden) {
      menu.querySelector("[data-menu-close]")?.click();
      previousFocus = document.querySelector(".site-header [data-search-open]");
    }
    layer.hidden = false;
    document.body.classList.add("search-open");
    input.focus();
    if (!documents) {
      results.textContent = "Loading site pages...";
      try {
        const response = await fetch("/archive/v1/assets/search-index.json");
        if (!response.ok) throw new Error("Search index unavailable");
        documents = await response.json();
      } catch {
        results.textContent = "Search is unavailable right now. Please try again later.";
        return;
      }
    }
    render();
  }

  function close() {
    if (layer.hidden) return;
    layer.hidden = true;
    document.body.classList.remove("search-open");
    input.value = "";
    if (previousFocus?.isConnected) previousFocus.focus();
  }

  for (const trigger of triggers) trigger.addEventListener("click", open);
  for (const trigger of layer.querySelectorAll("[data-search-close]")) trigger.addEventListener("click", close);
  input.addEventListener("input", render);
  layer.addEventListener("keydown", (event) => {
    if (event.key === "Escape") { event.preventDefault(); close(); return; }
    if (event.key === "Enter" && document.activeElement === input) {
      const first = results.querySelector(".search-result");
      if (first) { event.preventDefault(); first.click(); }
    }
    if (event.key !== "Tab") return;
    const focusable = [...layer.querySelectorAll("button, input, a[href]")].filter((node) => node.getClientRects().length);
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
  });
})();
