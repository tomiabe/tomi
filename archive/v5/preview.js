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

