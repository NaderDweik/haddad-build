// Theme choice: pure rules. The page's head script in layouts/Shell.astro repeats these few lines,
// because it must run before the page paints.

export const storageKey = 'haddad-build:theme';
export const modes = ['system', 'light', 'dark'] as const;
export type Mode = (typeof modes)[number];
export type Theme = 'light' | 'dark';

/** Anything other than an explicit light or dark choice means "follow the device". */
export function parseMode(raw: string | null): Mode {
  return raw === 'light' || raw === 'dark' ? raw : 'system';
}

export function resolveTheme(mode: Mode, devicePrefersDark: boolean): Theme {
  if (mode === 'system') return devicePrefersDark ? 'dark' : 'light';
  return mode;
}
