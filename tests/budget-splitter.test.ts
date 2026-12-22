import { test } from 'node:test';
import assert from 'node:assert/strict';
import { defaultShares, lowContingency, parseTotal, setShare, split, trades, type Shares } from '../src/features/budget-splitter/logic';
import { en, ar } from '../src/features/budget-splitter/strings';

const sum = (s: Shares) => trades.reduce((a, t) => a + s[t], 0);

test('the default shares add up to 100', () => {
  assert.equal(sum(defaultShares), 100);
});

test('moving one slider keeps the total at 100 and leaves the proportions of the rest', () => {
  const next = setShare(defaultShares, 'joinery', 40);
  assert.equal(next.joinery, 40);
  assert.equal(sum(next), 100);
  // the other trades were 78 in all and still share out in the same ratio, roughly
  assert.ok(Math.abs(next.tiling / next.electrical - defaultShares.tiling / defaultShares.electrical) < 0.2);
});

test('every position of every slider still adds up to 100', () => {
  for (const t of trades) {
    for (const v of [0, 1, 33, 50, 99, 100]) {
      assert.equal(sum(setShare(defaultShares, t, v)), 100, `${t}=${v}`);
    }
  }
});

test('when the other trades are all at zero, the rest is shared out evenly', () => {
  const zero: Shares = { demolition: 0, electrical: 0, plumbing: 0, tiling: 0, joinery: 0, paint: 0, contingency: 0 };
  const next = setShare(zero, 'paint', 10);
  assert.equal(next.paint, 10);
  assert.equal(sum(next), 100);
  const others = trades.filter((t) => t !== 'paint').map((t) => next[t]);
  assert.ok(Math.max(...others) - Math.min(...others) <= 1);
  assert.equal(others[0], 15);
});

test('bad slider values are clamped, not trusted', () => {
  assert.equal(setShare(defaultShares, 'paint', 150).paint, 100);
  assert.equal(setShare(defaultShares, 'paint', -5).paint, 0);
  assert.equal(setShare(defaultShares, 'paint', Number.NaN).paint, 0);
  assert.equal(sum(setShare(defaultShares, 'paint', 150)), 100);
});

test('amounts are whole dinars and add up exactly to the total', () => {
  for (const total of [1000, 12345, 77777, 499999]) {
    const a = split(total, defaultShares);
    assert.equal(trades.reduce((s, t) => s + a[t], 0), total);
    for (const t of trades) assert.equal(Number.isInteger(a[t]), true);
  }
  const even = split(1000, { ...defaultShares, demolition: 50, electrical: 50, plumbing: 0, tiling: 0, joinery: 0, paint: 0, contingency: 0 });
  assert.deepEqual([even.demolition, even.electrical], [500, 500]);
});

test('a total is read as whole dinars within the allowed range', () => {
  assert.equal(parseTotal('25,000'), 25000);
  assert.equal(parseTotal('25 000'), 25000);
  assert.equal(parseTotal('25٬000'), 25000);
  assert.equal(parseTotal('٣٠٠٠٠'), 30000); // Arabic digits
  assert.equal(parseTotal('25000.6'), 25001);
  assert.equal(parseTotal('999'), null);
  assert.equal(parseTotal('500001'), null);
  assert.equal(parseTotal('lots'), null);
  assert.equal(parseTotal(''), null);
});

test('contingency under 5 per cent is flagged', () => {
  assert.equal(lowContingency({ ...defaultShares, contingency: 4 }), true);
  assert.equal(lowContingency(defaultShares), false);
});

test('English and Arabic strings have the same shape', () => {
  const shape = (o: object): string[] => Object.entries(o).flatMap(([k, v]) => (typeof v === 'object' && v ? shape(v).map((x) => `${k}.${x}`) : [k]));
  assert.deepEqual(shape(ar).sort(), shape(en).sort());
});
