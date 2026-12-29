// Handover warranty: items from a finished job, how long each is covered, and a draft fix request. Pure, no DOM.
// Dates are calendar days written as YYYY-MM-DD, so no time zone can move them.

export const KEY = 'haddad-build:warranty';
export const MAX_ITEMS = 50;
export const ENDING_DAYS = 60; // covered, but ending within this many days
export const trades = ['plumbing', 'electrical', 'tiling', 'joinery', 'paint', 'general'] as const;
export const covers = [6, 12, 24] as const;
export type Trade = (typeof trades)[number];
export type Cover = (typeof covers)[number];
export interface Item { id: string; item: string; trade: Trade; handover: string; months: Cover }
export type Status = 'active' | 'ending' | 'expired';

const DAY = 86_400_000;
const pad = (n: number) => String(n).padStart(2, '0');

/** Today's date on this device, in local time. Never toISOString(): that is UTC and can be a day off. */
export const ymd = (d: Date): string => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

const utc = (s: string) => Date.UTC(+s.slice(0, 4), +s.slice(5, 7) - 1, +s.slice(8, 10));

/** A real calendar day, such as 2028-02-29 but not 2026-02-30. */
export const isYmd = (s: unknown): s is string =>
  typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s) && new Date(utc(s)).toISOString().slice(0, 10) === s;

export const addDays = (s: string, n: number): string => new Date(utc(s) + n * DAY).toISOString().slice(0, 10);

/** Whole days from a to b: positive when b is later. */
export const daysBetween = (a: string, b: string): number => Math.round((utc(b) - utc(a)) / DAY);

/** Adds calendar months and keeps the day where the month allows it: 31 August + 6 months is 28 February. */
export function addMonths(s: string, n: number): string {
  const y = +s.slice(0, 4);
  const m = +s.slice(5, 7) - 1 + n;
  const ty = y + Math.floor(m / 12);
  const tm = ((m % 12) + 12) % 12;
  const last = new Date(Date.UTC(ty, tm + 1, 0)).getUTCDate();
  return `${ty}-${pad(tm + 1)}-${pad(Math.min(+s.slice(8, 10), last))}`;
}

/** The last day the item is covered: the day before the same date, months later. */
export const coverEnd = (handover: string, months: number): string => addDays(addMonths(handover, months), -1);

export function statusOf(item: Pick<Item, 'handover' | 'months'>, today: string): { days: number; status: Status; end: string } {
  const end = coverEnd(item.handover, item.months);
  const days = daysBetween(today, end);
  const status: Status = days < 0 ? 'expired' : days <= ENDING_DAYS ? 'ending' : 'active';
  return { days, status, end };
}

/** Covered items first, the ones ending soonest at the top; expired items last. */
export function sortItems(items: Item[], today: string): Item[] {
  const rank = (i: Item) => {
    const { days, status } = statusOf(i, today);
    return status === 'expired' ? [1, -days] : [0, days];
  };
  return [...items].sort((a, b) => {
    const [ra, rb] = [rank(a), rank(b)];
    return ra[0] - rb[0] || ra[1] - rb[1] || a.item.localeCompare(b.item);
  });
}

export type Check = { ok: true; item: Omit<Item, 'id'> } | { ok: false; why: 'item' | 'trade' | 'future' | 'date' | 'cover' | 'full' };

/** Checks a new item before it is kept. The handover cannot be in the future, and the list has a limit. */
export function validateNew(input: { item: string; trade: string; handover: string; months: string }, count: number, today: string): Check {
  if (count >= MAX_ITEMS) return { ok: false, why: 'full' };
  const item = input.item.trim().replace(/\s+/g, ' ');
  if (item.length < 2 || item.length > 80) return { ok: false, why: 'item' };
  if (!(trades as readonly string[]).includes(input.trade)) return { ok: false, why: 'trade' };
  if (!isYmd(input.handover)) return { ok: false, why: 'date' };
  if (input.handover > today) return { ok: false, why: 'future' };
  const months = Number(input.months);
  if (!(covers as readonly number[]).includes(months)) return { ok: false, why: 'cover' };
  return { ok: true, item: { item, trade: input.trade as Trade, handover: input.handover, months: months as Cover } };
}

/** Reads the saved list. Entries that do not check out are dropped, and the list is capped. */
export function readList(raw: string | null): Item[] {
  if (!raw) return [];
  let v: unknown;
  try { v = JSON.parse(raw); } catch { return []; }
  if (!Array.isArray(v)) return [];
  const out: Item[] = [];
  const ids = new Set<string>();
  for (const x of v) {
    if (out.length >= MAX_ITEMS) break;
    if (!x || typeof x !== 'object') continue;
    const o = x as Record<string, unknown>;
    if (typeof o.id !== 'string' || o.id.length > 40 || ids.has(o.id)) continue;
    if (typeof o.item !== 'string' || o.item.length < 1 || o.item.length > 80) continue;
    if (!(trades as readonly unknown[]).includes(o.trade) || !isYmd(o.handover) || !(covers as readonly unknown[]).includes(o.months)) continue;
    ids.add(o.id);
    out.push({ id: o.id, item: o.item, trade: o.trade as Trade, handover: o.handover, months: o.months as Cover });
  }
  return out;
}

export interface DraftCopy {
  tradeNames: Record<Trade, string>;
  hello: string;
  intro: string;
  item: string; // {item}, {trade}
  dates: string; // {handover}, {end}
  fault: string; // {note}
  blank: string; // used when the visitor has not written the fault yet
  noticed: string; // {date}
  ask: string;
  expired: string; // {end}
  thanks: string;
}

/** A plain-text fix request the visitor can copy into a message. No phone numbers or addresses are added. */
export function draftFix(item: Item, note: string, today: string, copy: DraftCopy): string {
  const { end, status } = statusOf(item, today);
  const fill = (t: string, v: Record<string, string>) => Object.entries(v).reduce((x, [k, val]) => x.replaceAll(`{${k}}`, val), t);
  const lines = [
    copy.hello,
    '',
    copy.intro,
    fill(copy.item, { item: item.item, trade: copy.tradeNames[item.trade] }),
    fill(copy.dates, { handover: item.handover, end }),
    fill(copy.fault, { note: note.trim().replace(/\s+/g, ' ').slice(0, 300) || copy.blank }),
    fill(copy.noticed, { date: today }),
    '',
    status === 'expired' ? fill(copy.expired, { end }) : copy.ask,
    '',
    copy.thanks,
  ];
  return lines.join('\n');
}
