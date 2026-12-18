import { h, setHeader, toast } from '../ui.js';
import { todayKey } from '../dates.js';

export function moreView(store) {
  setHeader({ title: 'More' });
  const file = h('input', { type: 'file', accept: 'application/json,.json', hidden: true, onchange: async (e) => {
    const f = e.target.files[0]; if (!f) return;
    try { store.importJSON(await f.text()); toast('Backup restored'); location.hash = '#/'; }
    catch (err) { toast(err.message || 'Could not read that file'); }
  } });
  const download = () => {
    const url = URL.createObjectURL(new Blob([store.exportJSON()], { type: 'application/json' }));
    h('a', { href: url, download: `ironquill-backup-${todayKey()}.json` }).click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  return h('div', {},
    h('div', { class: 'section-title' }, 'Backup'),
    h('div', { class: 'card stack' },
      h('div', { class: 'muted small' }, 'Your log lives only in this browser. Download a backup now and then, and restore it on a new phone.'),
      h('button', { class: 'btn primary block', onclick: download }, 'Download backup'),
      h('button', { class: 'btn block', onclick: () => file.click() }, 'Restore from backup'),
      file),
    h('div', { class: 'section-title' }, 'About'),
    h('div', { class: 'card muted small' },
      'ironquill — a quiet lifting log. No timers, no accounts. ',
      h('a', { href: 'https://github.com/Levixon10/ironquill', style: 'color:var(--blue)' }, 'Source on GitHub')));
}
