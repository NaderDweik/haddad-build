// Room planner rules: a grid where one square is 25 cm. Pure functions, no DOM.
import { parseNumber } from '../paint-calculator/logic';

export const cell = 25; // cm per grid square
export const limits = { minSide: 150, maxSide: 900 } as const; // cm, inside the walls

export const kinds = ['sofa', 'bed', 'table', 'dining', 'wardrobe', 'desk', 'chair'] as const;
export type Kind = (typeof kinds)[number];

// Real sizes in cm, as the width and depth of the piece on the floor.
export const sizes: Record<Kind, { w: number; h: number }> = {
  sofa: { w: 200, h: 90 },
  bed: { w: 160, h: 200 },
  table: { w: 120, h: 80 },
  dining: { w: 160, h: 90 },
  wardrobe: { w: 120, h: 60 },
  desk: { w: 120, h: 60 },
  chair: { w: 50, h: 50 },
};

export interface Room {
  w: number; // squares
  h: number;
}

export interface Item {
  id: string;
  kind: Kind;
  x: number; // top-left square
  y: number;
  turned: boolean; // width and depth swapped
}

export type Problem = 'outside' | 'overlap' | 'full';

export interface Change {
  items: Item[];
  problem: Problem | null; // null when the change was made
}

// Sides in metres from the form, snapped to whole squares. Null when not a valid side.
export function snapSide(raw: string): number | null {
  const m = parseNumber(raw);
  if (m === null || m <= 0) return null;
  const cm = Math.round((m * 100) / cell) * cell;
  return cm >= limits.minSide && cm <= limits.maxSide ? cm : null;
}

export function roomOf(widthCm: number, lengthCm: number): Room {
  return { w: widthCm / cell, h: lengthCm / cell };
}

// Footprints round up to whole squares, so a piece never takes less room than it really does.
export function footprint(item: Pick<Item, 'kind' | 'turned'>): { w: number; h: number } {
  const s = sizes[item.kind];
  const w = Math.ceil(s.w / cell);
  const h = Math.ceil(s.h / cell);
  return item.turned ? { w: h, h: w } : { w, h };
}

export function problemFor(room: Room, items: Item[], moving: Item): Problem | null {
  const f = footprint(moving);
  if (moving.x < 0 || moving.y < 0 || moving.x + f.w > room.w || moving.y + f.h > room.h) return 'outside';
  for (const other of items) {
    if (other.id === moving.id) continue;
    const g = footprint(other);
    const apart =
      moving.x + f.w <= other.x || other.x + g.w <= moving.x || moving.y + f.h <= other.y || other.y + g.h <= moving.y;
    if (!apart) return 'overlap';
  }
  return null;
}

function replace(items: Item[], next: Item): Item[] {
  return items.map((it) => (it.id === next.id ? next : it));
}

// A change that breaks a rule is refused: the items stay exactly as they were.
export function place(room: Room, items: Item[], next: Item): Change {
  const problem = problemFor(room, items, next);
  return problem ? { items, problem } : { items: replace(items, next), problem: null };
}

export function moveTo(room: Room, items: Item[], id: string, x: number, y: number): Change {
  const it = items.find((i) => i.id === id);
  if (!it) return { items, problem: null };
  return place(room, items, { ...it, x, y });
}

export function turn(room: Room, items: Item[], id: string): Change {
  const it = items.find((i) => i.id === id);
  if (!it) return { items, problem: null };
  return place(room, items, { ...it, turned: !it.turned });
}

export function remove(items: Item[], id: string): Item[] {
  return items.filter((i) => i.id !== id);
}

// First free spot, scanning row by row from the top left.
export function add(room: Room, items: Item[], kind: Kind, id: string): Change & { added: Item | null } {
  for (let y = 0; y < room.h; y++) {
    for (let x = 0; x < room.w; x++) {
      const cand: Item = { id, kind, x, y, turned: false };
      if (problemFor(room, items, cand) === null) return { items: [...items, cand], problem: null, added: cand };
    }
  }
  return { items, problem: 'full', added: null };
}

// Drop the pieces that no longer fit after the room is redrawn. Returns how many went.
export function fitAfterResize(room: Room, items: Item[]): { items: Item[]; dropped: number } {
  const kept: Item[] = [];
  for (const it of items) if (problemFor(room, kept, it) === null) kept.push(it);
  return { items: kept, dropped: items.length - kept.length };
}

export function roomArea(room: Room): number {
  return room.w * room.h * (cell / 100) ** 2;
}

export function usedArea(items: Item[]): number {
  return items.reduce((sum, it) => {
    const f = footprint(it);
    return sum + f.w * f.h * (cell / 100) ** 2;
  }, 0);
}

export const metres = (squares: number): string => ((squares * cell) / 100).toFixed(2);

export function fill(template: string, vars: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_, k: string) => String(vars[k] ?? ''));
}
