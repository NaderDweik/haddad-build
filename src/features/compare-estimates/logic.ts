// Compare saved estimates: pure rules. No DOM, no storage.

export const maxCompare = 3;

/** The parts of a saved estimate that are compared. Keys are the raw values, not labels. */
export interface Item {
  id: string;
  type: string;
  area: number;
  finish: string;
  extras: string[];
  base: number;
  supervision: number;
  total: number;
  low: number;
  high: number;
  weeks: [number, number];
}

export const rowKeys = ['type', 'area', 'finish', 'extras', 'base', 'supervision', 'total', 'range', 'weeks'] as const;
export type RowKey = (typeof rowKeys)[number];

/** The value compared for one row. Extras compare as a set, so their order does not matter. */
export function rowValue(item: Item, key: RowKey): string {
  switch (key) {
    case 'type':
      return item.type;
    case 'area':
      return String(item.area);
    case 'finish':
      return item.finish;
    case 'extras':
      return [...item.extras].sort().join(',');
    case 'base':
      return String(item.base);
    case 'supervision':
      return String(item.supervision);
    case 'total':
      return String(item.total);
    case 'range':
      return `${item.low}-${item.high}`;
    case 'weeks':
      return `${item.weeks[0]}-${item.weeks[1]}`;
  }
}

/** True when the rows of the given items do not all match. Used to flag a row as different. */
export function rowDiffers(items: Item[], key: RowKey): boolean {
  if (items.length < 2) return false;
  const first = rowValue(items[0], key);
  return items.some((it) => rowValue(it, key) !== first);
}

/** Adds or removes an id from the selection. Refuses a fourth item. Never mutates the input. */
export function toggleSelection(selected: string[], id: string, max = maxCompare): string[] {
  if (selected.includes(id)) return selected.filter((x) => x !== id);
  if (selected.length >= max) return [...selected];
  return [...selected, id];
}

/** Difference in the total against the first estimate, in JOD and in per cent of that first total. */
export function totalDelta(base: Item, other: Item): { amount: number; percent: number } {
  const amount = other.total - base.total;
  const percent = base.total > 0 ? Math.round((amount / base.total) * 100) : 0;
  return { amount, percent };
}
