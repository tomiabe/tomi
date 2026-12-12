(() => {
  const form = document.querySelector("[data-ask-form]");
  if (!form) return;
  const input = form.querySelector("input");
  const output = document.querySelector("[data-ask-answer]");
  let answers = null;
  const normalize = (value) => String(value).toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  async function load() {
    if (answers) return answers;
    const response = await fetch("/archive/v1/assets/ask-data.json");
    if (!response.ok) throw new Error("Answers unavailable");
    answers = await response.json();
    return answers;
  }

  function match(question, items) {
    const words = normalize(question).match(/[a-z0-9]+/g) || [];
    const ignored = new Set(["a", "about", "are", "can", "do", "for", "how", "i", "is", "me", "my", "of", "the", "to", "what", "where", "who", "you", "your"]);
    const meaningful = words.filter((word) => word.length > 2 && !ignored.has(word));
    if (!meaningful.length) return null;
    const ranked = items.map((item) => {
      const title = normalize(item.question);
      const keys = (item.keywords || []).map(normalize);
      const score = meaningful.reduce((sum, word) => sum + (title.includes(word) ? 3 : 0) + (keys.some((key) => key.includes(word)) ? 2 : 0), 0);
      return { item, score };
    }).sort((a, b) => b.score - a.score);
    return ranked[0]?.score > 0 ? ranked[0].item : null;
  }

  function show(item, question, unavailable = false) {
    output.replaceChildren();
    output.hidden = false;
    const heading = document.createElement("h2");
    heading.tabIndex = -1;
    heading.textContent = unavailable ? "Answers are unavailable right now." : item ? item.question : "I do not have that answer yet.";
    const body = document.createElement("p");
    body.textContent = unavailable ? "Please try again later, or send me a note." : item ? item.answer : `I could not find a public answer to “${question}”. You can explore the site or send me a note.`;
    output.append(heading, body);
    const links = document.createElement("div");
    links.className = "ask-answer-links";
    for (const source of item?.sources || [{ label: "Connect", url: "/archive/v1/connect/" }]) {
      if (!source.url.startsWith("/") || source.url.startsWith("//")) continue;
      const link = document.createElement("a");
      link.className = "text-link";
      link.href = source.url;
      link.textContent = source.label;
      links.append(link);
    }
    output.append(links);
    output.scrollIntoView({ behavior: reducedMotion.matches ? "auto" : "smooth", block: "center" });
    heading.focus({ preventScroll: true });
  }

  async function answer(question) {
    if (!question.trim()) return;
    input.value = question;
    try { show(match(question, await load()), question); }
    catch { show(null, question, true); }
  }

  form.addEventListener("submit", (event) => { event.preventDefault(); answer(input.value); });
  for (const button of document.querySelectorAll("[data-ask-question]")) {
    button.addEventListener("click", async () => {
      try {
        const items = await load();
        const item = items[Number(button.dataset.askQuestion)];
        if (item) { input.value = item.question; show(item, item.question); }
      } catch { show(null, button.textContent.trim(), true); }
    });
  }
})();
