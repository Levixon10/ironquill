import test from 'node:test';
import assert from 'node:assert/strict';
import { monthGrid, addDays, toKey, fromKey } from '../js/dates.js';

test('monthGrid starts on Monday and pads weeks', () => {
  const g = monthGrid(2026, 11); // December 2026 starts on Tuesday
  assert.equal(g[0][0], null);
  assert.equal(g[0][1], '2026-12-01');
  assert.ok(g.every((w) => w.length === 7));
  assert.equal(g.flat().filter(Boolean).length, 31);
});

test('addDays crosses months', () => {
  assert.equal(addDays('2026-12-31', 1), '2027-01-01');
  assert.equal(addDays('2026-03-01', -1), '2026-02-28');
});

test('toKey/fromKey round trip', () => {
  assert.equal(toKey(fromKey('2026-07-04')), '2026-07-04');
});
