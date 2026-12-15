import { test } from 'node:test';
import assert from 'node:assert/strict';
import { addDays, checkRoom, cleanName, fill, parseDate, parseWeeks, schedule, weekStart, type Room } from '../src/features/project-timeline/logic';
import { en, ar } from '../src/features/project-timeline/strings';

const room = (id: string, weeks: number): Room => ({ id, name: `Room ${id}`, weeks });

test('one crew does the rooms one after another with no gap or overlap', () => {
  const plan = schedule([room('a', 3), room('b', 2), room('c', 2)], 1);
  assert.deepEqual(
    plan.items.map((i) => [i.id, i.crew, i.start, i.end]),
    [
      ['a', 1, 1, 3],
      ['b', 1, 4, 5],
      ['c', 1, 6, 7],
    ]
  );
  assert.equal(plan.weeks, 7);
});

test('two crews share the work and finish sooner than one crew', () => {
  const rooms = [room('a', 3), room('b', 2), room('c', 2), room('d', 2)];
  const two = schedule(rooms, 2);
  const one = schedule(rooms, 1);
  assert.ok(two.weeks < one.weeks);
  assert.deepEqual(
    two.items.map((i) => [i.id, i.crew, i.start, i.end]),
    [
      ['a', 1, 1, 3],
      ['b', 2, 1, 2],
      ['c', 2, 3, 4],
      ['d', 1, 4, 5],
    ]
  );
  assert.equal(two.weeks, 5);
});

test('no crew is ever booked on two rooms in the same week', () => {
  const rooms = [5, 1, 4, 2, 6, 3, 2, 1].map((w, i) => room(String(i), w));
  for (const crews of [1, 2, 3]) {
    const plan = schedule(rooms, crews);
    for (const a of plan.items) {
      for (const b of plan.items) {
        if (a === b || a.crew !== b.crew) continue;
        assert.ok(a.end < b.start || b.end < a.start, `crew ${a.crew}: ${a.id} overlaps ${b.id}`);
      }
    }
  }
});

test('the plan length is the last week in use, and an empty list plans nothing', () => {
  assert.deepEqual(schedule([], 2), { items: [], weeks: 0 });
  const plan = schedule([room('x', 4)], 3);
  assert.equal(plan.weeks, 4);
});

test('crew counts outside 1 to 3 are clamped, and nonsense falls back to one crew', () => {
  const rooms = [room('a', 2), room('b', 2)];
  assert.deepEqual(schedule(rooms, 9), schedule(rooms, 3));
  assert.deepEqual(schedule(rooms, 0), schedule(rooms, 1));
  assert.deepEqual(schedule(rooms, Number.NaN), schedule(rooms, 1));
});

test('cleanName trims and collapses spaces', () => {
  assert.equal(cleanName('  Living   room  '), 'Living room');
  assert.equal(cleanName('   '), '');
});

test('parseWeeks accepts only whole numbers from 1 to 6 in plain digits', () => {
  assert.equal(parseWeeks('1'), 1);
  assert.equal(parseWeeks(' 6 '), 6);
  for (const bad of ['0', '7', '-1', '2.5', '1e1', 'three', '', '  ', '100', '٣']) {
    assert.equal(parseWeeks(bad), null, JSON.stringify(bad));
  }
});

test('checkRoom reports which field is wrong, and the first problem only', () => {
  assert.deepEqual(checkRoom('  Hall ', '2'), { ok: true, name: 'Hall', weeks: 2 });
  assert.deepEqual(checkRoom('', '2'), { ok: false, field: 'name' });
  assert.deepEqual(checkRoom('x'.repeat(41), '2'), { ok: false, field: 'name' });
  assert.deepEqual(checkRoom('Hall', ''), { ok: false, field: 'weeks' });
  assert.deepEqual(checkRoom('', ''), { ok: false, field: 'name' });
});

test('parseDate accepts real calendar days and rejects the rest', () => {
  const d = parseDate('2026-02-28');
  assert.ok(d);
  assert.equal(d.getDate(), 28);
  assert.equal(parseDate('2026-02-30'), null);
  assert.equal(parseDate('2026-13-01'), null);
  assert.equal(parseDate('2026-1-5'), null);
  assert.equal(parseDate('05/01/2026'), null);
  assert.equal(parseDate(''), null);
});

test('weeks run on local calendar days across a month and a year boundary', () => {
  const start = new Date(2026, 11, 28); // 28 December 2026
  const w2 = weekStart(start, 2);
  assert.equal([w2.getFullYear(), w2.getMonth(), w2.getDate()].join('-'), '2027-0-4');
  const w1 = weekStart(start, 1);
  assert.equal(w1.getTime(), start.getTime());
  assert.equal(addDays(new Date(2027, 2, 27), 7).getMonth(), 3); // 27 March + 7 days = April
});

test('fill replaces known placeholders and keeps unknown ones', () => {
  assert.equal(fill('Weeks {a} to {b}', { a: 2, b: 5 }), 'Weeks 2 to 5');
  assert.equal(fill('Hello {who}', {}), 'Hello {who}');
});

test('English and Arabic strings have the same keys and sample rooms', () => {
  const keys = (v: unknown, at = ''): string[] =>
    v && typeof v === 'object' ? Object.entries(v).flatMap(([k, x]) => keys(x, `${at}.${k}`)) : [at];
  assert.deepEqual(keys(ar).sort(), keys(en).sort());
  assert.equal(ar.crewNames.length, en.crewNames.length);
  assert.equal(ar.samples.length, en.samples.length);
  assert.deepEqual(
    ar.samples.map((s) => s.weeks),
    en.samples.map((s) => s.weeks)
  );
});
