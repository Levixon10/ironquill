import { h, fmtKg } from '../ui.js';
import { pickExercises } from './picker.js';

// Editable list of exercises with set rows. Mutates doc.exercises in place and calls
// onChange() after every edit. previous(exId) may return last time's sets for the PREVIOUS column.
export function exerciseEditor(store, doc, { onChange, previous = null }) {
  const root = h('div');

  const render = () => {
    root.replaceChildren(
      ...doc.exercises.map((ex, i) => block(ex, i)),
      h('button', { class: 'btn ghost block', onclick: add }, '+ Add exercise'));
  };
  const changed = (structural) => { onChange(); if (structural) render(); };

  const add = () => pickExercises(store, (ids) => {
    for (const exId of ids) {
      const prev = previous?.(exId) || [];
      const sets = prev.length ? prev.map((s) => ({ kg: s.kg ?? '', reps: '', hint: s.reps })) : [{ kg: '', reps: '' }];
      doc.exercises.push({ exId, sets });
    }
    changed(true);
  });

  const block = (ex, i) => {
    const info = store.exercise(ex.exId);
    const isW = info.type !== 'reps';
    const prev = previous?.(ex.exId) || null;
    const move = (d) => { const j = i + d; if (j < 0 || j >= doc.exercises.length) return;
      [doc.exercises[i], doc.exercises[j]] = [doc.exercises[j], doc.exercises[i]]; changed(true); };

    const rows = ex.sets.map((s, si) => {
      const p = prev?.[si];
      const kg = isW && h('input', { class: 'num', type: 'number', inputMode: 'decimal', step: 'any', min: 0,
        value: s.kg ?? '', placeholder: p ? fmtKg(p.kg) : 'kg', 'aria-label': `Set ${si + 1} kg`,
        oninput: (e) => { s.kg = e.target.value; changed(); } });
      const reps = h('input', { class: 'num', type: 'number', inputMode: 'numeric', min: 0,
        value: s.reps ?? '', placeholder: s.hint !== '' && s.hint != null ? s.hint : (p ? p.reps : 'reps'), 'aria-label': `Set ${si + 1} reps`,
        oninput: (e) => { s.reps = e.target.value; previous && row.classList.toggle('done', Number(s.reps) > 0); changed(); } });
      // Tick fills the row from its hints (same as last time) or clears the reps.
      const tick = h('button', { class: 'set-tick', 'aria-label': 'Same as last time', onclick: () => {
        if (Number(s.reps) > 0) { s.reps = ''; }
        else {
          s.reps = reps.placeholder && reps.placeholder !== 'reps' ? reps.placeholder : '';
          if (isW && (s.kg === '' || s.kg == null) && kg.placeholder !== 'kg' && kg.placeholder !== '–') s.kg = kg.placeholder;
        }
        changed(true);
      } }, '✓');
      const row = h('div', { class: 'set-row' + (isW ? '' : ' bw') + (previous ? '' : ' plan') + (Number(s.reps) > 0 ? ' done' : '') },
        h('span', { class: 'set-n' }, si + 1),
        previous && h('span', { class: 'prev' }, p ? (isW ? `${fmtKg(p.kg)} × ${p.reps}` : `${p.reps}`) : '–'),
        kg, reps, previous ? tick : h('span'),
        h('button', { class: 'set-del', 'aria-label': 'Delete set', onclick: () => { ex.sets.splice(si, 1); changed(true); } }, '×'));
      return row;
    });

    return h('div', { class: 'card ex-block' },
      h('div', { class: 'row' },
        h('span', { class: 'avatar' }, info.name[0]),
        h('div', { class: 'grow' }, h('div', { class: 'ex-name' }, info.name), h('div', { class: 'muted small' }, info.muscle)),
        h('button', { class: 'mini', 'aria-label': 'Move up', onclick: () => move(-1) }, '↑'),
        h('button', { class: 'mini', 'aria-label': 'Move down', onclick: () => move(1) }, '↓'),
        h('button', { class: 'mini danger', 'aria-label': 'Remove exercise', onclick: () => { doc.exercises.splice(i, 1); changed(true); } }, '✕')),
      h('div', { class: 'set-row head' + (isW ? '' : ' bw') },
        h('span', {}, 'SET'), previous && h('span', { class: 'prev' }, 'PREVIOUS'), isW && h('span', {}, 'KG'), h('span', {}, 'REPS'), h('span'), h('span')),
      rows,
      h('button', { class: 'btn sm add-set', onclick: () => {
        const last = ex.sets[ex.sets.length - 1];
        ex.sets.push({ kg: last?.kg ?? '', reps: '', hint: last?.hint ?? '' });
        changed(true);
      } }, '+ Add set'));
  };

  render();
  return root;
}
