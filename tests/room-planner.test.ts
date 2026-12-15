import { test } from 'node:test';
import assert from 'node:assert/strict';
import { add, footprint, fitAfterResize, metres, moveTo, problemFor, roomArea, roomOf, snapSide, turn, usedArea, type Item } from '../src/features/room-planner/logic';
import { en, ar } from '../src/features/room-planner/strings';

const room = roomOf(400, 300); // 16 x 12 squares
const sofa: Item = { id: 'a', kind: 'sofa', x: 0, y: 0, turned: false }; // 8 x 4 squares

test('sides are read in metres, snapped to 25 cm, and kept within 1.50 to 9.00 m', () => {
  assert.equal(snapSide('4'), 400);
  assert.equal(snapSide('3,13'), 325); // comma decimal, rounded to the nearest 25 cm
  assert.equal(snapSide('١٫٥'), 150); // Arabic digits and decimal separator
  assert.equal(snapSide('1.5'), 150);
  assert.equal(snapSide('9.1'), 900);
  assert.equal(snapSide('1.2'), null); // rounds below the minimum
  assert.equal(snapSide('9.2'), null); // rounds above the maximum
  assert.equal(snapSide('0'), null);
  assert.equal(snapSide('-3'), null);
  assert.equal(snapSide('wide'), null);
  assert.equal(snapSide(''), null);
});

test('footprints round up to whole squares and swap when turned', () => {
  assert.deepEqual(footprint({ kind: 'sofa', turned: false }), { w: 8, h: 4 });
  assert.deepEqual(footprint({ kind: 'sofa', turned: true }), { w: 4, h: 8 });
  assert.deepEqual(footprint({ kind: 'chair', turned: false }), { w: 2, h: 2 });
  assert.deepEqual(footprint({ kind: 'wardrobe', turned: false }), { w: 5, h: 3 }); // 60 cm rounds up to 3 squares
});

test('a piece cannot go past a wall, but it can touch one', () => {
  assert.equal(problemFor(room, [], { ...sofa, x: 8, y: 8 }), null); // flush with the corner
  assert.equal(problemFor(room, [], { ...sofa, x: 9, y: 0 }), 'outside');
  assert.equal(problemFor(room, [], { ...sofa, x: -1, y: 0 }), 'outside');
});

test('pieces can sit side by side but not on top of each other', () => {
  const bed: Item = { id: 'b', kind: 'bed', x: 0, y: 4, turned: false }; // directly under the sofa
  assert.equal(problemFor(room, [sofa], bed), null);
  assert.equal(problemFor(room, [sofa], { ...bed, y: 3 }), 'overlap');
  assert.equal(problemFor(room, [sofa], { ...bed, x: 8, y: 0 }), null);
});

test('a refused move leaves every piece exactly where it was', () => {
  const bed: Item = { id: 'b', kind: 'bed', x: 8, y: 0, turned: false }; // 7 x 8 squares
  const items = [sofa, bed];
  const r = moveTo(room, items, 'a', 2, 0); // sofa would run into the bed
  assert.equal(r.problem, 'overlap');
  assert.equal(r.items, items);
});

test('a move that is allowed changes only that piece', () => {
  const items = [sofa, { id: 'c', kind: 'chair' as const, x: 15, y: 11, turned: false }];
  const r = moveTo(room, items, 'a', 2, 5);
  assert.equal(r.problem, null);
  assert.deepEqual(r.items[0], { ...sofa, x: 2, y: 5 });
  assert.equal(r.items[1], items[1]);
});

test('turning is refused when the turned piece would leave the room', () => {
  const desk: Item = { id: 'd', kind: 'desk', x: 0, y: 9, turned: false }; // 5 x 3 squares, flush with the bottom wall
  assert.equal(turn(room, [desk], 'd').problem, 'outside'); // turned it would be 3 x 5 and stick out
  const shelf: Item = { ...desk, y: 0 };
  assert.equal(turn(room, [shelf], 'd').problem, null);
});

test('add puts a piece in the first free spot and reports when there is none', () => {
  const tiny = roomOf(300, 200); // 12 x 8 squares
  const first = add(tiny, [], 'sofa', 'x');
  assert.deepEqual(first.added, { id: 'x', kind: 'sofa', x: 0, y: 0, turned: false });
  const second = add(tiny, first.items, 'sofa', 'y');
  assert.equal(second.added?.x, 0);
  assert.equal(second.added?.y, 4); // the row under the first sofa
  const crowded = add(tiny, [{ id: 'z', kind: 'bed', x: 0, y: 0, turned: false }], 'bed', 'w');
  assert.equal(crowded.problem, 'full');
  assert.equal(crowded.added, null);
});

test('after the room is drawn smaller, only pieces that still fit are kept', () => {
  const far: Item = { id: 'f', kind: 'chair', x: 14, y: 10, turned: false };
  const r = fitAfterResize(roomOf(300, 200), [sofa, far]);
  assert.deepEqual(r.items.map((i) => i.id), ['a']);
  assert.equal(r.dropped, 1);
});

test('floor and furniture areas are in square metres', () => {
  assert.equal(roomArea(room), 12);
  assert.equal(usedArea([sofa]), 2); // 8 x 4 squares of 0.0625 m²
  assert.equal(metres(16), '4.00');
});

test('English and Arabic strings have the same shape', () => {
  const shape = (o: object): string[] => Object.entries(o).flatMap(([k, v]) => (typeof v === 'object' && v ? shape(v).map((x) => `${k}.${x}`) : [k]));
  assert.deepEqual(shape(ar).sort(), shape(en).sort());
});
