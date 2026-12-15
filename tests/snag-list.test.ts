import { test } from 'node:test';
import assert from 'node:assert/strict';
import { addSnag, byRoom, cleanNote, counts, isPhoto, limits, parseSnags, removeSnag, setStatus, visible, type Snag } from '../src/features/snag-list/logic';
import { en, ar } from '../src/features/snag-list/strings';

const when = '2026-12-15T09:00:00.000Z';
const base: Snag[] = [
  { id: 'a', room: 'kitchen', note: 'Cupboard door rubs', status: 'open', createdAt: when },
  { id: 'b', room: 'bathroom', note: 'Grout cracked', status: 'fixed', createdAt: when },
];
const photo = 'data:image/jpeg;base64,/9j/4AAQ';

test('notes are cleaned: spaces collapsed and edges trimmed, empty notes refused', () => {
  assert.equal(cleanNote('  Tap   drips\n\tslowly  '), 'Tap drips slowly');
  assert.equal(cleanNote('   '), null);
  assert.equal(cleanNote(''), null);
});

test('saved storage is trusted as little as the form', () => {
  assert.deepEqual(parseSnags(null), []);
  assert.deepEqual(parseSnags('{"id":"x"}'), []); // not a list
  assert.deepEqual(parseSnags('{broken'), []);
  const raw = JSON.stringify([
    { id: 'ok', room: 'hallway', note: '  Door  ', status: 'accepted', createdAt: when },
    { id: 'no-room', room: 'garage', note: 'x', status: 'open', createdAt: when },
    { id: 'bad-status', room: 'bedroom', note: 'x', status: 'done', createdAt: when },
    { id: '', room: 'bedroom', note: 'x', status: 'open', createdAt: when },
    { id: 'empty-note', room: 'bedroom', note: '   ', status: 'open', createdAt: when },
    { id: 'bad-date', room: 'bedroom', note: 'x', status: 'open', createdAt: 'soon' },
    { id: 'script', room: 'bedroom', note: '<img src=x onerror=1>', status: 'open', createdAt: when, photo: '<script>' },
    { id: 'svg', room: 'bedroom', note: 'x', status: 'open', createdAt: when, photo: 'data:image/svg+xml;base64,PHN2Zz4=' },
  ]);
  const got = parseSnags(raw);
  assert.deepEqual(got.map((s) => s.id), ['ok', 'script', 'svg']);
  assert.equal(got[0].note, 'Door');
  assert.equal(got[1].note, '<img src=x onerror=1>'); // kept as plain text
  assert.equal(got[1].photo, undefined); // a bad photo is dropped, the snag is kept
  assert.equal(got[2].photo, undefined);
});

test('a photo must be a small JPEG data URL, not a script or an SVG', () => {
  assert.equal(isPhoto(photo), true);
  assert.equal(isPhoto('data:image/svg+xml;base64,PHN2Zz4='), false);
  assert.equal(isPhoto('javascript:alert(1)'), false);
  assert.equal(isPhoto('data:image/jpeg;base64,' + 'A'.repeat(limits.maxPhotoChars)), false);
});

test('adding a snag needs a note, and the list has a limit', () => {
  const ok = addSnag(base, { id: 'c', room: 'balcony', note: ' Drain blocked ', createdAt: when });
  assert.equal(ok.error, null);
  assert.equal(ok.list[2].note, 'Drain blocked');
  assert.equal(ok.list[2].status, 'open');
  assert.equal(addSnag(base, { id: 'c', room: 'balcony', note: '  ', createdAt: when }).error, 'note');
  assert.equal(addSnag(base, { id: 'c', room: 'balcony', note: 'x'.repeat(201), createdAt: when }).error, 'note');
  const full = Array.from({ length: limits.maxSnags }, (_, i) => ({ ...base[0], id: `n${i}` }));
  const refused = addSnag(full, { id: 'z', room: 'other', note: 'one more', createdAt: when });
  assert.equal(refused.error, 'full');
  assert.equal(refused.list.length, limits.maxSnags);
});

test('a status can be changed and a snag removed, and other snags are untouched', () => {
  const changed = setStatus(base, 'a', 'accepted');
  assert.equal(changed[0].status, 'accepted');
  assert.equal(changed[1], base[1]);
  assert.deepEqual(removeSnag(base, 'a').map((s) => s.id), ['b']);
});

test('filters and counts agree with each other', () => {
  assert.equal(visible(base, 'all').length, 2);
  assert.deepEqual(visible(base, 'open').map((s) => s.id), ['a']);
  assert.deepEqual(counts(base), { open: 1, fixed: 1, accepted: 0, total: 2 });
});

test('the printed sheet groups by room in the order of the rooms list', () => {
  const groups = byRoom([...base].reverse());
  assert.deepEqual(groups.map((g) => g.room), ['kitchen', 'bathroom']);
  assert.deepEqual(byRoom([]), []);
});

test('English and Arabic strings have the same shape', () => {
  const shape = (o: object): string[] => Object.entries(o).flatMap(([k, v]) => (typeof v === 'object' && v ? shape(v).map((x) => `${k}.${x}`) : [k]));
  assert.deepEqual(shape(ar).sort(), shape(en).sort());
});
