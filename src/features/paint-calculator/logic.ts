// Paint and tile calculator: pure rules. Estimates only, no DOM.

/** Standard opening sizes used for the deduction (metres). Stated to the visitor on the page. */
export const doorArea = 1.89; // 0.9 x 2.1 m, written out so the float is exact
export const windowArea = 1.44; // 1.2 x 1.2 m
export const tinSizes = [4, 10, 15] as const; // litres

export const limits = {
  length: [0.5, 30],
  width: [0.5, 30],
  height: [2, 5],
  doors: [0, 10],
  windows: [0, 15],
  coats: [1, 3],
  coverage: [4, 20],
  waste: [0, 30],
  tileSide: [5, 200],
  perBox: [1, 500],
} as const;

export type Field = keyof typeof limits | 'tin' | 'openings' | 'tileWidth' | 'tileLength';

export type Outcome<T> = { ok: true; value: T } | { ok: false; field: Field };

/**
 * Reads a typed number. Accepts a decimal comma, Arabic decimal separator and Arabic-Indic digits.
 * Returns null for anything else (empty, letters, exponents, negatives).
 */
export function parseNumber(raw: string): number | null {
  const t = raw
    .trim()
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/[٫,]/g, '.');
  if (!/^(\d+\.?\d*|\.\d+)$/.test(t)) return null;
  const n = Number(t);
  return Number.isFinite(n) ? n : null;
}

const inRange = (v: number | null, [min, max]: readonly [number, number], whole = false): v is number =>
  v !== null && v >= min && v <= max && (!whole || Number.isInteger(v));

/** Rounds up, ignoring floating-point noise such as 110.00000000000001. */
export const ceilSafe = (x: number) => Math.ceil(x - 1e-9) + 0; // + 0 turns -0 into 0

export interface Room {
  length: number | null;
  width: number | null;
  height: number | null;
  doors: number | null;
  windows: number | null;
}

export interface PaintInput extends Room {
  coats: number | null;
  coverage: number | null;
  waste: number | null;
  tin: number | null;
}

export interface PaintResult {
  wallArea: number;
  litres: number;
  tins: number;
  tinSize: number;
  totalLitres: number;
}

export function wallArea(r: Room): Outcome<number> {
  if (!inRange(r.length, limits.length)) return { ok: false, field: 'length' };
  if (!inRange(r.width, limits.width)) return { ok: false, field: 'width' };
  if (!inRange(r.height, limits.height)) return { ok: false, field: 'height' };
  if (!inRange(r.doors, limits.doors, true)) return { ok: false, field: 'doors' };
  if (!inRange(r.windows, limits.windows, true)) return { ok: false, field: 'windows' };
  const gross = 2 * (r.length + r.width) * r.height;
  const net = gross - r.doors * doorArea - r.windows * windowArea;
  if (net <= 0) return { ok: false, field: 'openings' };
  return { ok: true, value: net };
}

export function paintEstimate(i: PaintInput): Outcome<PaintResult> {
  const wall = wallArea(i);
  if (!wall.ok) return wall;
  if (!inRange(i.coats, limits.coats, true)) return { ok: false, field: 'coats' };
  if (!inRange(i.coverage, limits.coverage)) return { ok: false, field: 'coverage' };
  if (!inRange(i.waste, limits.waste)) return { ok: false, field: 'waste' };
  if (i.tin === null || !(tinSizes as readonly number[]).includes(i.tin)) return { ok: false, field: 'tin' };
  const litres = (wall.value * i.coats) / i.coverage * (1 + i.waste / 100);
  const tins = ceilSafe(litres / i.tin);
  return { ok: true, value: { wallArea: wall.value, litres, tins, tinSize: i.tin, totalLitres: tins * i.tin } };
}

export interface TileInput {
  length: number | null;
  width: number | null;
  tileWidth: number | null; // cm
  tileLength: number | null; // cm
  waste: number | null;
  perBox: number | null;
}

export interface TileResult {
  floorArea: number;
  tiles: number;
  boxes: number;
  tilesInBoxes: number;
}

export function tileEstimate(i: TileInput): Outcome<TileResult> {
  if (!inRange(i.length, limits.length)) return { ok: false, field: 'length' };
  if (!inRange(i.width, limits.width)) return { ok: false, field: 'width' };
  if (!inRange(i.tileWidth, limits.tileSide)) return { ok: false, field: 'tileWidth' };
  if (!inRange(i.tileLength, limits.tileSide)) return { ok: false, field: 'tileLength' };
  if (!inRange(i.waste, limits.waste)) return { ok: false, field: 'waste' };
  if (!inRange(i.perBox, limits.perBox, true)) return { ok: false, field: 'perBox' };
  const floorArea = i.length * i.width;
  const oneTile = (i.tileWidth * i.tileLength) / 10000;
  const tiles = ceilSafe((floorArea * (1 + i.waste / 100)) / oneTile);
  const boxes = ceilSafe(tiles / i.perBox);
  return { ok: true, value: { floorArea, tiles, boxes, tilesInBoxes: boxes * i.perBox } };
}

/** Replaces {name} placeholders. Unknown placeholders are left as they are. */
export function fill(template: string, vars: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (whole, key: string) => (key in vars ? String(vars[key]) : whole));
}
