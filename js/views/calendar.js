import { h, setHeader } from '../ui.js';
import { monthGrid, todayKey, fromKey, MONTHS, WEEKDAYS, prettyDate } from '../dates.js';

let shown = null; // {y, m} month currently on screen, kept between visits

export function calendarView(store) {
  const today = todayKey();
  if (!shown) { const d = fromKey(today); shown = { y: d.getFullYear(), m: d.getMonth() }; }
  setHeader({ title: 'Calendar' });

  const trained = new Set(store.trainedDays());
  const root = h('div');

  const render = () => {
    const { y, m } = shown;
    const prefix = `${y}-${String(m + 1).padStart(2, '0')}`;
    const monthCount = [...trained].filter((k) => k.startsWith(prefix)).length;

    const grid = h('div', { class: 'cal-grid' },
      WEEKDAYS.map((w) => h('div', { class: 'cal-wd' }, w[0])),
      monthGrid(y, m).flat().map((k) => k
        ? h('a', { href: `#/day/${k}`, class: ['cal-day', k === today && 'today', trained.has(k) && 'done', k > today && 'future'].filter(Boolean).join(' ') },
            h('span', {}, fromKey(k).getDate()), h('i', { class: 'dot' }))
        : h('div')));

    const head = h('div', { class: 'row cal-head' },
      h('button', { class: 'icon-btn', 'aria-label': 'Previous month', onclick: () => step(-1) }, '‹'),
      h('div', { class: 'grow cal-title' }, `${MONTHS[m]} ${y}`),
      h('button', { class: 'icon-btn', 'aria-label': 'Next month', onclick: () => step(1) }, '›'));

    const stats = h('div', { class: 'stats' },
      stat(monthCount, 'this month'),
      stat(weekStreak(trained, today), 'week streak'),
      stat(trained.size, 'all time'));

    const recent = store.pastWorkouts(null, 5);
    root.replaceChildren(
      h('div', { class: 'card' }, head, grid),
      stats,
      h('a', { class: 'btn primary block', href: `#/day/${today}` }, trained.has(today) ? 'Open today’s workout' : '+ Log today’s workout'),
      h('div', { class: 'section-title' }, 'Recent'),
      ...(recent.length ? recent.map((w) => workoutCard(store, w)) : [h('div', { class: 'empty' }, 'No workouts yet. Tap a day to log one.')]),
    );
  };
  const step = (n) => {
    const d = new Date(shown.y, shown.m + n, 1);
    shown = { y: d.getFullYear(), m: d.getMonth() };
    render();
  };
  render();
  return root;
}

const stat = (n, label) => h('div', { class: 'stat' }, h('b', {}, n), h('span', {}, label));

// Consecutive weeks (Mon–Sun) with at least one workout, counting back from this week
// (this week only counts against you once it is over).
function weekStreak(trained, today) {
  const monday = (k) => { const d = fromKey(k); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return d.getTime(); };
  const weeks = new Set([...trained].map(monday));
  let w = monday(today), n = 0;
  if (!weeks.has(w)) w -= 7 * 864e5;
  while (weeks.has(w)) { n++; w -= 7 * 864e5; }
  return n;
}

export function workoutCard(store, w) {
  const sets = w.exercises.reduce((a, e) => a + e.sets.filter((s) => Number(s.reps) > 0).length, 0);
  return h('a', { class: 'card workout-card', href: `#/day/${w.date}` },
    h('div', { class: 'row' }, h('b', { class: 'grow' }, prettyDate(w.date)), h('span', { class: 'muted small' }, `${sets} sets`)),
    h('div', { class: 'muted small' }, w.exercises.map((e) => store.exercise(e.exId).name).join(' · ')));
}
