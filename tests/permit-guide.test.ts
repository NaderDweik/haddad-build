import { test } from 'node:test';
import assert from 'node:assert/strict';
import { clearType, doneCount, parseProgress, percent, plan, setChecked, stepIds, workTypes, type Progress } from '../src/features/permit-guide/logic';
import { en, ar } from '../src/features/permit-guide/strings';

test('missing, broken or odd storage gives an empty checklist', () => {
  assert.deepEqual(parseProgress(null), {});
  assert.deepEqual(parseProgress(''), {});
  assert.deepEqual(parseProgress('{not json'), {});
  assert.deepEqual(parseProgress('[1,2,3]'), {});
  assert.deepEqual(parseProgress('"kitchen"'), {});
});

test('saved steps that do not belong to a kind of work are dropped', () => {
  const raw = JSON.stringify({
    kitchen: ['gas', 'engineer', 'gas', 'contract', 42],
    garden: ['contract'],
    electrical: 'contract',
  });
  // engineer does not apply to a kitchen, the duplicate and the number are dropped, the unknown kind is ignored.
  assert.deepEqual(parseProgress(raw), { kitchen: ['contract', 'gas'] });
});

test('ticking a step keeps the plan order and unticking removes it', () => {
  let p: Progress = {};
  p = setChecked(p, 'walls', 'permit', true);
  p = setChecked(p, 'walls', 'contract', true);
  assert.deepEqual(p.walls, ['contract', 'permit']);
  p = setChecked(p, 'walls', 'permit', false);
  assert.deepEqual(p.walls, ['contract']);
  assert.deepEqual(setChecked(p, 'walls', 'contract', true), p);
});

test('progress is counted per kind of work and is never above 100 per cent', () => {
  const p: Progress = { bathroom: [...plan.bathroom] };
  assert.equal(doneCount(p, 'bathroom'), plan.bathroom.length);
  assert.equal(percent(p, 'bathroom'), 100);
  assert.equal(percent(p, 'finishes'), 0); // other kinds keep their own tick marks
  assert.equal(percent({}, 'walls'), 0);
});

test('clearing one kind of work leaves the others alone', () => {
  const p: Progress = { kitchen: ['contract'], walls: ['scope'] };
  assert.deepEqual(clearType(p, 'kitchen'), { walls: ['scope'] });
});

test('every kind of work has steps that exist and are listed once', () => {
  for (const t of workTypes) {
    assert.equal(new Set(plan[t]).size, plan[t].length, t);
    for (const s of plan[t]) assert.ok((stepIds as readonly string[]).includes(s), `${t}:${s}`);
  }
  assert.ok(plan.walls.includes('engineer'), 'walls need an engineer');
});

test('English and Arabic strings have the same shape', () => {
  const shape = (o: object): string[] => Object.entries(o).flatMap(([k, v]) => (typeof v === 'object' && v ? shape(v).map((x) => `${k}.${x}`) : [k]));
  assert.deepEqual(shape(ar).sort(), shape(en).sort());
});
