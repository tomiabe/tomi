const root = document.documentElement;
const themeButton = document.querySelector(".theme-button");
const themeIcon = themeButton?.querySelector("img");
const themeMedia = window.matchMedia("(prefers-color-scheme: dark)");

function setTheme(theme, save = false) {
  root.dataset.doopTheme = theme;
  if (themeButton) themeButton.setAttribute("aria-label", `Switch to ${theme === "dark" ? "light" : "dark"} mode`);
  if (themeIcon) themeIcon.src = `/archive/v6/icons/${theme === "dark" ? "moon" : "sun"}.svg`;
  if (save) {
    try { localStorage.setItem("tomi-theme", theme); } catch {}
  }
}

setTheme(root.dataset.doopTheme || "light");
themeButton?.addEventListener("click", () => {
  setTheme(root.dataset.doopTheme === "dark" ? "light" : "dark", true);
});
themeMedia.addEventListener("change", event => {
  try {
    if (!localStorage.getItem("tomi-theme")) setTheme(event.matches ? "dark" : "light");
  } catch {}
});

const time = document.getElementById("sydney-time");
function updateSydneyTime() {
  if (!time) return;
  time.textContent = new Intl.DateTimeFormat("en-AU", {
    timeZone: "Australia/Sydney",
    hour: "numeric",
    minute: "2-digit",
    hour12: true
  }).format(new Date());
}
updateSydneyTime();
setInterval(updateSydneyTime, 30_000);

const menu = document.querySelector(".mobile-menu");
menu?.querySelectorAll('a[href^="#"]').forEach(link => {
  link.addEventListener("click", () => { menu.open = false; });
});
document.addEventListener("pointerdown", event => {
  if (menu?.open && !menu.contains(event.target)) menu.open = false;
});
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && menu?.open) {
    menu.open = false;
    menu.querySelector("summary")?.focus();
  }
});

const navLinks = [...document.querySelectorAll('.nav a[href^="#"]')];
function setActiveSection(id) {
  navLinks.forEach(link => {
    const active = link.hash === `#${id}`;
    link.classList.toggle("active", active);
    if (active) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  });
}
navLinks.forEach(link => link.addEventListener("click", () => setActiveSection(link.hash.slice(1))));
if ("IntersectionObserver" in window) {
  const sectionObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => { if (entry.isIntersecting) setActiveSection(entry.target.id); });
  }, { rootMargin: "-20% 0px -60% 0px" });
  document.querySelectorAll("main section[id]").forEach(section => sectionObserver.observe(section));
}

const viewer = document.getElementById("photo-viewer");
const photos = [...document.querySelectorAll(".photo-trigger img")];
const viewerImage = viewer?.querySelector(".photo-viewer__image");
const viewerTitle = viewer?.querySelector(".photo-viewer__title");
const viewerCount = viewer?.querySelector(".photo-viewer__count");
let photoIndex = 0;

function showPhoto(index) {
  if (!photos.length || !viewerImage) return;
  photoIndex = (index + photos.length) % photos.length;
  const photo = photos[photoIndex];
  viewerImage.src = photo.currentSrc || photo.src;
  viewerImage.alt = photo.alt;
  viewerTitle.textContent = photo.alt;
  viewerCount.textContent = `${photoIndex + 1} / ${photos.length}`;
}
photos.forEach((photo, index) => {
  photo.parentElement.addEventListener("click", () => {
    showPhoto(index);
    viewer.showModal();
  });
});
viewer?.querySelector(".photo-viewer__close")?.addEventListener("click", () => viewer.close());
viewer?.querySelector(".photo-viewer__prev")?.addEventListener("click", () => showPhoto(photoIndex - 1));
viewer?.querySelector(".photo-viewer__next")?.addEventListener("click", () => showPhoto(photoIndex + 1));
viewer?.addEventListener("click", event => { if (event.target === viewer) viewer.close(); });
viewer?.addEventListener("keydown", event => {
  if (event.key === "ArrowLeft") { event.preventDefault(); showPhoto(photoIndex - 1); }
  if (event.key === "ArrowRight") { event.preventDefault(); showPhoto(photoIndex + 1); }
});

// The v4 background: sparse particles drift gently and part around the pointer.
const canvas = document.querySelector(".page-effects");
const context = canvas?.getContext("2d");
if (canvas && context) {
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let width = 0;
  let height = 0;
  let particles = [];
  let frame = 0;
  const pointer = { x: -1000, y: -1000 };

  function resize() {
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    particles = Array.from({ length: Math.min(190, Math.floor(width * height / 12000)) }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      size: Math.random() * 1.7 + .4,
      speed: Math.random() * .23 + .08,
      drift: (Math.random() - .5) * .1,
      opacity: Math.random() * .16 + .04,
      cool: Math.random() < .55
    }));
    draw();
  }
  function draw() {
    context.clearRect(0, 0, width, height);
    const dark = root.dataset.doopTheme === "dark";
    for (const dot of particles) {
      if (!reducedMotion.matches) {
        dot.y -= dot.speed;
        dot.x += dot.drift;
        if (dot.y < -8) dot.y = height + 8;
        if (dot.x < -8) dot.x = width + 8;
        if (dot.x > width + 8) dot.x = -8;
        const dx = pointer.x - dot.x;
        const dy = pointer.y - dot.y;
        const distance = Math.hypot(dx, dy);
        if (distance < 150 && distance > 0) {
          const push = (150 - distance) / 150 * 1.2;
          dot.x -= dx / distance * push;
          dot.y -= dy / distance * push;
        }
      }
      context.beginPath();
      context.arc(dot.x, dot.y, dot.size, 0, Math.PI * 2);
      context.fillStyle = dark
        ? `rgba(255,255,255,${dot.opacity * 2.2})`
        : dot.cool ? `rgba(100,160,255,${dot.opacity})` : `rgba(255,170,80,${dot.opacity})`;
      context.fill();
    }
    if (!reducedMotion.matches && !document.hidden) frame = requestAnimationFrame(draw);
  }
  window.addEventListener("resize", resize);
  window.addEventListener("pointermove", event => { pointer.x = event.clientX; pointer.y = event.clientY; }, { passive: true });
  window.addEventListener("pointerleave", () => { pointer.x = -1000; pointer.y = -1000; });
  reducedMotion.addEventListener("change", () => {
    cancelAnimationFrame(frame);
    draw();
  });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) cancelAnimationFrame(frame);
    else draw();
  });
  resize();
}
