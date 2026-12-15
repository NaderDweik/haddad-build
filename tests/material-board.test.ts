import { test } from 'node:test';
import assert from 'node:assert/strict';
import { categories, defaultBoard, choose, hasOption, isSameBoard, materials, parseBoard, swatch, type Board } from '../src/features/material-board/logic';
import { en, ar } from '../src/features/material-board/strings';

const paths = (v: unknown, at = ''): string[] =>
  v && typeof v === 'object' ? Object.entries(v).flatMap(([k, x]) => paths(x, `${at}.${k}`)) : [at];

test('every category has at least three options with unique ids and real hex colours', () => {
  for (const c of categories) {
    const ids = materials[c].map((m) => m.id);
    assert.ok(ids.length >= 3, `${c} has ${ids.length} options`);
    assert.equal(new Set(ids).size, ids.length, `${c} has duplicate ids`);
    for (const m of materials[c]) assert.match(m.hex, /^#[0-9a-f]{6}$/i, m.id);
  }
});

test('English and Arabic strings have the same shape and every option has a name', () => {
  assert.deepEqual(paths(ar).sort(), paths(en).sort());
  const texts = (lang: typeof en) => lang.options as unknown as Record<string, Record<string, unknown>>;
  for (const c of categories) {
    for (const m of materials[c]) {
      assert.ok(texts(en)[c][m.id], `en missing ${m.id}`);
      assert.ok(texts(ar)[c][m.id], `ar missing ${m.id}`);
    }
    assert.equal(Object.keys(texts(en)[c]).length, materials[c].length, `${c} text count`);
  }
});

test('the starting board is valid and survives a save and reload', () => {
  const saved = JSON.stringify(defaultBoard);
  assert.deepEqual(parseBoard(saved), defaultBoard);
});

test('parseBoard rejects anything that is not one valid option per category', () => {
  const good: Record<string, string> = { ...defaultBoard };
  const bad: unknown[] = [
    null,
    '',
    'not json',
    '[]',
    '"floor"',
    '42',
    '{}',
    JSON.stringify({ floor: 'oak-porcelain', wall: 'warm-white', counter: 'white-quartz' }),
    JSON.stringify({ ...good, floor: 'chrome' }), // id from another category
    JSON.stringify({ ...good, wall: 'nope' }),
    JSON.stringify({ ...good, metal: 7 }),
    JSON.stringify({ ...good, metal: ['chrome'] }),
    JSON.stringify({ ...good, metal: '__proto__' }),
    JSON.stringify({ ...good, extra: 'chrome' }), // extra key
  ];
  for (const raw of bad) assert.equal(parseBoard(raw as string | null), null, String(raw));
});

test('parseBoard returns a fresh object, not the stored input', () => {
  const b = parseBoard(JSON.stringify(defaultBoard));
  assert.ok(b);
  assert.notEqual(b, defaultBoard);
});

test('choose changes one category and never mutates the board it was given', () => {
  const before: Board = { ...defaultBoard };
  const next = choose(before, 'metal', 'chrome');
  assert.equal(next.metal, 'chrome');
  assert.equal(next.floor, defaultBoard.floor);
  assert.deepEqual(before, defaultBoard);
});

test('choose ignores ids that do not belong to the category', () => {
  const same = choose(defaultBoard, 'floor', 'chrome');
  assert.equal(same.floor, defaultBoard.floor);
  assert.ok(isSameBoard(same, defaultBoard));
  assert.equal(choose(defaultBoard, 'wall', 'toString').wall, defaultBoard.wall);
});

test('hasOption and swatch only answer for real options', () => {
  assert.equal(hasOption('floor', 'slate'), true);
  assert.equal(hasOption('floor', 'hasOwnProperty'), false);
  assert.equal(hasOption('floor', undefined), false);
  assert.equal(swatch('wall', 'olive'), '#7d8a6a');
  assert.equal(swatch('wall', 'slate'), undefined);
});

test('isSameBoard compares every category', () => {
  assert.ok(isSameBoard(defaultBoard, { ...defaultBoard }));
  assert.equal(isSameBoard(defaultBoard, choose(defaultBoard, 'counter', 'basalt')), false);
});
