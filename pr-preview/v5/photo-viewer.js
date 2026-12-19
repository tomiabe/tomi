(() => {
  const buttons = [...document.querySelectorAll('.photo-open')];
  if (!buttons.length || typeof HTMLDialogElement === 'undefined') return;
  const dialog = document.createElement('dialog');
  dialog.className = 'photo-viewer';
  dialog.setAttribute('aria-label', 'Photograph viewer');
  dialog.innerHTML = '<div class="photo-viewer-header"><span class="photo-viewer-count"></span><button class="viewer-button" type="button" data-close>Close</button></div><div class="photo-viewer-stage"><img class="photo-viewer-image" alt=""></div><div class="photo-viewer-footer"><p class="photo-viewer-caption"></p><div class="photo-viewer-controls"><button class="viewer-button" type="button" data-prev>Previous</button><button class="viewer-button" type="button" data-next>Next</button></div></div>';
  document.body.append(dialog);
  const image = dialog.querySelector('.photo-viewer-image'), caption = dialog.querySelector('.photo-viewer-caption'), count = dialog.querySelector('.photo-viewer-count');
  let selected = 0, opener = null;
  function show(index) {
    selected = (index + buttons.length) % buttons.length;
    const fig = buttons[selected].closest('figure'), source = fig.querySelector('img');
    image.src = source.currentSrc || source.src; image.alt = source.alt;
    caption.textContent = fig.querySelector('figcaption')?.textContent || '';
    count.textContent = `${selected + 1} of ${buttons.length}`;
  }
  buttons.forEach((button,index) => button.addEventListener('click', () => { opener=button; show(index); dialog.showModal(); dialog.querySelector('[data-close]').focus(); }));
  dialog.querySelector('[data-close]').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => { if (event.target === dialog || event.target.classList.contains('photo-viewer-stage')) dialog.close(); });
  dialog.querySelector('[data-prev]').addEventListener('click', () => show(selected-1));
  dialog.querySelector('[data-next]').addEventListener('click', () => show(selected+1));
  dialog.addEventListener('keydown', e => { if(e.key==='ArrowLeft'){ e.preventDefault(); show(selected-1); } if(e.key==='ArrowRight'){ e.preventDefault(); show(selected+1); } });
  dialog.addEventListener('close', () => opener?.focus());
})();
