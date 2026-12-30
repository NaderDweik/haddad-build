// Share a saved estimate by link: the link holds only the estimate's figures, never a name, phone or address.
// Pure rules, no DOM. The link is base64url of compact JSON in the hash, at most 2 KB, checked field by field.
import { extras as allExtras, finishes, projectTypes, type Extra, type Finish, type ProjectType } from '../../site/pricing';
import type { SavedEstimate } from '../../site/estimates';
import type { Item } from '../compare-estimates/logic';

export const MAX_LINK = 2048;
const MAX_MONEY = 10_000_000;

/** The shared figures. Short keys keep the link small. */
export interface Shared {
  t: ProjectType; // kind of job
  a: number; // area, m²
  f: Finish;
  x: Extra[]; // extras chosen
  s: string; // day it was saved, YYYY-MM-DD
  tot: number; // total, JOD
  base: number;
  sup: number; // supervision
  lo: number; // low end of the range
  hi: number; // high end of the range
  w: [number, number]; // weeks
}

const isNum = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);
const money = (v: unknown): v is number => isNum(v) && v >= 0 && v <= MAX_MONEY;

/** A real calendar day, such as 2028-02-29 but not 2026-02-30. */
const isYmd = (s: unknown): s is string => {
  if (typeof s !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  const t = Date.UTC(+s.slice(0, 4), +s.slice(5, 7) - 1, +s.slice(8, 10));
  return new Date(t).toISOString().slice(0, 10) === s;
};

const pad = (n: number) => String(n).padStart(2, '0');

/** Day the estimate was saved, in local time. */
export const localDay = (iso: string): string => {
  const d = new Date(iso);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

/** Turns a saved estimate into the shared figures. */
export function toShared(e: SavedEstimate): Shared {
  const x = e.estimate;
  return {
    t: e.type,
    a: e.area,
    f: e.finish,
    x: e.extras as Extra[],
    s: localDay(e.savedAt),
    tot: Math.round(x.total),
    base: Math.round(x.base),
    sup: Math.round(x.supervision),
    lo: Math.round(x.low),
    hi: Math.round(x.high),
    w: [x.weeks[0], x.weeks[1]],
  };
}

/** Shared figures as a comparison row, so the same rows and rules as the compare page apply. */
export const toItem = (id: string, v: Shared): Item => ({
  id,
  type: v.t,
  area: v.a,
  finish: v.f,
  extras: v.x,
  base: v.base,
  supervision: v.sup,
  total: v.tot,
  low: v.lo,
  high: v.hi,
  weeks: v.w,
});

const b64url = (bytes: Uint8Array): string => {
  let bin = '';
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
};

/** Encodes any JSON value as base64url UTF-8. Null when the result would be over 2 KB. */
export function encodeLink(v: unknown): string | null {
  const s = b64url(new TextEncoder().encode(JSON.stringify(v)));
  return s.length <= MAX_LINK ? s : null;
}

/** Decodes a base64url UTF-8 JSON value. Null for anything that is not one. */
export function decodeLink(d: unknown): unknown {
  if (typeof d !== 'string' || d.length === 0 || d.length > MAX_LINK || !/^[A-Za-z0-9_-]+$/.test(d) || d.length % 4 === 1) return null;
  try {
    const b64 = d.replace(/-/g, '+').replace(/_/g, '/').padEnd(Math.ceil(d.length / 4) * 4, '=');
    const bytes = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
    return JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes));
  } catch {
    return null;
  }
}

/** Checks each field of a decoded link. One bad field and the whole link is refused. */
export function validShared(v: unknown): Shared | null {
  if (!v || typeof v !== 'object' || Array.isArray(v)) return null;
  const o = v as Record<string, unknown>;
  const w = o.w;
  if (!(projectTypes as string[]).includes(o.t as string)) return null;
  if (!isNum(o.a) || o.a < 1 || o.a > 1000) return null;
  if (!(finishes as string[]).includes(o.f as string)) return null;
  if (!Array.isArray(o.x) || o.x.length > allExtras.length || !o.x.every((e) => (allExtras as string[]).includes(e as string))) return null;
  if (new Set(o.x).size !== o.x.length) return null;
  if (!isYmd(o.s)) return null;
  if (!money(o.tot) || !money(o.base) || !money(o.sup) || !money(o.lo) || !money(o.hi)) return null;
  if ((o.lo as number) > (o.hi as number)) return null;
  if (!Array.isArray(w) || w.length !== 2 || !w.every((n) => Number.isInteger(n) && n >= 1 && n <= 200) || w[0] > w[1]) return null;
  return {
    t: o.t as ProjectType,
    a: o.a,
    f: o.f as Finish,
    x: o.x as Extra[],
    s: o.s,
    tot: o.tot as number,
    base: o.base as number,
    sup: o.sup as number,
    lo: o.lo as number,
    hi: o.hi as number,
    w: [w[0], w[1]],
  };
}

/** Where the total sits in its range, 0 to 100, for the range marker. */
export function markAt(s: Pick<Shared, 'tot' | 'lo' | 'hi'>): number {
  if (s.hi <= s.lo) return 50;
  return Math.min(100, Math.max(0, ((s.tot - s.lo) / (s.hi - s.lo)) * 100));
}
