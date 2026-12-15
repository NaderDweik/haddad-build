// Saved estimates, persisted per browser under one localStorage key.
import type { Estimate, Extra, Finish, ProjectType } from './pricing';

export interface SavedEstimate {
  id: string;
  savedAt: string; // ISO timestamp
  type: ProjectType;
  area: number;
  finish: Finish;
  extras: Extra[];
  estimate: Estimate;
}

const KEY = 'haddad-build:estimates';
const MAX = 20;

const isEstimate = (x: unknown): x is Estimate => {
  if (!x || typeof x !== 'object') return false;
  const o = x as Record<string, unknown>;
  return (
    typeof o.low === 'number' &&
    typeof o.high === 'number' &&
    typeof o.total === 'number' &&
    typeof o.base === 'number' &&
    typeof o.supervision === 'number' &&
    Array.isArray(o.extras) &&
    Array.isArray(o.weeks)
  );
};

const isSaved = (x: unknown): x is SavedEstimate => {
  if (!x || typeof x !== 'object') return false;
  const o = x as Record<string, unknown>;
  return (
    typeof o.id === 'string' &&
    typeof o.savedAt === 'string' &&
    typeof o.type === 'string' &&
    typeof o.area === 'number' &&
    typeof o.finish === 'string' &&
    Array.isArray(o.extras) &&
    isEstimate(o.estimate)
  );
};

function persist(list: SavedEstimate[]): boolean {
  try {
    localStorage.setItem(KEY, JSON.stringify(list));
    return true;
  } catch {
    return false; // storage blocked or full: the list still works for this page view
  }
}

export function loadEstimates(): SavedEstimate[] {
  try {
    const raw = localStorage.getItem(KEY);
    const data: unknown = raw ? JSON.parse(raw) : [];
    return Array.isArray(data) ? data.filter(isSaved).slice(0, MAX) : [];
  } catch {
    return [];
  }
}

const newId = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;

/** Adds an estimate to the top of the list (newest first), capped at MAX. */
export function addEstimate(list: SavedEstimate[], draft: Omit<SavedEstimate, 'id' | 'savedAt'>): SavedEstimate[] {
  const item: SavedEstimate = { ...draft, id: newId(), savedAt: new Date().toISOString() };
  const next = [item, ...list].slice(0, MAX);
  persist(next);
  return next;
}

export function removeEstimate(list: SavedEstimate[], id: string): SavedEstimate[] {
  const next = list.filter((e) => e.id !== id);
  persist(next);
  return next;
}
