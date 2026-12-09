(function () {
  'use strict';
  const filters = [...document.querySelectorAll('[data-filter]')];
  let groups = [...document.querySelectorAll('[data-month]')];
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

  // The static list is a fallback when the editable content file is unavailable.
  fetch('/previews/v2/content/recent.json').then(response => {
    if (!response.ok) throw new Error('Updates unavailable');
    return response.json();
  }).then(items => {
    if (!Array.isArray(items)) return;
    const months = new Map();
    items.forEach(item => {
      if (!item || !['Journal', 'Work', 'Studio', 'Photos'].includes(item.room) ||
          typeof item.title !== 'string' || typeof item.url !== 'string' ||
          !/^\d{4}-\d{2}-\d{2}$/.test(item.date)) return;
      const date = new Date(item.date + 'T00:00:00Z');
      const url = new URL(item.url, location.origin);
      if (Number.isNaN(date.valueOf()) || !['http:', 'https:'].includes(url.protocol)) return;
      const key = item.date.slice(0, 7);
      if (!months.has(key)) months.set(key, []);
      months.get(key).push({ ...item, date, url });
    });
    if (!months.size) return;
    const fragment = document.createDocumentFragment();
    [...months.keys()].sort().reverse().forEach((key, index) => {
      const group = document.createElement('div');
      group.className = 'update-month';
      group.dataset.month = '';
      if (index) group.dataset.earlier = '';
      const heading = document.createElement('h3');
      heading.textContent = new Intl.DateTimeFormat('en-AU', { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(months.get(key)[0].date);
      const list = document.createElement('ul');
      list.className = 'update-list';
      months.get(key).sort((a, b) => b.date - a.date).forEach(item => {
        const row = document.createElement('li'); row.dataset.room = item.room;
        const link = document.createElement('a'); link.href = item.url.href;
        if (item.url.origin !== location.origin) { link.target = '_blank'; link.rel = 'noopener noreferrer'; }
        const type = document.createElement('span'); type.className = 'update-type'; type.textContent = item.room;
        const title = document.createElement('strong'); title.textContent = item.title;
        const time = document.createElement('time'); time.dateTime = item.date.toISOString().slice(0, 10);
        time.textContent = new Intl.DateTimeFormat('en-AU', { day: 'numeric', month: 'short', timeZone: 'UTC' }).format(item.date);
        link.append(type, title, time); row.append(link); list.append(row);
      });
      group.append(heading, list); fragment.append(group);
    });
    groups.forEach(group => group.remove());
    empty.before(fragment);
    groups = [...document.querySelectorAll('[data-month]')];
    render();
  }).catch(() => {});
})();
