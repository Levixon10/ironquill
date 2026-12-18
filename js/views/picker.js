import { h, openSheet } from '../ui.js';

// Sheet to choose one or more exercises. Calls onPick(ids[]) when the user taps "Add".
export function pickExercises(store, onPick, { multi = true } = {}) {
  const chosen = new Set();
  let q = '', muscle = '';
  const list = h('div', { class: 'pick-list' });
  const addBtn = h('button', { class: 'btn primary block', disabled: true, onclick: () => { close(); onPick([...chosen]); } }, 'Add');
  const muscles = [...new Set(store.exercises().map((e) => e.muscle))].sort();

  const render = () => {
    const words = q.toLowerCase().split(/\s+/).filter(Boolean);
    const items = store.exercises()
      .filter((e) => !muscle || e.muscle === muscle)
      .filter((e) => words.every((w) => `${e.name} ${e.muscle} ${e.equipment}`.toLowerCase().includes(w)))
      .sort((a, b) => a.name.localeCompare(b.name));
    list.replaceChildren(...(items.length ? items.map((e) => h('button', {
      class: 'pick-item' + (chosen.has(e.id) ? ' on' : ''),
      onclick: () => {
        if (!multi) { close(); onPick([e.id]); return; }
        chosen.has(e.id) ? chosen.delete(e.id) : chosen.add(e.id);
        addBtn.disabled = !chosen.size;
        addBtn.textContent = chosen.size ? `Add ${chosen.size} exercise${chosen.size > 1 ? 's' : ''}` : 'Add';
        render();
      },
    }, h('span', { class: 'avatar' }, e.name[0]),
      h('span', { class: 'grow' }, h('div', {}, e.name), h('div', { class: 'muted small' }, `${e.muscle} · ${e.equipment}`)),
      h('span', { class: 'tick' }, chosen.has(e.id) ? '✓' : ''))) : [h('div', { class: 'empty' }, 'No match. Add it as a custom exercise in the Exercises tab.')]));
  };

  const body = h('div', { class: 'stack' },
    h('input', { type: 'search', placeholder: 'Search exercises', oninput: (e) => { q = e.target.value; render(); } }),
    h('select', { onchange: (e) => { muscle = e.target.value; render(); } },
      h('option', { value: '' }, 'All muscles'), muscles.map((m) => h('option', { value: m }, m))),
    list,
    multi && h('div', { class: 'sheet-foot' }, addBtn));
  const close = openSheet('Add exercise', body);
  render();
}
