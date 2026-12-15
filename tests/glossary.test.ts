import { test } from 'node:test';
import assert from 'node:assert/strict';
import { drawings, matches, normalize, related, termIds } from '../src/features/glossary/logic';
import { en, ar } from '../src/features/glossary/strings';

test('every word has a drawing and a definition in both languages', () => {
  for (const id of termIds) {
    assert.ok(drawings[id]?.length >= 2, `${id} drawing`);
    assert.ok(en.terms[id].name && en.terms[id].def, `${id} en`);
    assert.ok(ar.terms[id].name && ar.terms[id].def, `${id} ar`);
  }
});

test('related links point at pages that exist', () => {
  for (const [id, to] of Object.entries(related)) {
    assert.ok(termIds.includes(id as (typeof termIds)[number]), id);
    assert.match(String(to), /^#\/(permits|calculator)$/);
  }
});

test('Arabic search ignores diacritics, tatweel and the difference between alef forms', () => {
  const name = 'جِدارٌ حامِل';
  assert.equal(matches('جدار حامل', name), true);
  assert.equal(matches('جدارٌ', name), true);
  assert.equal(matches('اِلحامِل', 'الحامل'), true);
  assert.equal(matches('إطار', 'أطار'), true); // alef with hamza, both ways
  assert.equal(matches('مقبس', 'مقبض'), false);
});

test('search needs every typed word, and typed text is only compared, never run', () => {
  assert.equal(matches('load wall', 'Load-bearing wall'), true); // each typed word must appear, in any order
  assert.equal(matches('wall load', 'Load-bearing wall'), true);
  assert.equal(matches('load steel', 'Load-bearing wall'), false);
  assert.equal(matches('wall', 'Stud wall'), true);
  assert.equal(matches('', 'anything'), true); // an empty search shows everything
  assert.equal(matches('<img src=x onerror=alert(1)>', 'Stud wall'), false);
  assert.equal(normalize('  Grout   '), 'grout');
});

test('English and Arabic strings have the same shape', () => {
  const shape = (o: object): string[] => Object.entries(o).flatMap(([k, v]) => (typeof v === 'object' && v ? shape(v).map((x) => `${k}.${x}`) : [k]));
  assert.deepEqual(shape(ar).sort(), shape(en).sort());
});
