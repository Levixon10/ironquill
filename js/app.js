import { createStore } from './store.js';
import { calendarView } from './views/calendar.js';

const store = createStore();
const view = document.getElementById('view');

const routes = [
  [/^#?\/?$/, 'calendar', () => calendarView(store)],
];

function route() {
  const hash = location.hash || '#/';
  for (const [re, tab, make] of routes) {
    const m = hash.match(re);
    if (!m) continue;
    document.querySelectorAll('.tabs a').forEach((a) => a.classList.toggle('on', a.dataset.tab === tab));
    view.replaceChildren(make(...m.slice(1)));
    window.scrollTo(0, 0);
    return;
  }
  location.hash = '#/';
}

window.addEventListener('hashchange', route);
route();
