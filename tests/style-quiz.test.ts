import { test } from 'node:test';
import assert from 'node:assert/strict';
import { matchProjects, pairs, score, styles, tintFor, topStyle, type Side } from '../src/features/style-quiz/logic';
import { en, ar } from '../src/features/style-quiz/strings';
import { projectData } from '../src/site/content';

test('every choice adds points only to the styles it lists', () => {
  const allA = score(pairs.map(() => 'a' as Side));
  const allB = score(pairs.map(() => 'b' as Side));
  const total = (s: Record<string, number>) => Object.values(s).reduce((x, y) => x + y, 0);
  assert.equal(total(allA), pairs.reduce((n, p) => n + p.a.length, 0));
  assert.equal(total(allB), pairs.reduce((n, p) => n + p.b.length, 0));
  assert.equal(score([])['warm'], 0);
});

test('the top style is the one with most points', () => {
  // always 'a': warm 3, calm 2, classic 2, bold 0 (by the pairs in logic.ts)
  const s = score(pairs.map(() => 'a' as Side));
  assert.deepEqual(s, { warm: 3, calm: 2, classic: 2, bold: 0 });
  assert.equal(topStyle(s), 'warm');
  assert.equal(topStyle(score(pairs.map(() => 'b' as Side))), 'bold');
});

test('a tie goes to the style listed first', () => {
  const tie = { warm: 2, calm: 2, classic: 2, bold: 2 };
  assert.equal(topStyle(tie), 'warm');
  assert.equal(topStyle({ warm: 1, calm: 1, classic: 3, bold: 3 }), 'classic');
});

test('extra answers beyond the quiz do not change the score', () => {
  const base = score(pairs.map(() => 'a' as Side));
  assert.deepEqual(score([...pairs.map(() => 'a' as Side), 'b', 'b']), base);
});

test('a partial set of answers scores only what was answered', () => {
  assert.deepEqual(score(['a']), { warm: 1, calm: 0, classic: 1, bold: 0 });
});

test('matching projects share the palette of the style and nothing else', () => {
  for (const style of styles) {
    const found = matchProjects(style, projectData);
    assert.ok(found.length >= 1, `${style} has no project to show`);
    for (const p of found) assert.equal(p.tint, tintFor[style]);
  }
  const palettes = new Set(Object.values(tintFor));
  assert.equal(palettes.size, styles.length, 'each style needs its own palette');
});

test('English and Arabic strings have the same shape and six questions', () => {
  const keys = (v: unknown, at = ''): string[] =>
    v && typeof v === 'object' ? Object.entries(v).flatMap(([k, x]) => keys(x, `${at}.${k}`)) : [at];
  assert.deepEqual(keys(ar).sort(), keys(en).sort());
  assert.equal(en.questions.length, pairs.length);
  assert.equal(ar.questions.length, pairs.length);
});
