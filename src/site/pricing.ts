// Indicative pricing model for the quote estimator (JOD). Fictional numbers.
export type ProjectType = 'kitchen' | 'bath' | 'home' | 'commercial';
export type Finish = 'standard' | 'premium' | 'luxury';
export type Extra = 'demo' | 'plumbing' | 'electrical' | 'carpentry' | 'drawings';

export const projectTypes: ProjectType[] = ['kitchen', 'bath', 'home', 'commercial'];
export const finishes: Finish[] = ['standard', 'premium', 'luxury'];
export const extras: Extra[] = ['demo', 'plumbing', 'electrical', 'carpentry', 'drawings'];

/** m² slider bounds + default per type */
export const sizes: Record<ProjectType, { min: number; max: number; step: number; def: number; presets: number[] }> = {
  kitchen: { min: 5, max: 45, step: 1, def: 14, presets: [9, 14, 22] },
  bath: { min: 3, max: 20, step: 0.5, def: 6, presets: [4, 6, 9] },
  home: { min: 60, max: 450, step: 5, def: 160, presets: [110, 160, 240] },
  commercial: { min: 20, max: 600, step: 5, def: 80, presets: [30, 80, 200] },
};

/** JOD per m² for the base works */
export const rates: Record<ProjectType, Record<Finish, number>> = {
  kitchen: { standard: 240, premium: 390, luxury: 640 },
  bath: { standard: 290, premium: 460, luxury: 740 },
  home: { standard: 135, premium: 220, luxury: 365 },
  commercial: { standard: 160, premium: 265, luxury: 430 },
};

/** Extras: per m² rate, flat amount by type, and a minimum */
export const extraPricing: Record<Extra, { perM2: number; flat: Record<ProjectType, number>; min: number }> = {
  demo: { perM2: 16, flat: { kitchen: 0, bath: 0, home: 0, commercial: 0 }, min: 220 },
  plumbing: { perM2: 0, flat: { kitchen: 420, bath: 640, home: 1750, commercial: 880 }, min: 0 },
  electrical: { perM2: 21, flat: { kitchen: 150, bath: 90, home: 0, commercial: 0 }, min: 260 },
  carpentry: { perM2: 0, flat: { kitchen: 1150, bath: 380, home: 3400, commercial: 2600 }, min: 0 },
  drawings: { perM2: 5, flat: { kitchen: 0, bath: 0, home: 0, commercial: 0 }, min: 280 },
};

export const supervisionRate = 0.08;
export const lowFactor = 0.9;
export const highFactor = 1.15;

/** Typical build time in weeks [min, max] for a default-size job */
export const weeks: Record<ProjectType, [number, number]> = {
  kitchen: [3, 5],
  bath: [2, 3],
  home: [10, 16],
  commercial: [4, 8],
};
export const finishWeeks: Record<Finish, number> = { standard: 1, premium: 1.15, luxury: 1.35 };

export interface Estimate {
  base: number;
  extras: { key: Extra; amount: number }[];
  supervision: number;
  total: number;
  low: number;
  high: number;
  weeks: [number, number];
}

const round50 = (n: number) => Math.round(n / 50) * 50;

export function estimate(type: ProjectType, area: number, finish: Finish, chosen: Extra[]): Estimate {
  const base = area * rates[type][finish];
  const ex = chosen.map((key) => {
    const p = extraPricing[key];
    const amount = Math.max(p.min, p.perM2 * area + p.flat[type]);
    return { key, amount };
  });
  const sub = base + ex.reduce((s, e) => s + e.amount, 0);
  const supervision = sub * supervisionRate;
  const total = sub + supervision;
  const scale = Math.max(0.7, Math.min(1.8, Math.sqrt(area / sizes[type].def)));
  const f = finishWeeks[finish];
  return {
    base,
    extras: ex,
    supervision,
    total,
    low: round50(total * lowFactor),
    high: round50(total * highFactor),
    weeks: [Math.max(1, Math.round(weeks[type][0] * scale * f)), Math.max(2, Math.round(weeks[type][1] * scale * f))],
  };
}
