const root = document.documentElement;
const themeButton = document.querySelector(".theme-button");
const themeIcon = themeButton?.querySelector("img");

// Light between 7am and 7pm, dark outside those hours, on the visitor's clock.
// A manual toggle overrides the schedule for the browsing session only, so the
// next visit follows the clock again.
function scheduledTheme() {
  const hour = new Date().getHours();
  return hour < 7 || hour >= 19 ? "dark" : "light";
}
function manualTheme() {
  try { return sessionStorage.getItem("tomi-theme"); } catch { return null; }
}

function setTheme(theme, remember = false) {
  root.dataset.doopTheme = theme;
  if (themeButton) themeButton.setAttribute("aria-label", `Switch to ${theme === "dark" ? "light" : "dark"} mode`);
  if (themeIcon) themeIcon.src = `/icons/${theme === "dark" ? "moon" : "sun"}.svg`;
  if (remember) {
    try { sessionStorage.setItem("tomi-theme", theme); } catch {}
  }
  window.dispatchEvent(new Event("tomi-theme-change"));
}

setTheme(manualTheme() || scheduledTheme());
themeButton?.addEventListener("click", () => {
  setTheme(root.dataset.doopTheme === "dark" ? "light" : "dark", true);
});
function reconcileTheme() {
  if (manualTheme()) return;
  const next = scheduledTheme();
  if (root.dataset.doopTheme !== next) setTheme(next);
}
setInterval(reconcileTheme, 60000);
window.addEventListener("focus", reconcileTheme);
document.addEventListener("visibilitychange", () => {
  if (!document.hidden) reconcileTheme();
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
const spySections = navLinks.map(link => document.getElementById(link.hash.slice(1))).filter(Boolean);
let spyFrame = 0;
function updateActiveSection() {
  spyFrame = 0;
  const line = window.innerHeight * 0.38;
  let current = "";
  spySections.forEach((section, index) => {
    const rect = section.getBoundingClientRect();
    // The first section must actually reach the reading line, so the intro
    // above it leaves the rail clear instead of inheriting an old state.
    if (rect.top <= line && (index || rect.bottom > line) && window.scrollY > 8) current = section.id;
  });
  setActiveSection(current);
}
function scheduleActiveSection() {
  if (!spyFrame) spyFrame = requestAnimationFrame(updateActiveSection);
}
if (spySections.length) {
  window.addEventListener("scroll", scheduleActiveSection, { passive: true });
  window.addEventListener("resize", scheduleActiveSection);
  updateActiveSection();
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

// Ported from the background in archive/v4: the same density, colour, size,
// velocity, wrapping and 200px cursor repulsion in each theme.
const canvas = document.querySelector(".page-effects");
const context = canvas?.getContext("2d");
if (canvas && context) {
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let width = 0;
  let height = 0;
  let particles = [];
  let frame = 0;
  const pointer = { x: -1000, y: -1000 };

  class Particle {
    constructor(dark) {
      this.x = Math.random() * width;
      this.y = Math.random() * height;
      if (dark) {
        this.vx = -(Math.random() * .2 + .05);
        this.vy = (Math.random() - .5) * .02;
        this.size = Math.random() * 1.2 + .3;
        this.alpha = Math.random() * .5 + .1;
        this.rgb = "255, 255, 255";
      } else {
        this.vx = (Math.random() - .5) * .2;
        this.vy = -(Math.random() * .4 + .1);
        this.size = Math.random() * 3 + 1;
        this.alpha = Math.random() * .15 + .05;
        this.rgb = Math.random() < .6 ? "255, 170, 80" : "100, 160, 255";
      }
    }
    update() {
      this.x += this.vx;
      this.y += this.vy;
      if (this.x < -10) this.x = width + 10;
      if (this.x > width + 10) this.x = -10;
      if (this.y < -10) this.y = height + 10;
      if (this.y > height + 10) this.y = -10;
      const dx = pointer.x - this.x;
      const dy = pointer.y - this.y;
      const distance = Math.hypot(dx, dy);
      if (distance < 200) {
        const force = (200 - distance) / 200 * 2;
        const angle = Math.atan2(dy, dx);
        this.x -= Math.cos(angle) * force;
        this.y -= Math.sin(angle) * force;
      }
    }
    draw() {
      context.beginPath();
      context.arc(this.x, this.y, this.size, 0, Math.PI * 2);
      context.fillStyle = `rgba(${this.rgb}, ${this.alpha})`;
      context.fill();
    }
  }

  function resize() {
    cancelAnimationFrame(frame);
    const ratio = window.devicePixelRatio || 1;
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = width * ratio;
    canvas.height = height * ratio;
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    const dark = root.dataset.doopTheme === "dark";
    const count = Math.floor(width * height / (dark ? 15000 : 12000));
    particles = Array.from({ length: count }, () => new Particle(dark));
    draw();
  }
  function draw() {
    context.clearRect(0, 0, width, height);
    for (const dot of particles) {
      if (!reducedMotion.matches) dot.update();
      dot.draw();
    }
    if (!reducedMotion.matches && !document.hidden) frame = requestAnimationFrame(draw);
  }
  window.addEventListener("resize", resize);
  window.addEventListener("tomi-theme-change", resize);
  window.addEventListener("mousemove", event => { pointer.x = event.clientX; pointer.y = event.clientY; }, { passive: true });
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

// Shared page motion. Pages that include site.js get the same scrolling and
// back-to-top control without adding page-specific markup.
document.querySelectorAll(".sidebar, .photo-viewer").forEach(element => {
  element.setAttribute("data-lenis-prevent", "");
});

const backToTop = document.createElement("button");
backToTop.type = "button";
backToTop.className = "back-to-top";
backToTop.setAttribute("aria-label", "Back to top");
backToTop.setAttribute("aria-hidden", "true");
backToTop.tabIndex = -1;
backToTop.innerHTML = '<img src="/icons/chevron-up.svg" alt="" width="20" height="20">';
document.body.append(backToTop);

const pageFooter = document.querySelector(".responsive-footer");
const footerGap = 24;

function updateBackToTop() {
  const scrollable = document.documentElement.scrollHeight - window.innerHeight;
  const threshold = Math.min(600, Math.max(240, scrollable * 0.45));
  const visible = scrollable > 0 && window.scrollY > threshold;
  backToTop.classList.toggle("is-visible", visible);
  backToTop.setAttribute("aria-hidden", String(!visible));
  backToTop.tabIndex = visible ? 0 : -1;
  let bottom = 24;
  if (pageFooter && pageFooter.offsetWidth) {
    const lift = window.innerHeight - pageFooter.getBoundingClientRect().top + footerGap;
    if (lift > bottom) bottom = Math.min(lift, window.innerHeight - 96);
  }
  backToTop.style.bottom = `${bottom}px`;
}
window.addEventListener("scroll", updateBackToTop, { passive: true });
window.addEventListener("resize", updateBackToTop);
updateBackToTop();

backToTop.addEventListener("click", () => {
  if (window.tomiLenis) window.tomiLenis.scrollTo(0);
  else window.scrollTo({ top: 0, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
});

import("/vendor-lenis.mjs").then(({ default: Lenis }) => {
  window.tomiLenis = new Lenis({
    autoRaf: true,
    anchors: true,
    lerp: 0.09,
    respectReducedMotion: true
  });
}).catch(() => {
  // Native scrolling remains available if the optional motion library fails.
});
