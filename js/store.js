// All app data lives in one JSON object persisted to localStorage.
// workouts: { "YYYY-MM-DD": { exercises: [{ exId, sets: [{ kg, reps }] }] } }
// routines: [{ id, name, exercises: [{ exId, sets: [{ kg, reps }] }] }]
// custom:   [{ id, name, muscle, equipment, type }]
import { BUILTIN_EXERCISES, slug } from './exercises.js';

const KEY = 'ironquill.v1';
const empty = () => ({ version: 1, workouts: {}, routines: [], custom: [] });

export function createStore(storage = globalThis.localStorage) {
  let data;
  try { data = { ...empty(), ...JSON.parse(storage?.getItem(KEY) || '{}') }; } catch { data = empty(); }
  const save = () => storage?.setItem(KEY, JSON.stringify(data));
  const clone = (x) => JSON.parse(JSON.stringify(x));

  const api = {
    // ---- exercises
    exercises: () => [...BUILTIN_EXERCISES, ...data.custom],
    exercise: (id) => api.exercises().find((e) => e.id === id)
      || { id, name: id, muscle: 'Other', equipment: 'Other', type: 'weight' },
    addCustomExercise({ name, muscle = 'Other', equipment = 'Other', type = 'weight' }) {
      const base = 'custom-' + slug(name);
      let id = base, i = 2;
      while (api.exercises().some((e) => e.id === id)) id = `${base}-${i++}`;
      const ex = { id, name: name.trim(), muscle, equipment, type };
      data.custom.push(ex); save();
      return ex;
    },

    // ---- workouts
    day: (key) => clone(data.workouts[key] || { exercises: [] }),
    setDay(key, day) {
      const cleaned = { ...day, exercises: day.exercises.filter((e) => e.exId) };
      if (!cleaned.exercises.length) delete data.workouts[key];
      else data.workouts[key] = clone(cleaned);
      save();
    },
    // A day counts as trained when at least one set has reps logged.
    trained: (key) => !!data.workouts[key]?.exercises.some((e) => e.sets.some((s) => Number(s.reps) > 0)),
    trainedDays: () => Object.keys(data.workouts).filter(api.trained).sort(),
    pastWorkouts(beforeKey, limit = 20) {
      return api.trainedDays().filter((k) => !beforeKey || k !== beforeKey).reverse().slice(0, limit)
        .map((k) => ({ date: k, ...api.day(k) }));
    },
    // Most recent sets logged for an exercise before a date (for the "previous" column).
    previousSets(exId, beforeKey) {
      const keys = api.trainedDays().filter((k) => k < beforeKey).reverse();
      for (const k of keys) {
        const ex = data.workouts[k].exercises.find((e) => e.exId === exId);
        const done = ex?.sets.filter((s) => Number(s.reps) > 0);
        if (done?.length) return clone(done);
      }
      return [];
    },

    // ---- routines
    routines: () => clone(data.routines),
    saveRoutine({ id, name, exercises }) {
      const r = { id: id || 'r' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
        name: name.trim() || 'Routine',
        exercises: exercises.map((e) => ({ exId: e.exId, sets: e.sets.map((s) => ({ kg: s.kg ?? '', reps: s.reps ?? '' })) })) };
      const i = data.routines.findIndex((x) => x.id === r.id);
      if (i >= 0) data.routines[i] = r; else data.routines.push(r);
      save();
      return clone(r);
    },
    deleteRoutine(id) { data.routines = data.routines.filter((r) => r.id !== id); save(); },

    // ---- backup
    exportJSON: () => JSON.stringify(data, null, 2),
    importJSON(text) {
      const parsed = JSON.parse(text);
      if (typeof parsed !== 'object' || !parsed.workouts) throw new Error('Not an ironquill backup');
      data = { ...empty(), ...parsed }; save();
    },
  };
  return api;
}

// Turn a template (routine or past workout) into a fresh day: same exercises, same set count,
// weights carried over, reps left blank with the old value kept as a hint.
export function fromTemplate(template) {
  return {
    exercises: template.exercises.map((e) => ({
      exId: e.exId,
      sets: (e.sets.length ? e.sets : [{}]).map((s) => ({ kg: s.kg ?? '', reps: '', hint: s.reps ?? '' })),
    })),
  };
}

// Every logged session of one exercise, newest first: [{ date, sets }].
export function exerciseHistory(store, exId) {
  return store.trainedDays().reverse().flatMap((date) => {
    const ex = store.day(date).exercises.find((e) => e.exId === exId);
    const sets = ex?.sets.filter((s) => Number(s.reps) > 0) || [];
    return sets.length ? [{ date, sets }] : [];
  });
}
