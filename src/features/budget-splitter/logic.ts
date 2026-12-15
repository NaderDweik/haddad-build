// Budget splitter: one total, split across trades by percentage. Pure functions, no DOM.
import { parseNumber } from '../paint-calculator/logic';

export const trades = ['demolition', 'electrical', 'plumbing', 'tiling', 'joinery', 'paint', 'contingency'] as const;
export type Trade = (typeof trades)[number];
export type Shares = Record<Trade, number>; // whole percentages that add up to 100
export type Amounts = Record<Trade, number>; // whole dinars that add up to the total

export const limits = { minTotal: 1000, maxTotal: 500000, lowContingency: 5 } as const; // JOD
export const defaultShares: Shares = { demolition: 10, electrical: 15, plumbing: 15, tiling: 18, joinery: 22, paint: 10, contingency: 10 };

// Largest-remainder rounding: whole numbers that add up exactly to the target.
function wholeParts(raw: number[], target: number): number[] {
  const floors = raw.map(Math.floor);
  let left = target - floors.reduce((a, b) => a + b, 0);
  const order = raw
    .map((x, i) => ({ i, frac: x - Math.floor(x) }))
    .sort((a, b) => b.frac - a.frac || a.i - b.i)
    .map((p) => p.i);
  for (let k = 0; k < left; k++) floors[order[k % order.length]]++;
  return floors;
}

// Moving one slider gives the others the rest of the 100%, in the same proportion as before.
export function setShare(shares: Shares, trade: Trade, value: number): Shares {
  const v = Math.min(100, Math.max(0, Math.round(Number.isFinite(value) ? value : 0)));
  const others = trades.filter((t) => t !== trade);
  const rest = 100 - v;
  const oldSum = others.reduce((sum, t) => sum + shares[t], 0);
  const raw = others.map((t) => (oldSum > 0 ? (shares[t] * rest) / oldSum : rest / others.length));
  const parts = wholeParts(raw, rest);
  const next = { ...shares, [trade]: v } as Shares;
  others.forEach((t, i) => (next[t] = parts[i]));
  return next;
}

export function split(total: number, shares: Shares): Amounts {
  const parts = wholeParts(
    trades.map((t) => (total * shares[t]) / 100),
    total,
  );
  return Object.fromEntries(trades.map((t, i) => [t, parts[i]])) as Amounts;
}

// Whole dinars from the form. Null when it is not a number in the allowed range.
export function parseTotal(raw: string): number | null {
  // Thousands separators (comma, Arabic comma, spaces) are not decimals here.
  const n = parseNumber(raw.replace(/[,\u066C\s]/g, ''));
  if (n === null) return null;
  const whole = Math.round(n);
  return whole >= limits.minTotal && whole <= limits.maxTotal ? whole : null;
}

export function lowContingency(shares: Shares): boolean {
  return shares.contingency < limits.lowContingency;
}

export function fill(template: string, vars: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_, k: string) => String(vars[k] ?? ''));
}
