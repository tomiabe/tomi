(() => {
  const links = [...document.querySelectorAll(".p-link")];
  const dialog = document.querySelector("[data-photo-modal]");
  if (!links.length || !dialog || typeof dialog.showModal !== "function") return;

  const image = dialog.querySelector("[data-photo-image]");
  const caption = dialog.querySelector("[data-photo-caption]");
  const count = dialog.querySelector("[data-photo-count]");
  const stage = dialog.querySelector("[data-photo-stage]");
  const closeButton = dialog.querySelector("[data-photo-close]");
  const prevButton = dialog.querySelector("[data-photo-prev]");
  const nextButton = dialog.querySelector("[data-photo-next]");

  const photos = links.map((link) => {
    const img = link.querySelector("img");
    const labels = [...link.querySelectorAll("figcaption span")];
    return {
      src: img.src,
      alt: img.alt,
      number: labels[0] ? labels[0].textContent.trim() : "",
      caption: labels[1] ? labels[1].textContent.trim() : "",
    };
  });

  const total = String(photos.length).padStart(2, "0");
  let current = 0;
  let opener = null;

  function show(index) {
    current = (index + photos.length) % photos.length;
    const photo = photos[current];
    image.src = photo.src;
    image.alt = photo.alt;
    caption.textContent = photo.caption;
    count.textContent = `${photo.number} / ${total}`;
    dialog.setAttribute("aria-label", `Photo ${current + 1} of ${photos.length}`);
  }

  function open(index, link) {
    opener = link;
    show(index);
    dialog.showModal();
    document.documentElement.classList.add("photo-modal-open");
    closeButton.focus();
  }

  function close() {
    dialog.close();
  }

  links.forEach((link, index) => {
    link.addEventListener("click", (event) => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      event.stopPropagation();
      open(index, link);
    });
  });

  closeButton.addEventListener("click", close);
  prevButton.addEventListener("click", () => show(current - 1));
  nextButton.addEventListener("click", () => show(current + 1));

  dialog.addEventListener("click", (event) => {
    if (event.target === dialog || event.target === stage) close();
  });

  dialog.addEventListener("keydown", (event) => {
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      show(current - 1);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      show(current + 1);
    }
  });

  dialog.addEventListener("close", () => {
    document.documentElement.classList.remove("photo-modal-open");
    image.removeAttribute("src");
    image.alt = "";
    if (opener) opener.focus();
    opener = null;
  });
})();
