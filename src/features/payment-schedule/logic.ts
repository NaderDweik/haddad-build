// Payment schedule: a saved estimate's total split into milestone payments along the project timeline. Pure, no DOM.
// Dates are calendar days written as YYYY-MM-DD, so no time zone can move them.

export const KEY = 'haddad-build:payment-schedule';
export const DUE_WINDOW = 14; // days ahead that count as "due soon"

/** Share of the total and where it falls on the timeline (0 = start, 1 = handover). Shares add up to 100. */
export const stages = [
  { id: 'deposit', pct: 20, at: 0 },
  { id: 'rough', pct: 30, at: 0.35 },
  { id: 'fit', pct: 30, at: 0.7 },
  { id: 'handover', pct: 20, at: 1 },
] as const;

export type StageId = (typeof stages)[number]['id'];
export interface Milestone { id: StageId; pct: number; amount: number; due: string }
export type Status = 'paid' | 'overdue' | 'due' | 'later';
export interface State { estimateId: string; start: string; paid: StageId[] }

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

/** Length of the job in days, from the middle of the estimate's week range. */
export const planDays = (weeks: [number, number]): number => Math.max(1, Math.round(((weeks[0] + weeks[1]) / 2) * 7));

/**
 * The milestones with amounts in whole dinars. The last one takes the rounding, so they always add up to the total.
 * Each falls due a share of the way along the job, counted from the start date.
 */
export function buildPlan(total: number, weeks: [number, number], start: string): Milestone[] {
  const whole = Math.round(total);
  const days = planDays(weeks);
  const amounts = stages.map((s, i) => (i < stages.length - 1 ? Math.round((whole * s.pct) / 100) : 0));
  amounts[stages.length - 1] = whole - amounts.reduce((a, b) => a + b, 0);
  return stages.map((s, i) => ({ id: s.id, pct: s.pct, amount: amounts[i], due: addDays(start, Math.round(s.at * days)) }));
}

/** Paid wins. Otherwise: overdue if the day has passed, due if it is today or within the window, else later. */
export function statusOf(m: Pick<Milestone, 'due'>, paid: boolean, today: string): Status {
  if (paid) return 'paid';
  const d = daysBetween(today, m.due);
  if (d < 0) return 'overdue';
  return d <= DUE_WINDOW ? 'due' : 'later';
}

export function totals(plan: Milestone[], paid: StageId[], today: string) {
  const sum = { paid: 0, open: 0, overdue: 0 };
  for (const m of plan) {
    const st = statusOf(m, paid.includes(m.id), today);
    if (st === 'paid') sum.paid += m.amount;
    else {
      sum.open += m.amount;
      if (st === 'overdue') sum.overdue += m.amount;
    }
  }
  return sum;
}

/** Reads the saved state. Anything malformed becomes null, and unknown stage names are dropped. */
export function readState(raw: string | null): State | null {
  if (!raw) return null;
  let v: unknown;
  try { v = JSON.parse(raw); } catch { return null; }
  if (!v || typeof v !== 'object') return null;
  const o = v as Record<string, unknown>;
  if (typeof o.estimateId !== 'string' || o.estimateId.length > 64 || !isYmd(o.start) || !Array.isArray(o.paid)) return null;
  const known = new Set<string>(stages.map((s) => s.id));
  const paid = [...new Set(o.paid.filter((p): p is StageId => typeof p === 'string' && known.has(p)))];
  return { estimateId: o.estimateId, start: o.start, paid };
}
