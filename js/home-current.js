(function () {
  'use strict';
  const filters = [...document.querySelectorAll('[data-filter]')];
  const groups = [...document.querySelectorAll('[data-month]')];
  const all = document.querySelector('[data-updates-all]');
  const empty = document.querySelector('[data-updates-empty]');
  let category = 'All';
  let expanded = false;
  function render() {
    let visible = 0;
    groups.forEach(group => {
      let count = 0;
      group.querySelectorAll('[data-room]').forEach(row => {
        const matches = category === 'All' || row.dataset.room === category;
        row.hidden = !matches;
        if (matches) count++;
      });
      group.hidden = !count || (group.hasAttribute('data-earlier') && !expanded);
      if (!group.hidden) visible += count;
    });
    filters.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.filter === category)));
    empty.hidden = visible > 0;
    all.textContent = expanded ? 'Show recent updates' : 'View all updates';
    all.setAttribute('aria-expanded', String(expanded));
  }
  filters.forEach(button => button.addEventListener('click', () => { category = button.dataset.filter; expanded = category !== 'All'; render(); }));
  all.addEventListener('click', () => { expanded = !expanded; render(); });
  render();
})();
