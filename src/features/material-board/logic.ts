// Material mood board: pure rules. No DOM, no storage.

export const storageKey = 'haddad-build:materials';

export const categories = ['floor', 'wall', 'counter', 'metal'] as const;
export type Category = (typeof categories)[number];

export interface MaterialOption {
  id: string;
  /** Approximate screen colour of the sample */
  hex: string;
}

export const materials: Record<Category, MaterialOption[]> = {
  floor: [
    { id: 'oak-porcelain', hex: '#b58a5a' },
    { id: 'limestone', hex: '#d9d2c3' },
    { id: 'cement', hex: '#8f8c86' },
    { id: 'slate', hex: '#3d4248' },
  ],
  wall: [
    { id: 'warm-white', hex: '#f3ecdf' },
    { id: 'sand-plaster', hex: '#d8c7a8' },
    { id: 'olive', hex: '#7d8a6a' },
    { id: 'charcoal', hex: '#33363b' },
  ],
  counter: [
    { id: 'white-quartz', hex: '#f2f2ef' },
    { id: 'grey-granite', hex: '#6f7378' },
    { id: 'oak-block', hex: '#a8794b' },
    { id: 'basalt', hex: '#22262b' },
  ],
  metal: [
    { id: 'brushed-brass', hex: '#b9975b' },
    { id: 'matt-black', hex: '#1d1f22' },
    { id: 'brushed-steel', hex: '#a9adb2' },
    { id: 'chrome', hex: '#d7dadf' },
  ],
};

/** One chosen option id per category. */
export type Board = Record<Category, string>;

export const defaultBoard: Board = {
  floor: 'oak-porcelain',
  wall: 'warm-white',
  counter: 'white-quartz',
  metal: 'brushed-brass',
};

export function hasOption(category: Category, id: unknown): id is string {
  return typeof id === 'string' && materials[category].some((m) => m.id === id);
}

export function swatch(category: Category, id: string): string | undefined {
  return materials[category].find((m) => m.id === id)?.hex;
}

/** Returns a new board with one category changed. Unknown ids leave the board as it was. */
export function choose(board: Board, category: Category, id: string): Board {
  if (!hasOption(category, id)) return { ...board };
  return { ...board, [category]: id };
}

export function isSameBoard(a: Board, b: Board): boolean {
  return categories.every((c) => a[c] === b[c]);
}

/**
 * Reads a saved board. Anything that is not exactly one valid option
 * per category (bad JSON, extra keys, ids from another category) is rejected.
 */
export function parseBoard(raw: string | null): Board | null {
  if (!raw) return null;
  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    return null;
  }
  if (!data || typeof data !== 'object' || Array.isArray(data)) return null;
  const o = data as Record<string, unknown>;
  if (Object.keys(o).length !== categories.length) return null;
  const out = {} as Board;
  for (const c of categories) {
    const v = o[c];
    if (!hasOption(c, v)) return null;
    out[c] = v;
  }
  return out;
}
