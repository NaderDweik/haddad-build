import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ceilSafe, doorArea, paintEstimate, parseNumber, tileEstimate, wallArea, windowArea, type PaintInput, type TileInput } from '../src/features/paint-calculator/logic';
import { en, ar } from '../src/features/paint-calculator/strings';

const room = { length: 4, width: 3, height: 2.5, doors: 0, windows: 0 };
const paint: PaintInput = { ...room, coats: 2, coverage: 10, waste: 10, tin: 4 };
const tile: TileInput = { length: 3, width: 3, tileWidth: 30, tileLength: 30, waste: 10, perBox: 4 };

test('wall area is the four walls, less the openings', () => {
  assert.deepEqual(wallArea(room), { ok: true, value: 35 });
  assert.deepEqual(wallArea({ ...room, doors: 1, windows: 2 }), { ok: true, value: 35 - doorArea - 2 * windowArea });
  assert.equal(doorArea, 1.89);
  assert.equal(windowArea, 1.44);
});

test('openings that cover the whole wall are refused, not shown as a negative area', () => {
  const small = { length: 2, width: 2, height: 2, doors: 0, windows: 0 }; // 16 m2 of wall
  assert.deepEqual(wallArea({ ...small, doors: 9 }), { ok: false, field: 'openings' }); // 17.01 m2 of door
  assert.ok(wallArea({ ...small, doors: 8 }).ok); // 15.12 m2 of door, 0.88 m2 left
});

test('paint litres include coats and waste, and tins round up to whole tins', () => {
  const r = paintEstimate(paint);
  assert.ok(r.ok);
  const litres = ((35 * 2) / 10) * 1.1;
  assert.ok(Math.abs(r.value.litres - litres) < 1e-9);
  assert.equal(r.value.tins, Math.ceil(litres / 4 - 1e-9));
  assert.equal(r.value.totalLitres, r.value.tins * 4);
  assert.ok(r.value.totalLitres >= r.value.litres);
});

test('an exact tin does not add a spare tin because of floating-point noise', () => {
  // 80 m2 of wall, one coat, 10 m2 per litre, no waste: exactly 8 litres, two 4 L tins
  const exact = paintEstimate({ length: 10, width: 10, height: 2, doors: 0, windows: 0, coats: 1, coverage: 10, waste: 0, tin: 4 });
  assert.ok(exact.ok);
  assert.equal(exact.value.litres, 8);
  assert.equal(exact.value.tins, 2);
});

test('paint refuses values outside the allowed ranges and names the field', () => {
  const bad: [Partial<PaintInput>, string][] = [
    [{ length: 0 }, 'length'],
    [{ width: 31 }, 'width'],
    [{ height: 6 }, 'height'],
    [{ doors: 1.5 }, 'doors'],
    [{ windows: -1 }, 'windows'],
    [{ coats: 4 }, 'coats'],
    [{ coats: null }, 'coats'],
    [{ coverage: 3 }, 'coverage'],
    [{ waste: 31 }, 'waste'],
    [{ tin: 7 }, 'tin'],
    [{ tin: null }, 'tin'],
  ];
  for (const [change, field] of bad) {
    assert.deepEqual(paintEstimate({ ...paint, ...change }), { ok: false, field }, JSON.stringify(change));
  }
});

test('tiles: area, waste, boxes, and a whole number of tiles', () => {
  const r = tileEstimate(tile);
  assert.deepEqual(r, { ok: true, value: { floorArea: 9, tiles: 110, boxes: 28, tilesInBoxes: 112 } });
});

test('tile counts do not jump up because 9 / 0.09 is not exact in binary', () => {
  const r = tileEstimate({ ...tile, waste: 0, perBox: 10 });
  assert.ok(r.ok);
  assert.equal(r.value.tiles, 100);
  assert.equal(r.value.boxes, 10);
});

test('tile refuses bad sizes, counts and dimensions', () => {
  const bad: [Partial<TileInput>, string][] = [
    [{ tileWidth: 4 }, 'tileWidth'],
    [{ tileLength: 201 }, 'tileLength'],
    [{ perBox: 0 }, 'perBox'],
    [{ perBox: 2.5 }, 'perBox'],
    [{ length: 0.2 }, 'length'],
    [{ waste: null }, 'waste'],
  ];
  for (const [change, field] of bad) {
    assert.deepEqual(tileEstimate({ ...tile, ...change }), { ok: false, field }, JSON.stringify(change));
  }
});

test('parseNumber reads decimal commas, Arabic separators and Arabic digits, and rejects the rest', () => {
  assert.equal(parseNumber('3,5'), 3.5);
  assert.equal(parseNumber('٣٫٥'), 3.5);
  assert.equal(parseNumber('١٠'), 10);
  assert.equal(parseNumber(' 4 '), 4);
  assert.equal(parseNumber('.5'), 0.5);
  for (const bad of ['', ' ', 'abc', '1e3', '-2', '1,2,3', '2 m', 'Infinity', '--1']) {
    assert.equal(parseNumber(bad), null, JSON.stringify(bad));
  }
});

test('ceilSafe rounds up real fractions and ignores noise just above a whole number', () => {
  assert.equal(ceilSafe(2.1), 3);
  assert.equal(ceilSafe(2), 2);
  assert.equal(ceilSafe(2.0000000000001), 2);
  assert.equal(ceilSafe(0), 0);
});

test('English and Arabic strings have the same shape', () => {
  const keys = (v: unknown, at = ''): string[] =>
    v && typeof v === 'object' ? Object.entries(v).flatMap(([k, x]) => keys(x, `${at}.${k}`)) : [at];
  assert.deepEqual(keys(ar).sort(), keys(en).sort());
});
