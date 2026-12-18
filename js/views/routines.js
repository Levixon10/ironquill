import { h, setHeader, toast, openSheet } from '../ui.js';
import { todayKey } from '../dates.js';
import { fromTemplate } from '../store.js';
import { exerciseEditor } from './editor.js';
import { summary } from './day.js';

export function routinesView(store) {
  setHeader({ title: 'Routines', action: h('a', { class: 'btn sm ghost', href: '#/routine/new' }, '+ New') });
  const list = store.routines();
  return h('div', {},
    list.length ? list.map((r) => h('div', { class: 'card' },
      h('div', { class: 'row' }, h('b', { class: 'grow' }, r.name),
        h('a', { class: 'btn sm', href: `#/routine/${r.id}` }, 'Edit')),
      h('div', { class: 'muted small tpl-sum' }, summary(store, r) || 'No exercises'),
      h('button', { class: 'btn primary block', onclick: () => startToday(store, r) }, 'Start today')))
      : h('div', { class: 'empty' }, 'No routines yet.', h('br'), 'Make one here, or log a day and tap “Save as routine”.'),
    h('a', { class: 'btn ghost block', href: '#/routine/new' }, '+ New routine'));
}

function startToday(store, r) {
  const k = todayKey();
  const go = () => { store.setDay(k, fromTemplate(r)); location.hash = `#/day/${k}`; toast(`Loaded ${r.name}`); };
  if (!store.day(k).exercises.length) return go();
  const close = openSheet('Replace today’s workout?', h('div', { class: 'stack' },
    h('div', { class: 'muted' }, 'You already logged something today. Loading this routine replaces it.'),
    h('button', { class: 'btn primary block', onclick: () => { close(); go(); } }, 'Replace'),
    h('a', { class: 'btn block', href: `#/day/${k}`, onclick: () => close() }, 'Open today instead')));
}

export function routineEditView(store, id) {
  const existing = id === 'new' ? null : store.routines().find((r) => r.id === id);
  if (id !== 'new' && !existing) { location.hash = '#/routines'; return h('div'); }
  const doc = existing || { name: '', exercises: [] };
  setHeader({ title: existing ? 'Edit routine' : 'New routine', back: '#/routines' });

  const name = h('input', { type: 'text', placeholder: 'Routine name (e.g. Leg day)', value: doc.name });
  const save = () => {
    if (!doc.exercises.length) return toast('Add at least one exercise');
    store.saveRoutine({ ...doc, name: name.value });
    toast('Routine saved');
    location.hash = '#/routines';
  };
  return h('div', { class: 'stack' },
    name,
    h('div', { class: 'muted small' }, 'Set the exercises, number of sets and weights. Reps are optional targets.'),
    exerciseEditor(store, doc, { onChange: () => {} }),
    h('button', { class: 'btn primary block', onclick: save }, 'Save routine'),
    existing && h('button', { class: 'btn danger block', onclick: () => {
      store.deleteRoutine(existing.id); toast('Routine deleted'); location.hash = '#/routines'; } }, 'Delete routine'));
}
