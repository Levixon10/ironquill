// Tiny DOM helpers shared by the views.
export function h(tag, attrs = {}, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v == null || v === false) continue;
    if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (k === 'class') el.className = v;
    else if (k in el && k !== 'list') el[k] = v;
    else el.setAttribute(k, v === true ? '' : v);
  }
  for (const kid of kids.flat()) if (kid != null && kid !== false) el.append(kid instanceof Node ? kid : String(kid));
  return el;
}

export function setHeader({ title = 'ironquill', back = null, action = null } = {}) {
  document.getElementById('title').textContent = title;
  const b = document.getElementById('back');
  b.hidden = !back;
  b.onclick = back ? () => (typeof back === 'function' ? back() : (location.hash = back)) : null;
  const a = document.getElementById('top-action');
  a.replaceChildren(...(action ? [action] : []));
}

let toastTimer;
export function toast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 1800);
}

export const fmtKg = (v) => (v === '' || v == null ? '–' : `${+v}`);
export const setLabel = (s, type = 'weight') =>
  type === 'reps' ? `${s.reps} reps` : `${fmtKg(s.kg)} kg × ${s.reps}`;

// Bottom sheet. Returns a close() function. onClose runs once when it closes.
export function openSheet(title, content, { onClose } = {}) {
  const root = document.getElementById('sheet-root');
  const close = () => { wrap.remove(); onClose?.(); };
  const wrap = h('div', { class: 'sheet-wrap', onclick: (e) => e.target === wrap && close() },
    h('div', { class: 'sheet' },
      h('div', { class: 'row sheet-head' }, h('b', { class: 'grow' }, title),
        h('button', { class: 'btn sm', onclick: close }, 'Close')),
      h('div', { class: 'sheet-body' }, content)));
  root.append(wrap);
  return close;
}
