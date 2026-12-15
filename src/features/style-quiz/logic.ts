// Style quiz: pure scoring. No DOM.

export const styles = ['warm', 'calm', 'classic', 'bold'] as const;
export type StyleId = (typeof styles)[number];

/** The project palette (tint) that best shows each style. Matches the tints in site content. */
export const tintFor: Record<StyleId, string> = { warm: 'oak', calm: 'sage', classic: 'clay', bold: 'navy' };

export type Side = 'a' | 'b';

/** Each choice adds one point to every style it lists. Order of the list: a before b. */
export const pairs: Record<Side, StyleId[]>[] = [
  { a: ['warm', 'classic'], b: ['bold'] }, // materials
  { a: ['calm'], b: ['bold'] }, // walls
  { a: ['calm'], b: ['classic'] }, // layout
  { a: ['warm'], b: ['bold'] }, // light
  { a: ['classic'], b: ['calm'] }, // kitchen
  { a: ['warm'], b: ['calm'] }, // bathroom
];

export type Scores = Record<StyleId, number>;

export function score(answers: Side[]): Scores {
  const s: Scores = { warm: 0, calm: 0, classic: 0, bold: 0 };
  answers.forEach((side, i) => {
    const pair = pairs[i];
    if (!pair) return; // extra answers beyond the quiz are ignored
    for (const style of pair[side]) s[style] += 1;
  });
  return s;
}

/** The style with the most points. A tie goes to the style listed first. */
export function topStyle(scores: Scores): StyleId {
  return styles.reduce((best, s) => (scores[s] > scores[best] ? s : best), styles[0]);
}

export interface Project {
  id: string;
  tint: string;
}

/** Projects that share the palette of the style. */
export function matchProjects<T extends Project>(style: StyleId, projects: T[]): T[] {
  return projects.filter((p) => p.tint === tintFor[style]);
}
