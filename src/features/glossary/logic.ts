// Glossary rules: which words exist, their small drawings, where they relate, and search. Pure functions, no DOM.

export const termIds = [
  'architrave',
  'consumerUnit',
  'dampCourse',
  'grout',
  'lintel',
  'loadBearing',
  'mortar',
  'plaster',
  'screed',
  'sill',
  'skirting',
  'snag',
  'studWall',
  'threshold',
  'trap',
] as const;
export type TermId = (typeof termIds)[number];

// A drawing is a few shapes on a 64 by 64 grid: r = rectangle [x, y, w, h], l = line [x1, y1, x2, y2], p = path.
export type Shape = { r: [number, number, number, number] } | { l: [number, number, number, number] } | { p: string };

export const drawings: Record<TermId, Shape[]> = {
  architrave: [{ r: [18, 6, 28, 5] }, { r: [17, 6, 4, 46] }, { r: [43, 6, 4, 46] }, { l: [2, 56, 62, 56] }],
  consumerUnit: [{ r: [14, 6, 36, 52] }, { r: [20, 14, 8, 6] }, { r: [20, 25, 8, 6] }, { r: [20, 36, 8, 6] }, { r: [20, 47, 8, 6] }, { r: [34, 14, 10, 4] }, { r: [34, 22, 10, 4] }],
  dampCourse: [{ r: [18, 4, 28, 40] }, { r: [18, 30, 28, 3] }, { l: [2, 44, 62, 44] }, { p: 'M8 58 V32 M4 36 L8 32 L12 36' }],
  grout: [{ r: [6, 6, 22, 22] }, { r: [32, 6, 22, 22] }, { r: [6, 32, 22, 22] }, { r: [32, 32, 22, 22] }],
  lintel: [{ r: [4, 6, 14, 52] }, { r: [46, 6, 14, 52] }, { r: [4, 14, 56, 9] }],
  loadBearing: [{ r: [4, 4, 56, 5] }, { r: [24, 9, 16, 46] }, { p: 'M10 14 V26 M6 22 L10 26 L14 22 M54 14 V26 M50 22 L54 26 L58 22' }, { l: [2, 56, 62, 56] }],
  mortar: [{ r: [6, 8, 24, 10] }, { r: [34, 8, 24, 10] }, { r: [6, 22, 12, 10] }, { r: [22, 22, 24, 10] }, { r: [50, 22, 8, 10] }, { r: [6, 36, 24, 10] }, { r: [34, 36, 24, 10] }],
  plaster: [{ r: [18, 6, 28, 50] }, { r: [12, 6, 6, 50] }, { r: [46, 6, 6, 50] }],
  screed: [{ r: [2, 46, 60, 10] }, { r: [2, 37, 60, 9] }, { r: [2, 31, 60, 6] }],
  sill: [{ r: [4, 6, 56, 52] }, { r: [16, 15, 32, 22] }, { r: [10, 38, 44, 5] }],
  skirting: [{ r: [6, 6, 8, 40] }, { r: [14, 42, 44, 8] }, { l: [2, 50, 62, 50] }],
  snag: [{ r: [14, 8, 36, 50] }, { r: [20, 16, 8, 8] }, { r: [20, 30, 8, 8] }, { r: [20, 44, 8, 8] }, { l: [32, 20, 46, 20] }, { l: [32, 34, 46, 34] }, { p: 'M21 20 L23 22 L27 18' }],
  studWall: [{ r: [18, 6, 28, 52] }, { l: [25, 6, 25, 58] }, { l: [32, 6, 32, 58] }, { l: [39, 6, 39, 58] }],
  threshold: [{ l: [2, 46, 24, 46] }, { l: [40, 46, 62, 46] }, { r: [24, 42, 16, 4] }, { l: [24, 12, 24, 42] }, { l: [40, 12, 40, 42] }],
  trap: [{ p: 'M18 6 V34 A14 14 0 0 0 46 34 V6' }, { r: [20, 26, 24, 8] }, { l: [8, 6, 56, 6] }],
};

// Pages a word connects to. The hash is a route in Site.astro.
export const related: Partial<Record<TermId, '#/permits' | '#/calculator'>> = {
  loadBearing: '#/permits',
  consumerUnit: '#/permits',
  dampCourse: '#/permits',
  grout: '#/calculator',
  plaster: '#/calculator',
  screed: '#/calculator',
};

// Arabic search is forgiving: no diacritics or tatweel, one form for each alef and for ya.
export function normalize(text: string): string {
  return text
    .toLowerCase()
    .replace(/[ً-ٰٟـ]/g, '')
    .replace(/[أإآ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .replace(/\s+/g, ' ')
    .trim();
}

// A word matches when every word typed appears somewhere in its text.
export function matches(query: string, haystack: string): boolean {
  const words = normalize(query).split(' ').filter(Boolean);
  const text = normalize(haystack);
  return words.every((w) => text.includes(w));
}
