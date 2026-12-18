import { createStore } from './store.js';
import { calendarView } from './views/calendar.js';
import { dayView } from './views/day.js';
import { exercisesView, exerciseDetailView } from './views/exercises.js';
import { moreView } from './views/more.js';
import { routinesView, routineEditView } from './views/routines.js';

const store = createStore();
const view = document.getElementById('view');

const routes = [
  [/^#?\/?$/, 'calendar', () => calendarView(store)],
  [/^#\/day\/(\d{4}-\d\d-\d\d)$/, 'calendar', (k) => dayView(store, k)],
  [/^#\/routines$/, 'routines', () => routinesView(store)],
  [/^#\/routine\/([\w-]+)$/, 'routines', (id) => routineEditView(store, id)],
  [/^#\/exercises$/, 'exercises', () => exercisesView(store)],
  [/^#\/exercise\/([\w-]+)$/, 'exercises', (id) => exerciseDetailView(store, id)],
  [/^#\/more$/, 'more', () => moreView(store)],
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

if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js');
