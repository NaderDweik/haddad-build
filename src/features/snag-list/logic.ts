// Handover snag list: the faults found when a job is handed over. Pure functions, no DOM.

export const storageKey = 'haddad-build:snags';

export const rooms = ['kitchen', 'bathroom', 'bedroom', 'living', 'hallway', 'balcony', 'other'] as const;
export type Room = (typeof rooms)[number];

export const statuses = ['open', 'fixed', 'accepted'] as const;
export type Status = (typeof statuses)[number];
export type Filter = 'all' | Status;

export interface Snag {
  id: string;
  room: Room;
  note: string;
  status: Status;
  photo?: string; // a small JPEG as a data URL
  createdAt: string; // ISO timestamp, shown in local time
}

export const limits = { maxNote: 200, maxSnags: 60, maxPhotoChars: 250_000, maxSide: 900 } as const;

const photoPattern = /^data:image\/jpeg;base64,[A-Za-z0-9+/]+=*$/;

export const isPhoto = (s: unknown): s is string =>
  typeof s === 'string' && s.length <= limits.maxPhotoChars && photoPattern.test(s);

// Notes are plain text: spaces collapsed, edges trimmed. Null when there is nothing left.
export function cleanNote(raw: string): string | null {
  const t = raw.replace(/\s+/g, ' ').trim();
  return t.length ? t : null;
}

// Storage is trusted as little as the form: each saved snag is checked, bad ones are dropped.
export function parseSnags(raw: string | null): Snag[] {
  if (!raw) return [];
  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    return [];
  }
  if (!Array.isArray(data)) return [];
  const out: Snag[] = [];
  for (const item of data as unknown[]) {
    if (!item || typeof item !== 'object') continue;
    const o = item as Record<string, unknown>;
    const note = typeof o.note === 'string' ? cleanNote(o.note) : null;
    if (typeof o.id !== 'string' || !o.id || note === null || note.length > limits.maxNote) continue;
    if (!(rooms as readonly unknown[]).includes(o.room) || !(statuses as readonly unknown[]).includes(o.status)) continue;
    if (typeof o.createdAt !== 'string' || Number.isNaN(Date.parse(o.createdAt))) continue;
    const snag: Snag = { id: o.id, room: o.room as Room, note, status: o.status as Status, createdAt: o.createdAt };
    // A bad photo is dropped on its own; the note itself is still worth keeping.
    if (isPhoto(o.photo)) snag.photo = o.photo;
    out.push(snag);
    if (out.length >= limits.maxSnags) break;
  }
  return out;
}

export type AddError = 'note' | 'full';

export function addSnag(
  list: Snag[],
  draft: { room: Room; note: string; photo?: string; createdAt: string; id: string },
): { list: Snag[]; error: AddError | null } {
  if (list.length >= limits.maxSnags) return { list, error: 'full' };
  const note = cleanNote(draft.note);
  if (note === null || note.length > limits.maxNote) return { list, error: 'note' };
  const snag: Snag = { id: draft.id, room: draft.room, note, status: 'open', createdAt: draft.createdAt };
  if (draft.photo && isPhoto(draft.photo)) snag.photo = draft.photo;
  return { list: [...list, snag], error: null };
}

export function setStatus(list: Snag[], id: string, status: Status): Snag[] {
  return list.map((s) => (s.id === id ? { ...s, status } : s));
}

export function removeSnag(list: Snag[], id: string): Snag[] {
  return list.filter((s) => s.id !== id);
}

export function visible(list: Snag[], filter: Filter): Snag[] {
  return filter === 'all' ? list : list.filter((s) => s.status === filter);
}

export function counts(list: Snag[]): Record<Status, number> & { total: number } {
  const c = { open: 0, fixed: 0, accepted: 0, total: list.length };
  for (const s of list) c[s.status]++;
  return c;
}

// The sheet lists each room in the order of the rooms list, and skips empty rooms.
export function byRoom(list: Snag[]): { room: Room; items: Snag[] }[] {
  return rooms.map((room) => ({ room, items: list.filter((s) => s.room === room) })).filter((g) => g.items.length > 0);
}

export function newId(now: number, rand: number): string {
  return `s${now.toString(36)}${Math.floor(rand * 1e6).toString(36)}`;
}
