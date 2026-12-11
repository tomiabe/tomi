import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import matter from "gray-matter";
import { marked } from "marked";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (p) => fs.readFileSync(path.join(root, p), "utf8");
const write = (p, s) => fs.writeFileSync(path.join(root, p), s);
const readJson = (p) => JSON.parse(read(p));
const escape = (s = "") =>
  String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const today = () => new Date();

function formatDate(value) {
  const d = value instanceof Date ? value : new Date(`${value}T00:00:00Z`);
  if (Number.isNaN(d.getTime())) return String(value);
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(d);
}

const isoDate = (value) => (value instanceof Date ? value.toISOString().slice(0, 10) : String(value));

function replaceRegion(html, name, content, indent = "    ") {
  const re = new RegExp(`<!-- cms:${name} -->[\\s\\S]*?<!-- cms:end:${name} -->`);
  if (!re.test(html)) throw new Error(`Missing cms region: ${name}`);
  if (!indent) return html.replace(re, `<!-- cms:${name} -->${content}<!-- cms:end:${name} -->`);
  return html.replace(re, `<!-- cms:${name} -->\n${indent}${content}\n${indent.slice(0, -2)}<!-- cms:end:${name} -->`);
}

const settings = readJson("content/settings.json");
const recent = readJson("content/recent.json");
const legacy = readJson("content/journal-legacy.json");
const photos = readJson("content/photos.json");
const work = readJson("content/work.json");
const ask = readJson("content/ask.json");

function loadEntries() {
  const dir = path.join(root, "content/journal");
  return fs
    .readdirSync(dir)
    .filter((f) => f.endsWith(".md"))
    .map((file) => {
      const { data, content } = matter(read(path.join("content/journal", file)));
      return {
        slug: path.basename(file, ".md"),
        title: data.title || path.basename(file, ".md"),
        date: isoDate(data.date || today()),
        type: data.type || "Note",
        summary: data.summary || "",
        description: data.description || data.summary || "",
        cover: data.cover || "",
        coverAlt: data.coverAlt || data.title || "",
        figures: Array.isArray(data.figures) ? data.figures : [],
        body: printBody(content, data.figures || []),
        url: `/journal/${path.basename(file, ".md")}/`,
      };
    })
    .sort((a, b) => (a.date < b.date ? 1 : -1));
}

function printBody(markdown, figures) {
  let html = marked.parse(markdown.trim(), { async: false });
  const figuresHtml = renderFigures(figures);
  if (!figuresHtml) return html;
  if (/<p>\s*\[\[figures\]\]\s*<\/p>/.test(html)) {
    return html.replace(/<p>\s*\[\[figures\]\]\s*<\/p>/, figuresHtml);
  }
  return `${html}\n${figuresHtml}`;
}

function renderFigures(figures) {
  if (!figures || !figures.length) return "";
  const items = figures
    .map((figure, i) => {
      const visual = figure.ripple
        ? `<svg class="a-mark-svg" viewBox="0 0 350 353" aria-hidden="true" focusable="false" data-logo-ripple><path fill-rule="evenodd"></path></svg>`
        : `<img src="${escape(figure.image)}" alt="${escape(figure.alt || "")}">`;
      return `<figure><div class="a-logo-visual${figure.ripple ? " a-logo-ripple" : ""}">${visual}</div><figcaption><strong>${escape(
        figure.caption || ""
      )}</strong></figcaption></figure>`;
    })
    .join("");
  return `<div class="a-compare">${items}</div>`;
}

const NAV = [
  ["/me/", "Me"],
  ["/career/", "Career"],
  ["/work/", "Work"],
  ["/studio/", "Studio"],
  ["/journal/", "Journal"],
  ["/photos/", "Photos"],
  ["/connect/", "Connect"],
  ["/ask/", "Ask"],
];

function headerAndMenu(active) {
  const nav = NAV.filter(([href]) => href !== "/ask/").map(
    ([href, label]) => `<a href="${href}"${href === active ? ' aria-current="page"' : ""}>${label}</a>`
  ).join("\n      ");
  const menu = NAV.map(
    ([href, label], i) =>
      `<a href="${href}"${href === active ? ' aria-current="page"' : ""}><span class="menu-num">${String(
        i + 1
      ).padStart(2, "0")}</span><span class="menu-label">${label}</span></a>`
  ).join("\n        ");
  return `<a class="skip-link" href="#main">Skip to content</a>

  <header class="site-header">
    <a class="site-logo" href="/" aria-label="Tomi Abe home">
      <img src="/assets/images/grid-logo.png" alt="" width="25" height="26">
    </a>
    <div class="header-actions">
      <nav class="site-nav" aria-label="Main navigation">${nav}</nav>
      <a class="header-ask" href="/ask/"${active === "/ask/" ? ' aria-current="page"' : ""}>Ask</a>
      <button class="search-trigger" type="button" data-search-open aria-haspopup="dialog" aria-controls="site-search">Search</button>
      <button class="menu-toggle" type="button" aria-expanded="false" aria-controls="site-menu" data-menu-toggle>Menu</button>
    </div>
  </header>

  <div class="menu-panel" id="site-menu" role="dialog" aria-modal="true" aria-label="Menu" data-menu-panel hidden>
    <div class="menu-bar">
      <a class="site-logo" href="/" aria-label="Tomi Abe home">
        <img src="/assets/images/grid-logo.png" alt="" width="25" height="26">
      </a>
      <div class="menu-bar-actions"><button class="search-trigger" type="button" data-search-open aria-haspopup="dialog" aria-controls="site-search">Search</button><button class="menu-close" type="button" data-menu-close>Close</button></div>
    </div>
    <div class="menu-body">
      <nav class="menu-nav" aria-label="Main navigation">
        ${menu}
      </nav>
      <div class="menu-say">
        <span>Say hello</span>
        <a class="email-link" href="mailto:${settings.email}">${settings.email}</a>
      </div>
    </div>
    <footer class="site-footer">
      <span>&copy; 2026 Tomi Abe</span>
      <span>${settings.location}</span>
    </footer>
  </div>

  <div class="search-layer" id="site-search" data-search-layer hidden>
    <div class="search-backdrop" data-search-close></div>
    <section class="search-dialog" role="dialog" aria-modal="true" aria-labelledby="search-title">
      <div class="search-top"><h2 id="search-title">Search.</h2><button type="button" class="search-close" data-search-close>Close</button></div>
      <label class="search-label" for="site-search-input">Find something on this site</label>
      <input id="site-search-input" class="search-input" type="search" autocomplete="off" placeholder="Search work, writing, photos..." data-search-input>
      <div class="search-results" data-search-results aria-live="polite"></div>
    </section>
  </div>`;
}

function head({ title, description, canonical, ogImage, ogType = "article", css, schema }) {
  const url = `https://tomiabe.com${canonical}`;
  const image = ogImage ? `https://tomiabe.com${ogImage}` : "https://tomiabe.com/assets/images/grid-logo.png";
  return `<!doctype html>
<html lang="en-AU">
<head>
  <script async src="https://www.googletagmanager.com/gtag/js?id=G-6QTT45PS4S"></script>
  <script>
    window.dataLayer = window.dataLayer || [];
    function gtag(){dataLayer.push(arguments);}
    gtag('js', new Date());
    gtag('config', 'G-6QTT45PS4S');
  </script>

  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="color-scheme" content="dark">
  <meta name="theme-color" content="#0B0B0D">
  <title>${escape(title)}</title>
  <meta name="description" content="${escape(description)}">
  <link rel="canonical" href="${url}">
  <meta name="author" content="Tomi Abe">
  <meta name="robots" content="index, follow, max-image-preview:large">
  <meta property="og:type" content="${ogType}">
  <meta property="og:site_name" content="Tomi Abe">
  <meta property="og:locale" content="en_AU">
  <meta property="og:title" content="${escape(title)}">
  <meta property="og:description" content="${escape(description)}">
  <meta property="og:url" content="${url}">
  <meta property="og:image" content="${image}">
  <meta name="twitter:card" content="summary">
  <meta name="twitter:title" content="${escape(title)}">
  <meta name="twitter:description" content="${escape(description)}">
  <meta name="twitter:image" content="${image}">
  <link rel="icon" type="image/png" href="/favicon.png">
  <link rel="apple-touch-icon" href="/apple-touch-icon.png">
  <link rel="stylesheet" href="https://unpkg.com/lenis@1.3.26/dist/lenis.css">
  <link rel="stylesheet" href="/css/grid.css">
${css.map((href) => `  <link rel="stylesheet" href="${href}">`).join("\n")}
${schema ? `  <script type="application/ld+json">\n${JSON.stringify(schema, null, 2).replace(/\n/g, "\n  ")}\n  </script>` : ""}
</head>`;
}

const footer = `  <footer class="site-footer">
    <span>&copy; 2026 Tomi Abe</span>
    <span>${settings.location}</span>
  </footer>

  <script defer src="https://unpkg.com/lenis@1.3.26/dist/lenis.min.js"></script>
  <script defer src="/js/site.js"></script>
</body>
</html>
`;

function askPage() {
  const description = "Ask about Tomi Abe's work, writing, background and how to get in touch. Answers link to public pages on this site.";
  const questions = ask.map((item, i) => `<button class="ask-question" type="button" data-ask-question="${i}"><span class="ask-number">${String(i + 1).padStart(2, "0")}</span><span>${escape(item.question)}</span></button>`).join("\n        ");
  return `${head({
    title: "Ask about me | Tomi Abe",
    description,
    canonical: "/ask/",
    ogType: "website",
    css: ["/css/grid/ask.css"],
    schema: { "@context": "https://schema.org", "@type": "WebPage", name: "Ask about me", url: "https://tomiabe.com/ask/", description },
  })}
<body data-page="ask">
  ${headerAndMenu("/ask/")}
  <main id="main">
    <section class="ask-hero">
      <h1>Ask about me.</h1>
      <div class="ask-hero-bottom"><div></div><div><p>Explore the work, places and ideas that have shaped me. Start with a question, or choose one below.</p><p class="ask-public">Answers here are drawn from the public pages of this site.</p></div></div>
    </section>
    <section class="ask-area">
      <div class="ask-rail"><h2>Start here.</h2><p>Choose a question, or write your own. The answer links back to the page it comes from.</p></div>
      <div class="ask-main">
        <form class="ask-compose" data-ask-form><label class="ask-label" for="ask-input">Your question</label><input id="ask-input" name="question" type="text" autocomplete="off" placeholder="Ask about work, life or writing" required><button class="ask-submit" type="submit">Ask</button></form>
        <div class="ask-suggestions">${questions}</div>
        <div class="ask-answer" data-ask-answer aria-live="polite" hidden></div>
        <div class="ask-bottom"><p>This first version answers from published information only. More may be added as I share it.</p><a class="text-link" href="/">Explore the site</a></div>
      </div>
    </section>
  </main>
  <script defer src="/js/ask.js"></script>
${footer}`;
}

function applyChrome(html, active) {
  const re = /<a class="skip-link" href="#main">[\s\S]*?(?=<main\b)/;
  if (!re.test(html)) throw new Error(`Shared header not found for ${active}`);
  html = html.replace(re, `${headerAndMenu(active)}\n\n  `);
  if (!html.includes('src="/js/search.js"')) html = html.replace("</body>", '  <script defer src="/js/search.js"></script>\n</body>');
  return html;
}

function searchDocuments() {
  const files = [];
  const walk = (directory) => {
    for (const item of fs.readdirSync(path.join(root, directory), { withFileTypes: true })) {
      const relative = path.join(directory, item.name);
      if (item.isDirectory()) walk(relative);
      else if (item.name === "index.html") files.push(relative);
    }
  };
  files.push("index.html");
  for (const directory of ["me", "career", "work", "studio", "journal", "photos", "connect", "ask", "logo"]) walk(directory);
  const decode = (s) => s.replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;|&#x27;/gi, "'").replace(/&nbsp;/g, " ").replace(/&lt;/g, "<").replace(/&gt;/g, ">");
  const strip = (s) => decode(s.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, " ").replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, " ").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim());
  return files.filter((file) => !file.includes("photos/view/") && !["work/all/index.html", "journal/all/index.html"].includes(file)).map((file) => {
    const html = read(file);
    const url = file === "index.html" ? "/" : `/${file.replace(/index\.html$/, "")}`;
    const title = strip(html.match(/<title>([\s\S]*?)<\/title>/i)?.[1] || url).replace(/ \| Tomi Abe$/, "");
    const summary = decode(html.match(/<meta name="description" content="([^"]*)"/i)?.[1] || "");
    const main = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i)?.[1] || "";
    return { url, title, summary, room: url.split("/")[1] || "home", text: strip(main).slice(0, 6000) };
  });
}

function validateContent(entries) {
  const checkLocal = (value, label) => {
    if (!value || !value.startsWith("/")) return;
    const pathname = value.split(/[?#]/)[0];
    if (!pathname || pathname.includes("..") || pathname.startsWith("//")) throw new Error(`${label}: invalid local address ${value}`);
    const relative = pathname.slice(1);
    const file = path.extname(relative) ? path.join(root, relative) : path.join(root, relative, "index.html");
    if (!fs.existsSync(file)) throw new Error(`${label}: missing local target ${value}`);
  };
  if (!settings.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(settings.email)) throw new Error("Site details need a valid email address");
  if (!Array.isArray(recent) || !Array.isArray(photos) || !Array.isArray(work.projects)) throw new Error("Recent, Photos and Work must be lists");
  recent.forEach((item, i) => checkLocal(item.url, `Recent item ${i + 1}`));
  photos.forEach((item, i) => checkLocal(item.image, `Photo ${i + 1}`));
  checkLocal(work.featured.image, "Featured work image");
  checkLocal(work.featured.url, "Featured work link");
  work.projects.forEach((item, i) => checkLocal(item.url, `Work item ${i + 1}`));
  entries.forEach((entry) => {
    checkLocal(entry.cover, `Journal cover ${entry.slug}`);
    entry.figures.forEach((figure) => checkLocal(figure.image, `Journal figure ${entry.slug}`));
  });
  ask.forEach((item, i) => item.sources.forEach((source) => checkLocal(source.url, `Ask source ${i + 1}`)));
}

function articlePage(entry) {
  const title = `${entry.title}${/[.!?]$/.test(entry.title) ? "" : "."}`;
  const markScripts = entry.figures.some((figure) => figure.ripple)
    ? `  <script defer src="/js/logo-mark.js"></script>
  <script defer src="/js/logo-activity.js"></script>
  <script defer src="/js/nav-mark.js"></script>
`
    : "";
  return `${head({
    title: `${entry.title} | Tomi Abe`,
    description: entry.description,
    canonical: entry.url,
    ogImage: entry.cover || "/assets/images/grid-logo.png",
    css: ["/css/grid/article.css"],
    schema: {
      "@context": "https://schema.org",
      "@type": "Article",
      headline: entry.title,
      author: { "@type": "Person", name: "Tomi Abe", url: "https://tomiabe.com/" },
      datePublished: entry.date,
      url: `https://tomiabe.com${entry.url}`,
    },
  })}
<body data-page="journal-article">
  <!-- cms:generated article -->
  ${headerAndMenu("/journal/")}

  <main id="main">
    <header class="a-hero"><h1>${escape(title)}</h1><div class="a-meta"><span>${formatDate(
    entry.date
  )}</span><p>${escape(entry.type)}</p></div></header>
    <article class="a-story"><div class="a-story-grid"><div class="a-side"></div><div class="a-prose">
${entry.body}
    </div></div></article>
    <section class="a-outro"><div></div><div><p>More notes, essays and publication projects live in the Journal.</p><a class="a-return" href="/journal/">Back to Journal</a></div></section>
  </main>

${markScripts}${footer}`;
}

function viewerPage(index) {
  const photo = photos[index];
  const nn = String(index + 1).padStart(2, "0");
  const total = String(photos.length).padStart(2, "0");
  const prev =
    index > 0
      ? `<a class="v-prev" href="/photos/view/${String(index).padStart(2, "0")}/" data-viewer-prev>Previous</a>`
      : `<a class="v-prev" aria-disabled="true">Previous</a>`;
  const next =
    index < photos.length - 1
      ? `<a class="v-next" href="/photos/view/${String(index + 2).padStart(2, "0")}/" data-viewer-next>Next</a>`
      : `<a class="v-next" aria-disabled="true">Next</a>`;
  return `${head({
    title: `${photo.caption} | Photos | Tomi Abe`,
    description: `Photograph by Tomi Abe: ${photo.caption}.`,
    canonical: `/photos/view/${nn}/`,
    ogImage: photo.image,
    ogType: "article",
    css: ["/css/grid/viewer.css"],
  })}
<body class="page-viewer" data-page="photos-view">
  <main class="v-shell" id="main">
    <div class="v-top">
      <span class="v-count">${nn} / ${total}</span>
      <a class="v-close" href="/photos/">Close</a>
    </div>
    <div class="v-main">
      <img src="${escape(photo.image)}" alt="${escape(photo.alt)}">
    </div>
    <div class="v-bottom">
      <h1 class="v-caption">${escape(photo.caption)}</h1>
      <div class="v-controls">
        ${prev}
        ${next}
      </div>
    </div>
  </main>

  <script defer src="https://unpkg.com/lenis@1.3.26/dist/lenis.min.js"></script>
  <script defer src="/js/site.js"></script>
</body>
</html>
`;
}

function journalFeature(entry) {
  const cover = entry.cover || "/assets/images/grid-logo.png";
  return `<div class="j-feature"><div class="j-feature-visual"><img src="${escape(cover)}" alt="${escape(
    entry.coverAlt || entry.title
  )}"></div><div class="j-feature-copy"><span class="j-date">${formatDate(
    entry.date
  )}</span><h3>${escape(entry.title)}</h3><p>${escape(
    entry.summary
  )}</p><a href="${entry.url}">Read entry</a></div></div>`;
}

function journalRow(entry) {
  return `<article class="j-row"><div class="j-row-date">${formatDate(
    entry.date
  )}</div><div><h3><a href="${entry.url}">${escape(entry.title)}</a></h3><p>${escape(
    entry.summary
  )}</p></div><span class="j-type">${escape(entry.type)}</span></article>`;
}

function photoFigure(index) {
  const nn = String(index + 1).padStart(2, "0");
  const photo = photos[index];
  return `<a class="p-link" href="/photos/view/${nn}/"><figure class="p-figure"><img${
    index > 0 ? ' loading="lazy" decoding="async"' : ""
  } src="${escape(photo.image)}" alt="${escape(photo.alt)}"><figcaption><span>${nn}</span><span>${escape(
    photo.caption
  )}</span></figcaption></figure></a>`;
}

function workFeatured(featured) {
  return `<div class="w-feature-layout"><img loading="lazy" decoding="async" src="${escape(
    featured.image
  )}" alt="${escape(featured.alt)}"><div class="w-feature-copy"><span class="w-type">${escape(
    featured.category
  )}</span><h3>${escape(featured.title)}</h3><p>${escape(
    featured.description
  )}</p><div class="w-feature-meta"><span>${escape(featured.period)}</span><span>${escape(
    featured.role
  )}</span></div><a href="${featured.url}">Read the project</a></div></div>`;
}

function workRow(project, i) {
  return `<article class="w-row"><span class="w-num">${String(i + 1).padStart(2, "0")}</span><div><h3>${escape(
    project.title
  )}</h3><span class="w-cat">${escape(project.category)}</span></div><p class="w-desc">${escape(
    project.description
  )}</p><div class="w-meta"><span>${escape(project.period)}</span><span>${escape(
    project.role
  )}</span>${project.url ? `<span><a href="${project.url}">Read the project</a></span>` : ""}</div></article>`;
}

function updateRow(update) {
  return `<a class="update" href="${update.url}"${
    update.external ? ' target="_blank" rel="noopener noreferrer"' : ""
  }><span class="update-cat">${escape(update.room)}</span><span class="update-title">${escape(
    update.title
  )}</span><time datetime="${update.date}">${formatDate(update.date)}</time></a>`;
}

function socialLinks() {
  return settings.socials
    .map((s) => `<a href="${s.url}" target="_blank" rel="noopener noreferrer">${escape(s.label)}</a>`)
    .join("\n        ");
}

function contactChannels() {
  return settings.socials
    .map(
      (s, i) =>
        `<span><a class="ta-contact-channel" href="${s.url}"><span class="ta-contact-number">${String(
          i + 1
        ).padStart(2, "0")}</span><span class="ta-contact-platform">${escape(
          s.label
        )}</span><span class="ta-contact-address">${escape(s.handle)}</span></a></span>`
    )
    .join("\n          ");
}

function applyEmail(html) {
  return html
    .replace(/<a class="email-link" href="mailto:[^"]*"><span>[^<]*<\/span><\/a>/g, `<a class="email-link" href="mailto:${settings.email}"><span>${settings.email}</span></a>`)
    .replace(/<a class="email-link" href="mailto:[^"]*">[^<]*<\/a>/g, `<a class="email-link" href="mailto:${settings.email}">${settings.email}</a>`);
}

function build() {
  const entries = loadEntries();
  if (!Array.isArray(ask) || ask.some((item) => !item.question || !item.answer || !Array.isArray(item.sources) || !item.sources.length || item.sources.some((source) => !source.label || !/^\/(?!\/)/.test(source.url)))) {
    throw new Error("Ask answers need a question, answer and local public source links");
  }

  for (const entry of entries) {
    const dir = path.join("journal", entry.slug);
    fs.mkdirSync(path.join(root, dir), { recursive: true });
    write(path.join(dir, "index.html"), articlePage(entry));
  }

  // Remove article pages that were generated previously but no longer have an entry.
  const slugs = new Set(entries.map((e) => e.slug));
  for (const name of fs.readdirSync(path.join(root, "journal"), { withFileTypes: true })) {
    if (!name.isDirectory() || slugs.has(name.name)) continue;
    const file = path.join(root, "journal", name.name, "index.html");
    if (fs.existsSync(file) && read(path.join("journal", name.name, "index.html")).includes("<!-- cms:generated article -->")) {
      fs.rmSync(path.join(root, "journal", name.name), { recursive: true });
    }
  }

  if (!entries.length) throw new Error("Journal needs at least one entry for the latest feature");
  const latest = entries[0];
  const earlier = entries.slice(1).concat(legacy).sort((a, b) => (a.date < b.date ? 1 : -1));

  let journalIndex = read("journal/index.html");
  journalIndex = replaceRegion(
    journalIndex,
    "journal-count",
    `${entries.length + legacy.length} ${entries.length + legacy.length === 1 ? "entry" : "entries"}`,
    ""
  );
  journalIndex = replaceRegion(journalIndex, "journal-type", escape(latest.type), "");
  journalIndex = replaceRegion(journalIndex, "journal-feature", journalFeature(latest));
  journalIndex = replaceRegion(journalIndex, "journal-rows", earlier.map(journalRow).join(""));
  write("journal/index.html", applyEmail(journalIndex));

  const totalPhotos = String(photos.length).padStart(2, "0");
  let photosPage = read("photos/index.html");
  photosPage = replaceRegion(photosPage, "photos-count", `${totalPhotos} photographs`, "");
  const lead = `<div class="p-lead">${photoFigure(0)}</div>`;
  const pairs = `<div class="p-pairs">${photos
    .slice(1)
    .map((_, i) => photoFigure(i + 1))
    .join("")}</div>`;
  photosPage = replaceRegion(photosPage, "photos-gallery", `${lead}${pairs}`);
  write("photos/index.html", applyEmail(photosPage));

  const keepViews = new Set(photos.map((_, i) => String(i + 1).padStart(2, "0")));
  for (const name of fs.readdirSync(path.join(root, "photos", "view"), { withFileTypes: true })) {
    if (name.isDirectory() && /^\d+$/.test(name.name) && !keepViews.has(name.name)) {
      fs.rmSync(path.join(root, "photos", "view", name.name), { recursive: true });
    }
  }
  photos.forEach((_, i) => {
    const nn = String(i + 1).padStart(2, "0");
    fs.mkdirSync(path.join(root, "photos", "view", nn), { recursive: true });
    write(path.join("photos", "view", nn, "index.html"), viewerPage(i));
  });

  let workPage = read("work/index.html");
  workPage = replaceRegion(workPage, "work-period", escape(work.featured.period), "");
  workPage = replaceRegion(workPage, "work-featured", workFeatured(work.featured));
  workPage = replaceRegion(workPage, "work-rows", work.projects.map(workRow).join(""));
  write("work/index.html", applyEmail(workPage));

  let home = read("index.html");
  home = replaceRegion(home, "recent", recent.map(updateRow).join(""));
  home = replaceRegion(home, "socials", socialLinks());
  write("index.html", applyEmail(home));

  let connect = read("connect/index.html");
  connect = replaceRegion(connect, "channels", contactChannels());
  write("connect/index.html", applyEmail(connect));

  fs.mkdirSync(path.join(root, "ask"), { recursive: true });
  write("ask/index.html", askPage());
  write("assets/ask-data.json", `${JSON.stringify(ask)}\n`);

  // Apply the site email to every remaining page (menu overlay, footers, static pages).
  const staticPages = [
    "me/index.html",
    "career/index.html",
    "studio/index.html",
    "journal/tracing-my-logo/index.html",
  ];
  for (const page of staticPages) {
    if (fs.existsSync(path.join(root, page))) write(page, applyEmail(read(page)));
  }

  const chromePages = [
    ["index.html", ""],
    ["me/index.html", "/me/"],
    ["career/index.html", "/career/"],
    ["work/index.html", "/work/"],
    ["work/ffcc/index.html", "/work/"],
    ["studio/index.html", "/studio/"],
    ["journal/index.html", "/journal/"],
    ["journal/tracing-my-logo/index.html", "/journal/"],
    ["photos/index.html", "/photos/"],
    ["connect/index.html", "/connect/"],
    ["ask/index.html", "/ask/"],
    ...entries.map((entry) => [`journal/${entry.slug}/index.html`, "/journal/"]),
  ];
  for (const [page, active] of chromePages) write(page, applyChrome(read(page), active));
  validateContent(entries);
  write("assets/search-index.json", `${JSON.stringify(searchDocuments())}\n`);

  let sitemap = read("sitemap.xml");
  const journalUrls = entries
    .concat(legacy)
    .sort((a, b) => (a.date < b.date ? 1 : -1))
    .map((entry) => `  <url><loc>https://tomiabe.com${entry.url}</loc></url>`)
    .join("\n");
  const photoUrls = photos
    .map((_, i) => `  <url><loc>https://tomiabe.com/photos/view/${String(i + 1).padStart(2, "0")}/</loc></url>`)
    .join("\n");
  sitemap = replaceRegion(sitemap, "journal-sitemap", journalUrls, "  ");
  sitemap = replaceRegion(sitemap, "photos-sitemap", photoUrls, "  ");
  write("sitemap.xml", sitemap);

  console.log(
    `Built ${entries.length} journal entries, ${photos.length} photo viewers, ${work.projects.length} work rows.`
  );
}

build();
