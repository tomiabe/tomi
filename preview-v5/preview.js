const menu = document.querySelector('.menu-button');
const navigation = document.querySelector('#navigation');
menu.addEventListener('click', () => {
  const open = menu.getAttribute('aria-expanded') !== 'true';
  menu.setAttribute('aria-expanded', String(open));
  menu.textContent = open ? 'Close' : 'Menu';
  navigation.classList.toggle('is-open', open);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    menu.click();
    menu.focus();
  }
});
const systemTheme = window.matchMedia('(prefers-color-scheme: dark)');
const switcher = document.querySelector('.theme-switch');
let theme = localStorage.getItem('tomi-preview-theme') || 'system';
function applyTheme() {
  document.documentElement.dataset.doopTheme = theme === 'system' ? (systemTheme.matches ? 'dark' : 'light') : theme;
  switcher.dataset.active = theme;
  switcher.querySelectorAll('button').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.theme === theme)));
}
switcher.querySelectorAll('button').forEach(button => button.addEventListener('click', () => { theme = button.dataset.theme; localStorage.setItem('tomi-preview-theme', theme); applyTheme(); }));
systemTheme.addEventListener('change', applyTheme);
applyTheme();

const hero = document.querySelector('.hero');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
hero.addEventListener('pointermove', event => {
  if (reducedMotion.matches || event.pointerType !== 'mouse') return;
  const bounds = hero.getBoundingClientRect();
  hero.style.setProperty('--glow-x', `${((event.clientX - bounds.left) / bounds.width - .5) * 80}px`);
  hero.style.setProperty('--glow-y', `${((event.clientY - bounds.top) / bounds.height - .5) * 32}px`);
});
hero.addEventListener('pointerleave', () => {
  hero.style.setProperty('--glow-x', '0px');
  hero.style.setProperty('--glow-y', '0px');
});
