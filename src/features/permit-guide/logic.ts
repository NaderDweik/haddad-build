// Permit and paperwork checklist: which steps apply to which kind of work, and the saved progress.
// Pure functions, no DOM. Rules differ by area, so the steps are guidance to check, not legal advice.

export const storageKey = 'haddad-build:permits';

export const workTypes = ['finishes', 'kitchen', 'bathroom', 'electrical', 'plumbing', 'walls'] as const;
export type WorkType = (typeof workTypes)[number];

export const stepIds = [
  'contract',
  'scope',
  'ask',
  'permit',
  'engineer',
  'electrician',
  'plumber',
  'gas',
  'neighbours',
  'waste',
  'inspection',
  'records',
] as const;
export type StepId = (typeof stepIds)[number];

// The steps that apply to each kind of work, in the order people meet them.
export const plan: Record<WorkType, StepId[]> = {
  finishes: ['contract', 'scope', 'ask', 'waste', 'records'],
  kitchen: ['contract', 'scope', 'ask', 'permit', 'electrician', 'plumber', 'gas', 'waste', 'inspection', 'records'],
  bathroom: ['contract', 'scope', 'ask', 'permit', 'electrician', 'plumber', 'waste', 'inspection', 'records'],
  electrical: ['contract', 'scope', 'electrician', 'inspection', 'records'],
  plumbing: ['contract', 'scope', 'plumber', 'inspection', 'records'],
  walls: ['contract', 'scope', 'ask', 'engineer', 'permit', 'electrician', 'neighbours', 'waste', 'inspection', 'records'],
};

// Checked steps, per kind of work.
export type Progress = Partial<Record<WorkType, StepId[]>>;

const isWork = (v: string): v is WorkType => (workTypes as readonly string[]).includes(v);
const isStep = (v: unknown): v is StepId => typeof v === 'string' && (stepIds as readonly string[]).includes(v);

// Junk in storage is dropped, not trusted: unknown kinds, unknown steps and steps that do not apply.
export function parseProgress(raw: string | null): Progress {
  if (!raw) return {};
  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    return {};
  }
  if (!data || typeof data !== 'object' || Array.isArray(data)) return {};
  const out: Progress = {};
  for (const [type, value] of Object.entries(data as Record<string, unknown>)) {
    if (!isWork(type) || !Array.isArray(value)) continue;
    const kept = plan[type].filter((step) => value.includes(step) && isStep(step));
    if (kept.length) out[type] = kept;
  }
  return out;
}

export function setChecked(progress: Progress, type: WorkType, step: StepId, checked: boolean): Progress {
  const now = new Set(progress[type] ?? []);
  if (checked) now.add(step);
  else now.delete(step);
  const next = { ...progress };
  // Keep the order of the plan, so the saved text is stable.
  next[type] = plan[type].filter((s) => now.has(s));
  return next;
}

export function clearType(progress: Progress, type: WorkType): Progress {
  const next = { ...progress };
  delete next[type];
  return next;
}

export function doneCount(progress: Progress, type: WorkType): number {
  const checked = new Set(progress[type] ?? []);
  return plan[type].filter((s) => checked.has(s)).length;
}

export function percent(progress: Progress, type: WorkType): number {
  const total = plan[type].length;
  return total ? Math.round((doneCount(progress, type) / total) * 100) : 0;
}
