import { test } from 'node:test';
import assert from 'node:assert/strict';
import { maxCompare, rowDiffers, rowKeys, rowValue, toggleSelection, totalDelta, type Item } from '../src/features/compare-estimates/logic';
import { en, ar } from '../src/features/compare-estimates/strings';

const base: Item = {
  id: 'a',
  type: 'kitchen',
  area: 18,
  finish: 'premium',
  extras: ['demo', 'plumbing'],
  base: 3000,
  supervision: 300,
  total: 3300,
  low: 3100,
  high: 3600,
  weeks: [4, 6],
};
const same: Item = { ...base, id: 'b' };

test('two identical estimates have no differing rows', () => {
  for (const key of rowKeys) assert.equal(rowDiffers([base, same], key), false, key);
});

test('a single estimate never shows a difference', () => {
  for (const key of rowKeys) assert.equal(rowDiffers([base], key), false, key);
});

test('extras are compared as a set, so their order does not count as a difference', () => {
  const reordered: Item = { ...base, id: 'c', extras: ['plumbing', 'demo'] };
  assert.equal(rowDiffers([base, reordered], 'extras'), false);
  const fewer: Item = { ...base, id: 'd', extras: ['demo'] };
  assert.equal(rowDiffers([base, fewer], 'extras'), true);
});

test('a change in the price range or the weeks is flagged on that row only', () => {
  const later: Item = { ...base, id: 'e', weeks: [4, 8] };
  assert.equal(rowDiffers([base, later], 'weeks'), true);
  assert.equal(rowDiffers([base, later], 'range'), false);
  assert.equal(rowDiffers([base, later], 'total'), false);
  const wider: Item = { ...base, id: 'f', low: 3000 };
  assert.equal(rowDiffers([base, wider], 'range'), true);
});

test('row values are built from the raw numbers', () => {
  assert.equal(rowValue(base, 'area'), '18');
  assert.equal(rowValue(base, 'range'), '3100-3600');
});

test('toggling adds and removes, and refuses more than the maximum', () => {
  assert.deepEqual(toggleSelection([], 'a'), ['a']);
  assert.deepEqual(toggleSelection(['a', 'b'], 'a'), ['b']);
  assert.deepEqual(toggleSelection(['a', 'b', 'c'], 'd'), ['a', 'b', 'c']);
  assert.equal(maxCompare, 3);
});

test('toggling never mutates the list it was given', () => {
  const sel = ['a'];
  toggleSelection(sel, 'b');
  toggleSelection(sel, 'a');
  assert.deepEqual(sel, ['a']);
});

test('the total difference is shown in JOD and in per cent of the first total', () => {
  const dearer: Item = { ...base, id: 'g', total: 4125 };
  assert.deepEqual(totalDelta(base, dearer), { amount: 825, percent: 25 });
  const cheaper: Item = { ...base, id: 'h', total: 2640 };
  assert.deepEqual(totalDelta(base, cheaper), { amount: -660, percent: -20 });
});

test('a zero first total gives a zero percentage instead of infinity', () => {
  assert.deepEqual(totalDelta({ ...base, total: 0 }, { ...base, total: 100 }), { amount: 100, percent: 0 });
});

test('English and Arabic strings have the same keys', () => {
  const keys = (v: unknown, at = ''): string[] =>
    v && typeof v === 'object' ? Object.entries(v).flatMap(([k, x]) => keys(x, `${at}.${k}`)) : [at];
  assert.deepEqual(keys(ar).sort(), keys(en).sort());
});
