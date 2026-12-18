import { h, setHeader, toast, openSheet, setLabel } from '../ui.js';
import { prettyDate } from '../dates.js';
import { exerciseHistory } from '../store.js';

let q = '';

export function exercisesView(store) {
  setHeader({ title: 'Exercises', action: h('button', { class: 'btn sm ghost', onclick: () => addCustom(store) }, '+ Custom') });
  const list = h('div', { class: 'card pick-list' });
  const render = () => {
    const words = q.toLowerCase().split(/\s+/).filter(Boolean);
    const items = store.exercises()
      .filter((e) => words.every((w) => `${e.name} ${e.muscle} ${e.equipment}`.toLowerCase().includes(w)))
      .sort((a, b) => a.name.localeCompare(b.name));
    list.replaceChildren(...items.map((e) => h('a', { class: 'pick-item', href: `#/exercise/${e.id}` },
      h('span', { class: 'avatar' }, e.name[0]),
      h('span', { class: 'grow' }, h('div', {}, e.name), h('div', { class: 'muted small' }, `${e.muscle} · ${e.equipment}${e.builtin ? '' : ' · custom'}`)))));
  };
  render();
  return h('div', {},
    h('input', { type: 'search', placeholder: 'Search exercises', value: q, oninput: (e) => { q = e.target.value; render(); }, style: 'margin-bottom:12px' }),
    list);
}

function addCustom(store) {
  const name = h('input', { type: 'text', placeholder: 'Exercise name' });
  const muscle = h('select', {}, [...new Set(store.exercises().map((e) => e.muscle)), 'Other'].sort()
    .filter((m, i, a) => a.indexOf(m) === i).map((m) => h('option', { value: m }, m)));
  const equip = h('select', {}, ['Barbell', 'Dumbbell', 'Machine', 'Cable', 'Bodyweight', 'Other'].map((m) => h('option', { value: m }, m)));
  const type = h('select', {}, h('option', { value: 'weight' }, 'Weight × reps'), h('option', { value: 'reps' }, 'Reps only'));
  const close = openSheet('Custom exercise', h('div', { class: 'stack' }, name, muscle, equip, type,
    h('button', { class: 'btn primary block', onclick: () => {
      if (!name.value.trim()) return toast('Give it a name');
      store.addCustomExercise({ name: name.value, muscle: muscle.value, equipment: equip.value, type: type.value });
      close(); toast('Exercise added'); window.dispatchEvent(new HashChangeEvent('hashchange'));
    } }, 'Add exercise')));
  setTimeout(() => name.focus(), 50);
}

export function exerciseDetailView(store, id) {
  const ex = store.exercise(id);
  setHeader({ title: ex.name, back: '#/exercises' });
  const hist = exerciseHistory(store, id);
  const isW = ex.type !== 'reps';
  const best = hist.flatMap((x) => x.sets).reduce((b, s) =>
    !b || (isW ? (+s.kg > +b.kg || (+s.kg === +b.kg && +s.reps > +b.reps)) : +s.reps > +b.reps) ? s : b, null);
  return h('div', {},
    h('div', { class: 'stats' },
      h('div', { class: 'stat' }, h('b', {}, hist.length), h('span', {}, 'sessions')),
      h('div', { class: 'stat' }, h('b', {}, best ? (isW ? `${+best.kg || 0}` : best.reps) : '–'), h('span', {}, isW ? 'heaviest kg' : 'most reps')),
      h('div', { class: 'stat' }, h('b', {}, hist.reduce((a, x) => a + x.sets.length, 0)), h('span', {}, 'sets'))),
    h('div', { class: 'muted small pad' }, `${ex.muscle} · ${ex.equipment}`),
    h('div', { class: 'section-title' }, 'History'),
    hist.length ? hist.map((x) => h('a', { class: 'card workout-card', href: `#/day/${x.date}` },
      h('b', {}, prettyDate(x.date)),
      h('div', { class: 'muted small' }, x.sets.map((s) => setLabel(s, ex.type)).join(' · '))))
      : h('div', { class: 'empty' }, 'Not logged yet.'));
}
