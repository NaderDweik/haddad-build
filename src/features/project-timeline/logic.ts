// Renovation timeline: pure rules. Weeks are numbered from 1. No DOM, no dates except by argument.

export const limits = { maxRooms: 8, minWeeks: 1, maxWeeks: 6, maxName: 40, minCrews: 1, maxCrews: 3 } as const;

export interface Room {
  id: string;
  name: string;
  weeks: number;
}

/** A room placed on the plan. Start and end are week numbers, both inclusive. */
export interface Placed {
  id: string;
  name: string;
  crew: number;
  start: number;
  end: number;
}

export interface Plan {
  items: Placed[];
  /** Last week in use, 0 when there is nothing to plan */
  weeks: number;
}

/**
 * Places each room, in the order given, on the crew that frees up first
 * (ties go to the lowest crew number). A crew never works on two rooms at once.
 */
export function schedule(rooms: Room[], crews: number): Plan {
  const n = Math.min(limits.maxCrews, Math.max(limits.minCrews, Math.floor(crews) || limits.minCrews));
  const free = Array.from({ length: n }, () => 0); // last busy week per crew
  const items: Placed[] = [];
  for (const r of rooms) {
    let crew = 0;
    for (let c = 1; c < n; c++) if (free[c] < free[crew]) crew = c;
    const start = free[crew] + 1;
    const end = start + r.weeks - 1;
    free[crew] = end;
    items.push({ id: r.id, name: r.name, crew: crew + 1, start, end });
  }
  return { items, weeks: Math.max(0, ...items.map((i) => i.end)) };
}

/** Trims and collapses spaces. Returns '' when nothing is left. */
export function cleanName(raw: string): string {
  return raw.replace(/\s+/g, ' ').trim();
}

/** Accepts only whole numbers written in plain digits, within the allowed range. */
export function parseWeeks(raw: string): number | null {
  const t = raw.trim();
  if (!/^\d{1,2}$/.test(t)) return null;
  const n = Number(t);
  return n >= limits.minWeeks && n <= limits.maxWeeks ? n : null;
}

export type RoomCheck = { ok: true; name: string; weeks: number } | { ok: false; field: 'name' | 'weeks' };

export function checkRoom(name: string, weeks: string): RoomCheck {
  const clean = cleanName(name);
  if (!clean || clean.length > limits.maxName) return { ok: false, field: 'name' };
  const w = parseWeeks(weeks);
  if (w === null) return { ok: false, field: 'weeks' };
  return { ok: true, name: clean, weeks: w };
}

/** Reads a YYYY-MM-DD string as a local calendar day. Rejects dates that do not exist (30 Feb). */
export function parseDate(raw: string): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(raw.trim());
  if (!m) return null;
  const [y, mo, d] = [Number(m[1]), Number(m[2]) - 1, Number(m[3])];
  const date = new Date(y, mo, d);
  return date.getFullYear() === y && date.getMonth() === mo && date.getDate() === d ? date : null;
}

/** The same local calendar day, moved by whole days. Works across months, years and clock changes. */
export function addDays(date: Date, days: number): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
}

/** First day of a week (1-based) counted from the start date. */
export function weekStart(start: Date, week: number): Date {
  return addDays(start, 7 * (week - 1));
}

/** Replaces {name} placeholders. Unknown placeholders are left as they are. */
export function fill(template: string, vars: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (whole, key: string) => (key in vars ? String(vars[key]) : whole));
}
