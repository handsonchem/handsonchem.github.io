// Unit 7: chemical equilibrium. Reaction quotient Q, exact ICE-table solutions,
// Le Chatelier stresses, the van 't Hoff temperature dependence of K, and Kp = Kc(RT)^Δn.
// Concentrations are in mol/L; every species is a gas, so Kc and Kp both apply.

export const R_KJ = 8.314e-3; // kJ/(mol·K)
export const R_ATM = 0.08206; // L·atm/(mol·K)

/** One species: nu < 0 for a reactant, nu > 0 for a product (signed stoichiometric coefficient). */
export type Species = { f: string; nu: number };

export type EqReaction = {
  key: string;
  name: string;
  /** Balanced equation for display. */
  eq: string;
  species: Species[];
  /** Kc at T (concentrations in mol/L). */
  K: number;
  T: number;
  /** ΔH° of the forward reaction, kJ/mol. */
  dH: number;
  /** Starting concentrations used when the reaction is picked. */
  start: number[];
  note: string;
};

// Kc values are the usual general-chemistry textbook values at the temperature given.
export const EQ_REACTIONS: EqReaction[] = [
  {
    key: 'n2o4',
    name: 'N₂O₄ ⇌ 2NO₂ (100 °C)',
    eq: 'N₂O₄(g) ⇌ 2NO₂(g)',
    species: [
      { f: 'N₂O₄', nu: -1 },
      { f: 'NO₂', nu: 2 },
    ],
    K: 0.36,
    T: 373,
    dH: 57.2,
    start: [0.1, 0],
    note: 'Colorless N₂O₄ splits into brown NO₂. Endothermic, and one mole of gas becomes two.',
  },
  {
    key: 'hi',
    name: 'H₂ + I₂ ⇌ 2HI (448 °C)',
    eq: 'H₂(g) + I₂(g) ⇌ 2HI(g)',
    species: [
      { f: 'H₂', nu: -1 },
      { f: 'I₂', nu: -1 },
      { f: 'HI', nu: 2 },
    ],
    K: 50.5,
    T: 721,
    dH: -9.4,
    start: [0.1, 0.1, 0],
    note: 'Two moles of gas on each side, so squeezing the container does not shift it.',
  },
  {
    key: 'nh3',
    name: 'N₂ + 3H₂ ⇌ 2NH₃ (472 °C)',
    eq: 'N₂(g) + 3H₂(g) ⇌ 2NH₃(g)',
    species: [
      { f: 'N₂', nu: -1 },
      { f: 'H₂', nu: -3 },
      { f: 'NH₃', nu: 2 },
    ],
    K: 0.105,
    T: 745,
    dH: -92.2,
    start: [1, 3, 0],
    note: 'The Haber process: exothermic, and four moles of gas become two.',
  },
  {
    key: 'pcl5',
    name: 'PCl₅ ⇌ PCl₃ + Cl₂ (250 °C)',
    eq: 'PCl₅(g) ⇌ PCl₃(g) + Cl₂(g)',
    species: [
      { f: 'PCl₅', nu: -1 },
      { f: 'PCl₃', nu: 1 },
      { f: 'Cl₂', nu: 1 },
    ],
    K: 0.0245,
    T: 523,
    dH: 87.9,
    start: [0.2, 0, 0],
    note: 'Kp = 1.05 at 250 °C, so Kc = Kp / (RT) = 0.0245.',
  },
  {
    key: 'no',
    name: 'N₂ + O₂ ⇌ 2NO (2000 K)',
    eq: 'N₂(g) + O₂(g) ⇌ 2NO(g)',
    species: [
      { f: 'N₂', nu: -1 },
      { f: 'O₂', nu: -1 },
      { f: 'NO', nu: 2 },
    ],
    K: 4.1e-4,
    T: 2000,
    dH: 180.5,
    start: [0.8, 0.2, 0],
    note: 'K is small, so very little NO forms: the place to try the “x is small” shortcut.',
  },
];

export const eqReaction = (key: string) => EQ_REACTIONS.find((r) => r.key === key) ?? EQ_REACTIONS[0];

/** Change in moles of gas, products minus reactants. */
export const deltaN = (r: EqReaction) => r.species.reduce((s, x) => s + x.nu, 0);

/** Kp in atm from Kc: Kp = Kc (RT)^Δn. */
export const kpFromKc = (r: EqReaction, Kc = r.K, T = r.T) => Kc * Math.pow(R_ATM * T, deltaN(r));

/** K at a new temperature from the van 't Hoff equation, assuming ΔH° stays constant. */
export const kAtT = (r: EqReaction, T: number) => r.K * Math.exp((-r.dH / R_KJ) * (1 / T - 1 / r.T));

/** Reaction quotient. Infinity when a product is present but a reactant is not; NaN when both sides are empty. */
export function quotient(species: Species[], c: number[]): number {
  let num = 1;
  let den = 1;
  species.forEach((s, i) => {
    const v = Math.pow(Math.max(0, c[i]), Math.abs(s.nu));
    if (s.nu > 0) num *= v;
    else den *= v;
  });
  if (den === 0) return num === 0 ? NaN : Infinity;
  return num / den;
}

export type Shift = 'right' | 'left' | 'none';

/** Which way a mixture must react to reach equilibrium. */
export function direction(Q: number, K: number, tol = 1e-3): Shift {
  if (Number.isNaN(Q)) return 'none';
  if (Q === Infinity) return 'left';
  if (Math.abs(Math.log(Q / K)) < tol) return 'none';
  return Q < K ? 'right' : 'left';
}

/** The range of the reaction extent x that keeps every concentration at or above zero. */
export function extentRange(species: Species[], c0: number[]): [number, number] {
  let lo = -Infinity;
  let hi = Infinity;
  species.forEach((s, i) => {
    const lim = c0[i] / Math.abs(s.nu);
    if (s.nu < 0) hi = Math.min(hi, lim);
    else lo = Math.max(lo, -lim);
  });
  return [lo, hi];
}

/**
 * Exact equilibrium: the extent x (mol/L, forward positive) for which Q(c0 + νx) = K.
 * ln Q rises steadily with x, so bisection on ln Q − ln K always converges.
 * Returns null when nothing can react (both sides empty).
 */
export function solveExtent(species: Species[], c0: number[], K: number): number | null {
  const [lo0, hi0] = extentRange(species, c0);
  if (!(hi0 > lo0)) return null;
  const f = (x: number) => {
    let s = -Math.log(K);
    species.forEach((sp, i) => (s += sp.nu * Math.log(Math.max(1e-300, c0[i] + sp.nu * x))));
    return s;
  };
  let lo = lo0;
  let hi = hi0;
  for (let k = 0; k < 300; k++) {
    const mid = (lo + hi) / 2;
    if (mid === lo || mid === hi) break;
    if (f(mid) < 0) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
}

export const applyExtent = (species: Species[], c0: number[], x: number) => species.map((s, i) => Math.max(0, c0[i] + s.nu * x));

export type IceResult = {
  Q0: number;
  shift: Shift;
  x: number;
  eq: number[];
  /** K recomputed from the equilibrium row, as a check. */
  Kcheck: number;
  /** The "x is small" shortcut: reactants held at their starting values. Only when no product is present at the start. */
  approx: { x: number; percent: number; ok: boolean } | null;
};

export function solveIce(r: EqReaction, c0: number[], K = r.K): IceResult | null {
  const x = solveExtent(r.species, c0, K);
  if (x === null) return null;
  const eq = applyExtent(r.species, c0, x);
  const Q0 = quotient(r.species, c0);
  const noProducts = r.species.every((s, i) => s.nu < 0 || c0[i] === 0);
  const allReactants = r.species.every((s, i) => s.nu > 0 || c0[i] > 0);
  let approx: IceResult['approx'] = null;
  if (noProducts && allReactants) {
    // K ≈ Π(νx)^ν / Π c0^|ν|  →  x^Σν(products) = K Π c0^|ν| / Π ν^ν
    let rhs = K;
    let pow = 0;
    r.species.forEach((s, i) => {
      if (s.nu < 0) rhs *= Math.pow(c0[i], -s.nu);
      else (rhs /= Math.pow(s.nu, s.nu)), (pow += s.nu);
    });
    const xa = Math.pow(rhs, 1 / pow);
    const percent = Math.max(...r.species.map((s, i) => (s.nu < 0 ? (100 * -s.nu * xa) / c0[i] : 0)));
    approx = { x: xa, percent, ok: percent <= 5 };
  }
  return { Q0, shift: direction(Q0, K), x, eq, Kcheck: quotient(r.species, eq), approx };
}

/** A stress on a mixture at equilibrium. */
export type Stress =
  | { kind: 'add'; i: number; amount: number }
  | { kind: 'volume'; factor: number }
  | { kind: 'temperature'; dT: number }
  | { kind: 'inert' }
  | { kind: 'catalyst' };

/** Concentrations straight after a stress (before the system responds). Temperature only changes K. */
export function applyStress(c: number[], s: Stress): number[] {
  if (s.kind === 'add') return c.map((v, i) => (i === s.i ? Math.max(0, v + s.amount) : v));
  if (s.kind === 'volume') return c.map((v) => v / s.factor);
  return c.slice();
}

/** Text for the C row of an ICE table: −x, +2x, … */
export const changeLabel = (nu: number) => `${nu < 0 ? '−' : '+'}${Math.abs(nu) === 1 ? '' : Math.abs(nu)}x`;
