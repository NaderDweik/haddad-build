import { test } from 'node:test';
import assert from 'node:assert/strict';
import { addDays, buildPlan, daysBetween, isYmd, planDays, readState, stages, statusOf, totals, ymd } from '../src/features/payment-schedule/logic';
import { en, ar } from '../src/features/payment-schedule/strings';

test('the stage shares add up to 100', () => {
  assert.equal(stages.reduce((a, s) => a + s.pct, 0), 100);
});

test('milestones add up to the total exactly, for awkward totals too', () => {
  for (const total of [1, 7, 999, 870.4, 12345.6, 45678.5]) {
    const plan = buildPlan(total, [3, 5], '2027-01-10');
    assert.equal(plan.reduce((a, m) => a + m.amount, 0), Math.round(total));
    assert.ok(plan.every((m) => Number.isInteger(m.amount)));
  }
});

test('the first milestone falls on the start day and the last on handover', () => {
  const plan = buildPlan(5000, [2, 3], '2027-03-01');
  assert.equal(plan[0].due, '2027-03-01');
  assert.equal(plan[plan.length - 1].due, addDays('2027-03-01', planDays([2, 3])));
  assert.deepEqual(plan.map((m) => m.due), [...plan.map((m) => m.due)].sort());
});

test('a job of two to three weeks is planned in whole days from the middle', () => {
  assert.equal(planDays([2, 3]), 18);
  assert.equal(planDays([10, 16]), 91);
});

test('dates roll across month, year and leap day', () => {
  assert.equal(addDays('2026-12-31', 1), '2027-01-01');
  assert.equal(addDays('2028-02-28', 1), '2028-02-29');
  assert.equal(addDays('2027-02-28', 1), '2027-03-01');
  assert.equal(daysBetween('2026-12-15', '2027-01-02'), 18);
});

test('a calendar day is validated, not just its shape', () => {
  assert.equal(isYmd('2028-02-29'), true);
  assert.equal(isYmd('2027-02-29'), false);
  assert.equal(isYmd('2026-13-01'), false);
  assert.equal(isYmd('15/12/2026'), false);
});

test('today is read in local time, so a late evening does not become tomorrow', () => {
  assert.equal(ymd(new Date(2026, 11, 15, 23, 30)), '2026-12-15');
  assert.equal(ymd(new Date(2026, 0, 3, 0, 5)), '2026-01-03');
});

test('status: paid wins, a missed day is overdue, a day that is due today or within two weeks is due', () => {
  const today = '2026-12-15';
  assert.equal(statusOf({ due: '2026-12-01' }, true, today), 'paid');
  assert.equal(statusOf({ due: '2026-12-14' }, false, today), 'overdue');
  assert.equal(statusOf({ due: '2026-12-15' }, false, today), 'due');
  assert.equal(statusOf({ due: '2026-12-29' }, false, today), 'due');
  assert.equal(statusOf({ due: '2026-12-30' }, false, today), 'later');
});

test('totals separate paid, still open and overdue', () => {
  const plan = buildPlan(1000, [2, 2], '2026-12-01');
  const today = '2026-12-20';
  const t = totals(plan, ['deposit'], today);
  assert.equal(t.paid, 200);
  assert.equal(t.open, 800);
  assert.equal(t.overdue, plan.filter((m) => m.id !== 'deposit' && m.due < today).reduce((a, m) => a + m.amount, 0));
});

test('saved state: junk is rejected, unknown stages are dropped, repeats are merged', () => {
  assert.equal(readState(null), null);
  assert.equal(readState('{not json'), null);
  assert.equal(readState('[]'), null);
  assert.equal(readState(JSON.stringify({ estimateId: 'a', start: '2026-02-30', paid: [] })), null);
  assert.equal(readState(JSON.stringify({ estimateId: 'a', start: '2026-02-01', paid: 'deposit' })), null);
  const ok = readState(JSON.stringify({ estimateId: 'a', start: '2026-02-01', paid: ['deposit', 'deposit', 'hacked', 7] }));
  assert.deepEqual(ok, { estimateId: 'a', start: '2026-02-01', paid: ['deposit'] });
});

test('English and Arabic strings have the same shape', () => {
  const keys = (o: object): string[] => Object.entries(o).flatMap(([k, v]) => (typeof v === 'object' && v ? keys(v).map((x) => `${k}.${x}`) : [k])).sort();
  assert.deepEqual(keys(ar), keys(en));
});
