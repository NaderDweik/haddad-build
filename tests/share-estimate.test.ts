import { test } from 'node:test';
import assert from 'node:assert/strict';
import { decodeLink, encodeLink, localDay, markAt, MAX_LINK, toItem, toShared, validShared, type Shared } from '../src/features/share-estimate/logic';
import { en, ar } from '../src/features/share-estimate/strings';
import type { SavedEstimate } from '../src/site/estimates';

const good: Shared = { t: 'kitchen', a: 14, f: 'premium', x: ['demo', 'electrical'], s: '2026-12-10', tot: 6480, base: 5460, sup: 480, lo: 5830, hi: 7450, w: [3, 5] };
const clone = (patch: Record<string, unknown>) => ({ ...good, ...patch });

const saved: SavedEstimate = {
  id: 'e1',
  savedAt: new Date(2026, 11, 10, 23, 40).toISOString(),
  type: 'kitchen',
  area: 14,
  finish: 'premium',
  extras: ['demo', 'electrical'],
  estimate: { base: 5460.4, extras: [], supervision: 480.2, total: 6480.3, low: 5830, high: 7450, weeks: [3, 5] },
};

test('a link round-trips the figures and stays URL-safe', () => {
  const link = encodeLink(good);
  assert.ok(link);
  assert.match(link, /^[A-Za-z0-9_-]+$/);
  assert.deepEqual(validShared(decodeLink(link)), good);
});

test('UTF-8 survives the round trip, so any text can be carried', () => {
  const link = encodeLink({ note: 'مرحباً بكم، 14 م²' });
  assert.deepEqual(decodeLink(link), { note: 'مرحباً بكم، 14 م²' });
});

test('a link over 2 KB is refused rather than cut', () => {
  assert.equal(encodeLink({ note: 'x'.repeat(3000) }), null);
  assert.ok(MAX_LINK === 2048);
});

test('junk in the link gives nothing, never an error', () => {
  for (const bad of ['', '!!!', 'abc*def', 'a', '%%%', 'bm90IGpzb24']) assert.equal(decodeLink(bad), null, bad);
  assert.equal(decodeLink(undefined), null);
});

test('each field is checked: one bad field refuses the whole link', () => {
  assert.ok(validShared(good));
  assert.equal(validShared(clone({ t: 'garage' })), null);
  assert.equal(validShared(clone({ f: 'gold' })), null);
  assert.equal(validShared(clone({ a: 0 })), null);
  assert.equal(validShared(clone({ a: 'big' })), null);
  assert.equal(validShared(clone({ x: ['demo', 'roof'] })), null);
  assert.equal(validShared(clone({ x: ['demo', 'demo'] })), null);
  assert.equal(validShared(clone({ s: '2026-02-30' })), null);
  assert.equal(validShared(clone({ tot: -1 })), null);
  assert.equal(validShared(clone({ tot: 1e9 })), null);
  assert.equal(validShared(clone({ lo: 9000, hi: 8000 })), null);
  assert.equal(validShared(clone({ w: [5, 3] })), null);
  assert.equal(validShared(clone({ w: [3.5, 5] })), null);
  assert.equal(validShared(clone({ w: [3] })), null);
  assert.equal(validShared([good]), null);
});

test('the saved day is the local calendar day, not UTC', () => {
  assert.equal(localDay(new Date(2026, 11, 10, 23, 40).toISOString()), '2026-12-10');
});

test('a saved estimate becomes shared figures with whole dinars and nothing personal', () => {
  const s = toShared(saved);
  assert.equal(s.tot, 6480);
  assert.equal(s.base, 5460);
  assert.deepEqual(Object.keys(s).sort(), ['a', 'base', 'f', 'hi', 'lo', 's', 't', 'tot', 'w', 'x', 'sup'].sort());
  assert.deepEqual(toItem('shared', s).extras, ['demo', 'electrical']);
});

test('the range marker sits where the total falls, and stays inside the bar', () => {
  assert.equal(markAt({ tot: 5830, lo: 5830, hi: 7450 }), 0);
  assert.equal(markAt({ tot: 7450, lo: 5830, hi: 7450 }), 100);
  assert.equal(markAt({ tot: 9000, lo: 5830, hi: 7450 }), 100);
  assert.equal(markAt({ tot: 100, lo: 100, hi: 100 }), 50);
});

test('English and Arabic strings have the same shape', () => {
  const keys = (o: object): string[] => Object.entries(o).flatMap(([k, v]) => (typeof v === 'object' && v ? keys(v).map((x) => `${k}.${x}`) : [k])).sort();
  assert.deepEqual(keys(ar), keys(en));
});
