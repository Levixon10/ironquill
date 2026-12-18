import test from 'node:test';
import assert from 'node:assert/strict';
import { createStore, fromTemplate } from '../js/store.js';

const mem = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v) }; };

test('days persist and trained needs reps', () => {
  const s = mem();
  const a = createStore(s);
  a.setDay('2026-12-01', { exercises: [{ exId: 'squat-barbell', sets: [{ kg: 100, reps: '' }] }] });
  assert.equal(a.trained('2026-12-01'), false);
  a.setDay('2026-12-01', { exercises: [{ exId: 'squat-barbell', sets: [{ kg: 100, reps: 5 }] }] });
  const b = createStore(s);
  assert.deepEqual(b.trainedDays(), ['2026-12-01']);
});

test('empty day is removed', () => {
  const a = createStore(mem());
  a.setDay('2026-12-01', { exercises: [{ exId: 'x', sets: [{ reps: 1 }] }] });
  a.setDay('2026-12-01', { exercises: [] });
  assert.deepEqual(a.trainedDays(), []);
});

test('previousSets finds last logged sets before a date', () => {
  const a = createStore(mem());
  a.setDay('2026-12-01', { exercises: [{ exId: 'e', sets: [{ kg: 50, reps: 8 }] }] });
  a.setDay('2026-12-03', { exercises: [{ exId: 'e', sets: [{ kg: 55, reps: 6 }, { kg: 55, reps: '' }] }] });
  assert.deepEqual(a.previousSets('e', '2026-12-05'), [{ kg: 55, reps: 6 }]);
  assert.deepEqual(a.previousSets('e', '2026-12-03'), [{ kg: 50, reps: 8 }]);
});

test('routines save, update, delete', () => {
  const a = createStore(mem());
  const r = a.saveRoutine({ name: 'Push', exercises: [{ exId: 'e', sets: [{ kg: 40, reps: 10 }] }] });
  a.saveRoutine({ ...r, name: 'Push A' });
  assert.equal(a.routines().length, 1);
  assert.equal(a.routines()[0].name, 'Push A');
  a.deleteRoutine(r.id);
  assert.equal(a.routines().length, 0);
});

test('fromTemplate keeps weights and set count, blanks reps with hints', () => {
  const d = fromTemplate({ exercises: [{ exId: 'e', sets: [{ kg: 60, reps: 8 }, { kg: 60, reps: 7 }] }] });
  assert.deepEqual(d.exercises[0].sets, [{ kg: 60, reps: '', hint: 8 }, { kg: 60, reps: '', hint: 7 }]);
});

test('custom exercises get unique ids', () => {
  const a = createStore(mem());
  const x = a.addCustomExercise({ name: 'Landmine Press' });
  const y = a.addCustomExercise({ name: 'Landmine Press' });
  assert.notEqual(x.id, y.id);
  assert.equal(a.exercise(x.id).name, 'Landmine Press');
});

test('export/import round trip', () => {
  const a = createStore(mem());
  a.setDay('2026-12-01', { exercises: [{ exId: 'e', sets: [{ kg: 1, reps: 1 }] }] });
  const b = createStore(mem());
  b.importJSON(a.exportJSON());
  assert.deepEqual(b.trainedDays(), ['2026-12-01']);
  assert.throws(() => b.importJSON('{"a":1}'));
});

test('exerciseHistory lists sessions newest first', async () => {
  const { exerciseHistory } = await import('../js/store.js');
  const a = createStore(mem());
  a.setDay('2026-12-01', { exercises: [{ exId: 'e', sets: [{ kg: 50, reps: 8 }] }] });
  a.setDay('2026-12-04', { exercises: [{ exId: 'e', sets: [{ kg: 55, reps: 6 }, { kg: 55, reps: '' }] }] });
  const hst = exerciseHistory(a, 'e');
  assert.deepEqual(hst.map((x) => x.date), ['2026-12-04', '2026-12-01']);
  assert.equal(hst[0].sets.length, 1);
});
