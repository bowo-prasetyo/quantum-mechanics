import { describe, expect, it } from 'vitest'
import { ONE, ZERO, complex, phase, scale } from './complex'
import { normalize, type Ket } from './linear-algebra'
import { bornProbabilities, measure } from './measurement'
import { createRandom } from './random'
import { CLOSED_FORM_TOLERANCE } from './tolerances'

const c = complex
const UP: Ket = [ONE, ZERO]
const DOWN: Ket = [ZERO, ONE]
const PLUS_X: Ket = [c(Math.SQRT1_2), c(Math.SQRT1_2)]
const MINUS_X: Ket = [c(Math.SQRT1_2), c(-Math.SQRT1_2)]

describe('Born probabilities', () => {
  it('sum to one (safeguard 1)', () => {
    const state = normalize([c(0.3, -1), c(2, 0.5)])
    const p = bornProbabilities(state, [UP, DOWN])
    expect(Math.abs(p[0]! + p[1]! - 1)).toBeLessThanOrEqual(CLOSED_FORM_TOLERANCE)
  })

  it('give cos²(θ/2) for a spin prepared at angle θ and measured along z', () => {
    for (const theta of [0, 0.5, Math.PI / 2, 2, Math.PI]) {
      const state: Ket = [c(Math.cos(theta / 2)), c(Math.sin(theta / 2))]
      expect(bornProbabilities(state, [UP, DOWN])[0]).toBeCloseTo(Math.cos(theta / 2) ** 2, 14)
    }
  })

  it('ignore a global phase but depend on a relative phase', () => {
    const base = normalize([ONE, ONE])
    const global = base.map((a) => {
      const p = phase(1.3)
      return { re: a.re * p.re - a.im * p.im, im: a.re * p.im + a.im * p.re }
    })
    expect(bornProbabilities(global, [PLUS_X, MINUS_X])[0]).toBeCloseTo(1, 14)
    // A relative phase of π turns |+x⟩ into |−x⟩.
    const relative: Ket = [scale(ONE, Math.SQRT1_2), scale(phase(Math.PI), Math.SQRT1_2)]
    expect(bornProbabilities(relative, [PLUS_X, MINUS_X])[0]).toBeCloseTo(0, 14)
  })

  it('refuse an unnormalised state, an incomplete basis or a non-orthonormal one', () => {
    expect(() => bornProbabilities([ONE, ONE], [UP, DOWN])).toThrow(RangeError)
    expect(() => bornProbabilities(UP, [UP])).toThrow(RangeError)
    expect(() => bornProbabilities(UP, [UP, PLUS_X])).toThrow(RangeError)
  })
})

describe('measurement and the state afterwards', () => {
  it('leaves the system in the observed basis state, so repeating the measurement gives the same outcome', () => {
    const random = createRandom(21)
    for (let i = 0; i < 200; i++) {
      const first = measure(PLUS_X, [UP, DOWN], random)
      const second = measure(first.after, [UP, DOWN], random)
      expect(second.outcome).toBe(first.outcome)
    }
  })

  it('gives 50:50 outcomes along x after a z measurement, whatever the z outcome', () => {
    const random = createRandom(4)
    let plus = 0
    const n = 20000
    for (let i = 0; i < n; i++) {
      const z = measure(UP, [UP, DOWN], random)
      if (measure(z.after, [PLUS_X, MINUS_X], random).outcome === 0) plus++
    }
    // Standard error √(0.25/n) ≈ 0.0035; 4σ ≈ 0.014.
    expect(Math.abs(plus / n - 0.5)).toBeLessThan(0.014)
  })
})
