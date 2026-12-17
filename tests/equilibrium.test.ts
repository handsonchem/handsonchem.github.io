import { describe, expect, it } from 'vitest';
import { applyStress, deltaN, direction, eqReaction, EQ_REACTIONS, kAtT, kpFromKc, quotient, solveExtent, solveIce } from '../src/engine/equilibrium';

describe('Unit 7: equilibrium', () => {
  it('N₂O₄ ⇌ 2NO₂ from 0.100 M N₂O₄: x solves 4x²/(0.1 − x) = 0.36', () => {
    const r = eqReaction('n2o4');
    const ice = solveIce(r, [0.1, 0])!;
    // 4x² + 0.36x − 0.036 = 0
    const x = (-0.36 + Math.sqrt(0.36 ** 2 + 4 * 4 * 0.036)) / 8;
    expect(ice.shift).toBe('right');
    expect(ice.x).toBeCloseTo(x, 10);
    expect(ice.eq[1]).toBeCloseTo(2 * x, 10);
    expect(ice.Kcheck).toBeCloseTo(0.36, 8);
  });

  it('H₂ + I₂ ⇌ 2HI with K = 50.5: [HI] = 2x where 2x/(0.1 − x) = √50.5', () => {
    const ice = solveIce(eqReaction('hi'), [0.1, 0.1, 0])!;
    const s = Math.sqrt(50.5);
    expect(ice.x).toBeCloseTo((0.1 * s) / (2 + s), 10);
  });

  it('starting from products only, the reaction runs left', () => {
    const r = eqReaction('n2o4');
    const ice = solveIce(r, [0, 0.2])!;
    expect(ice.Q0).toBe(Infinity);
    expect(ice.shift).toBe('left');
    expect(ice.x).toBeLessThan(0);
    expect(ice.Kcheck).toBeCloseTo(0.36, 8);
  });

  it('every preset reaches K from its starting mixture, and nothing goes negative', () => {
    for (const r of EQ_REACTIONS) {
      const ice = solveIce(r, r.start)!;
      expect(ice.Kcheck / r.K).toBeCloseTo(1, 6);
      ice.eq.forEach((c) => expect(c).toBeGreaterThanOrEqual(0));
    }
  });

  it('the small-x shortcut works for N₂ + O₂ ⇌ 2NO (K = 4.1 × 10⁻⁴)', () => {
    const ice = solveIce(eqReaction('no'), [0.8, 0.2, 0])!;
    expect(ice.approx).not.toBeNull();
    expect(ice.approx!.ok).toBe(true);
    expect(ice.approx!.x).toBeCloseTo(Math.sqrt((4.1e-4 * 0.16) / 4), 10);
    expect(Math.abs(ice.approx!.x - ice.x) / ice.x).toBeLessThan(0.05);
  });

  it('Q against K picks the direction', () => {
    expect(direction(0.1, 0.36)).toBe('right');
    expect(direction(2, 0.36)).toBe('left');
    expect(direction(0.36, 0.36)).toBe('none');
  });

  it('nothing to react gives no solution', () => {
    expect(solveExtent(eqReaction('n2o4').species, [0, 0], 0.36)).toBeNull();
    expect(Number.isNaN(quotient(eqReaction('n2o4').species, [0, 0]))).toBe(true);
  });

  it('Le Chatelier: halving the volume of N₂O₄/NO₂ makes Q > K (shift to fewer moles)', () => {
    const r = eqReaction('n2o4');
    const eq = solveIce(r, [0.1, 0])!.eq;
    const squeezed = applyStress(eq, { kind: 'volume', factor: 0.5 });
    expect(direction(quotient(r.species, squeezed), r.K)).toBe('left');
    const hi = eqReaction('hi');
    const hiEq = solveIce(hi, [0.1, 0.1, 0])!.eq;
    expect(direction(quotient(hi.species, applyStress(hiEq, { kind: 'volume', factor: 0.5 })), hi.K)).toBe('none');
  });

  it('van ’t Hoff: K of an endothermic reaction rises with T, of an exothermic one falls', () => {
    expect(kAtT(eqReaction('n2o4'), 423)).toBeGreaterThan(0.36);
    expect(kAtT(eqReaction('nh3'), 795)).toBeLessThan(0.105);
    expect(kAtT(eqReaction('nh3'), 745)).toBeCloseTo(0.105, 10);
  });

  it('Kp = Kc(RT)^Δn', () => {
    const p = eqReaction('pcl5');
    expect(deltaN(p)).toBe(1);
    expect(kpFromKc(p)).toBeCloseTo(1.05, 2);
    expect(kpFromKc(eqReaction('hi'))).toBeCloseTo(50.5, 10);
  });
});
