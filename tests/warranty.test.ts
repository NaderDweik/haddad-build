import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MAX_ITEMS, addMonths, coverEnd, draftFix, readList, sortItems, statusOf, validateNew, ymd, type DraftCopy, type Item } from '../src/features/warranty/logic';
import { en, ar } from '../src/features/warranty/strings';

const today = '2026-12-15';
const item = (over: Partial<Item> = {}): Item => ({ id: 'a', item: 'Kitchen tap', trade: 'plumbing', handover: '2026-06-01', months: 12, ...over });

test('months roll over the year and keep the day where the month is shorter', () => {
  assert.equal(addMonths('2026-08-31', 6), '2027-02-28');
  assert.equal(addMonths('2028-02-29', 12), '2029-02-28');
  assert.equal(addMonths('2026-12-15', 6), '2027-06-15');
  assert.equal(addMonths('2026-01-10', 24), '2028-01-10');
});

test('the cover ends on the day before the same date, months later', () => {
  assert.equal(coverEnd('2026-03-01', 12), '2027-02-28');
  assert.equal(coverEnd('2026-06-01', 6), '2026-11-30');
});

test('status: active, ending within sixty days, expired after the last covered day', () => {
  assert.deepEqual(statusOf(item({ handover: '2026-01-01', months: 24 }), today), { days: 381, status: 'active', end: '2027-12-31' });
  assert.equal(statusOf(item({ handover: '2025-12-20', months: 12 }), today).status, 'ending');
  assert.equal(statusOf(item({ handover: '2025-12-16', months: 12 }), today).days, 0);
  assert.equal(statusOf(item({ handover: '2025-12-16', months: 12 }), today).status, 'ending');
  assert.equal(statusOf(item({ handover: '2025-12-14', months: 12 }), today).status, 'expired');
});

test('the list puts covered items first, soonest ending at the top, and expired ones last', () => {
  const list = [
    item({ id: 'old', item: 'Old door', handover: '2024-01-01', months: 6 }),
    item({ id: 'late', item: 'Paint', handover: '2026-01-01', months: 12 }),
    item({ id: 'soon', item: 'Tiles', handover: '2026-03-01', months: 12 }),
  ];
  assert.deepEqual(sortItems(list, today).map((i) => i.id), ['late', 'soon', 'old']);
});

test('a new item is trimmed and checked: no future handover, known trade and cover, limit', () => {
  const good = { item: '  Bathroom   extractor ', trade: 'electrical', handover: '2026-11-01', months: '12' };
  const ok = validateNew(good, 0, today);
  assert.ok(ok.ok);
  assert.equal(ok.ok && ok.item.item, 'Bathroom extractor');
  assert.equal(ok.ok && ok.item.months, 12);
  assert.deepEqual(validateNew({ ...good, item: ' a ' }, 0, today), { ok: false, why: 'item' });
  assert.deepEqual(validateNew({ ...good, trade: 'roofing' }, 0, today), { ok: false, why: 'trade' });
  assert.deepEqual(validateNew({ ...good, handover: '2026-02-30' }, 0, today), { ok: false, why: 'date' });
  assert.deepEqual(validateNew({ ...good, handover: '2027-01-01' }, 0, today), { ok: false, why: 'future' });
  assert.deepEqual(validateNew({ ...good, months: '18' }, 0, today), { ok: false, why: 'cover' });
  assert.deepEqual(validateNew(good, MAX_ITEMS, today), { ok: false, why: 'full' });
});

test('saved list: junk is ignored, bad entries are dropped, duplicates and extras are capped', () => {
  assert.deepEqual(readList(null), []);
  assert.deepEqual(readList('{"not":"a list"}'), []);
  assert.deepEqual(readList('{broken'), []);
  const good = { id: 'x1', item: 'Door', trade: 'joinery', handover: '2026-02-01', months: 6 };
  const bad = [{ ...good, id: 'x2', trade: 'roofing' }, { ...good, id: 'x3', handover: '2026-02-31' }, { ...good, id: 'x4', months: 3 }, { ...good, id: 'x1' }];
  assert.deepEqual(readList(JSON.stringify([good, ...bad])).map((i) => i.id), ['x1']);
  const many = Array.from({ length: MAX_ITEMS + 10 }, (_, n) => ({ ...good, id: `m${n}` }));
  assert.equal(readList(JSON.stringify(many)).length, MAX_ITEMS);
});

const copy: DraftCopy = {
  tradeNames: { plumbing: 'Plumbing', electrical: 'Electrical', tiling: 'Tiling', joinery: 'Joinery', paint: 'Paint', general: 'General' },
  hello: 'Hello,', intro: 'I would like to report a fault under the handover warranty.', item: 'Item: {item} ({trade})', dates: 'Handover {handover}, covered until {end}.',
  fault: 'What is wrong: {note}', blank: '(describe the fault here)', noticed: 'Noticed on {date}.', ask: 'Please arrange a visit.',
  expired: 'The cover ended on {end}.', thanks: 'Thank you.',
};

test('the fix request carries the item, the cover dates and the note, and says what is missing', () => {
  const text = draftFix(item(), '  Dripping   under the sink ', today, copy);
  assert.match(text, /Item: Kitchen tap \(Plumbing\)/);
  assert.match(text, /covered until 2027-05-31/);
  assert.match(text, /What is wrong: Dripping under the sink/);
  assert.match(draftFix(item(), '   ', today, copy), /describe the fault here/);
});

test('an expired item gets the expired line instead of the request for a visit', () => {
  const text = draftFix(item({ handover: '2024-01-01' }), 'Crack', today, copy);
  assert.match(text, /The cover ended on 2024-12-31/);
  assert.doesNotMatch(text, /Please arrange a visit/);
});

test('the note is cut to 300 characters', () => {
  assert.equal(draftFix(item(), 'x'.repeat(500), today, copy).split('What is wrong: ')[1].split('\n')[0].length, 300);
});

test('today is read in local time', () => {
  assert.equal(ymd(new Date(2026, 11, 15, 23, 45)), '2026-12-15');
});

test('English and Arabic strings have the same shape', () => {
  const keys = (o: object): string[] => Object.entries(o).flatMap(([k, v]) => (typeof v === 'object' && v ? keys(v).map((x) => `${k}.${x}`) : [k])).sort();
  assert.deepEqual(keys(ar), keys(en));
});
