import { h, setHeader, toast, openSheet, setLabel } from '../ui.js';
import { prettyDate, todayKey } from '../dates.js';
import { fromTemplate } from '../store.js';
import { exerciseEditor } from './editor.js';

// One day's workout. Empty days offer: start from a routine, repeat a past workout, or start blank.
export function dayView(store, key) {
  setHeader({ title: key === todayKey() ? 'Today' : prettyDate(key), back: '#/' });
  const root = h('div');
  let doc = store.day(key);
  const save = () => store.setDay(key, doc);

  const render = () => {
    if (!doc.exercises.length) return root.replaceChildren(starter());
    const sub = h('div', { class: 'muted small day-sub' });
    const count = () => {
      const sets = doc.exercises.reduce((a, e) => a + e.sets.filter((s) => Number(s.reps) > 0).length, 0);
      sub.textContent = `${prettyDate(key)} · ${doc.exercises.length} exercises · ${sets} sets done`;
    };
    count();
    root.replaceChildren(
      sub,
      exerciseEditor(store, doc, { onChange: () => { save(); count(); if (!doc.exercises.length) render(); },
        previous: (exId) => store.previousSets(exId, key) }),
      h('div', { class: 'row day-actions' },
        h('button', { class: 'btn grow', onclick: saveAsRoutine }, 'Save as routine'),
        h('button', { class: 'btn danger', onclick: clear }, 'Clear day')));
  };

  const use = (template, what) => { doc = fromTemplate(template); save(); toast(`Loaded ${what} — just fill in your reps`); render(); };

  const starter = () => {
    const routines = store.routines();
    const past = store.pastWorkouts(key, 8);
    return h('div', {},
      h('div', { class: 'empty' }, 'Nothing logged for this day yet.'),
      h('button', { class: 'btn primary block', onclick: () => { doc = { exercises: [] }; root.replaceChildren(
        exerciseEditor(store, doc, { onChange: () => { save(); if (doc.exercises.length === 1) render(); }, previous: (exId) => store.previousSets(exId, key) })); } },
        '+ Start empty workout'),
      h('div', { class: 'section-title' }, 'Start from a routine'),
      routines.length
        ? routines.map((r) => h('button', { class: 'card tpl', onclick: () => use(r, r.name) },
            h('b', {}, r.name), h('div', { class: 'muted small' }, summary(store, r))))
        : h('div', { class: 'muted small pad' }, 'No routines yet — save one from any logged day, or make one in Routines.'),
      h('div', { class: 'section-title' }, 'Repeat a past workout'),
      past.length
        ? past.map((w) => h('button', { class: 'card tpl', onclick: () => use(w, prettyDate(w.date)) },
            h('b', {}, prettyDate(w.date)), h('div', { class: 'muted small' }, summary(store, w))))
        : h('div', { class: 'muted small pad' }, 'Your past workouts will show up here.'));
  };

  const saveAsRoutine = () => {
    const input = h('input', { type: 'text', placeholder: 'e.g. Push day', value: '' });
    const close = openSheet('Save as routine', h('div', { class: 'stack' },
      h('div', { class: 'muted small' }, 'Saves these exercises, set counts and weights. Next time pick it and just enter reps.'),
      input,
      h('button', { class: 'btn primary block', onclick: () => {
        const done = doc.exercises.map((e) => ({ exId: e.exId,
          sets: e.sets.map((s) => ({ kg: s.kg, reps: s.reps !== '' ? s.reps : (s.hint ?? '') })) }));
        store.saveRoutine({ name: input.value || 'Routine', exercises: done });
        close(); toast('Routine saved');
      } }, 'Save')));
    setTimeout(() => input.focus(), 50);
  };

  const clear = () => {
    const close = openSheet('Clear this day?', h('div', { class: 'stack' },
      h('div', { class: 'muted' }, 'This removes every exercise and set logged on this day.'),
      h('button', { class: 'btn danger block', onclick: () => { doc = { exercises: [] }; save(); close(); render(); } }, 'Yes, clear it')));
  };

  render();
  return root;
}

export function summary(store, w) {
  return w.exercises.map((e) => {
    const info = store.exercise(e.exId);
    const top = e.sets.find((s) => s.reps !== '' && s.reps != null);
    return `${e.sets.length}× ${info.name}${top ? ` (${setLabel(top, info.type)})` : ''}`;
  }).join(' · ');
}
