import { describe, expect, it } from 'vitest'
import { SPEED_OF_LIGHT, TSIRELSON_BOUND } from '@/physics'
import {
  AGREEING_TRIALS, EXPECTED_S, MEASURED_S, MEASURED_S_SD, P_VALUE_COMPLETE, P_VALUE_CONVENTIONAL, SEPARATION_M, SIGMAS_ABOVE_LOCAL, SPACELIKE_WINDOW_US, TRIALS, iValue,
} from './published'

describe('Hensen et al. 2015, as transcribed', () => {
  it('reproduces the authors’ I = 8(k/n − ½) = 2.4 from k = 196 of n = 245, close to the printed S = 2.42', () => {
    expect(AGREEING_TRIALS / TRIALS).toBe(0.8)
    expect(iValue(AGREEING_TRIALS, TRIALS)).toBeCloseTo(2.4, 12)
    expect(Math.abs(iValue(AGREEING_TRIALS, TRIALS) - MEASURED_S)).toBeLessThan(MEASURED_S_SD)
  })

  it('reproduces the 4.27 µs window as the light travel time across 1280 m', () => {
    expect((SEPARATION_M / SPEED_OF_LIGHT) * 1e6).toBeCloseTo(SPACELIKE_WINDOW_US, 2)
  })

  it('has a standard deviation consistent with √(Σ(1 − E²)/n) for 245 trials near S = 2.42', () => {
    // With four equal correlations of size S/4 and n/4 trials each: σ = √(4 (1 − (S/4)²) / (n/4)).
    const e = MEASURED_S / 4
    expect(Math.sqrt((4 * (1 - e * e)) / (TRIALS / 4))).toBeCloseTo(MEASURED_S_SD, 1)
  })

  it('puts the measured S 2.1 standard deviations above 2, below Tsirelson’s bound, and near the S expected from the state', () => {
    expect(SIGMAS_ABOVE_LOCAL).toBeCloseTo(2.1, 10)
    expect(MEASURED_S).toBeLessThan(TSIRELSON_BOUND)
    expect(Math.abs(MEASURED_S - EXPECTED_S.value)).toBeLessThan(MEASURED_S_SD)
  })

  it('keeps the p-values as printed, the conventional one about half the complete one', () => {
    expect(P_VALUE_COMPLETE).toBe(0.039)
    expect(P_VALUE_CONVENTIONAL).toBe(0.019)
    // One-sided Gaussian tail beyond 2.1 σ is 0.018, which rounds to the conventional analysis’s 0.019 given the printed digits.
    const tail = 0.5 * erfc(SIGMAS_ABOVE_LOCAL / Math.SQRT2)
    expect(Math.abs(tail - P_VALUE_CONVENTIONAL)).toBeLessThan(0.002)
  })
})

/** Complementary error function (Abramowitz and Stegun 7.1.26), accurate to 1.5 × 10⁻⁷. */
function erfc(x: number): number {
  const t = 1 / (1 + 0.3275911 * x)
  const poly = t * (0.254829592 + t * (-0.284496736 + t * (1.421413741 + t * (-1.453152027 + t * 1.061405429))))
  return poly * Math.exp(-x * x)
}
