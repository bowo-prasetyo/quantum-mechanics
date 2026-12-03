import { describe, expect, it } from 'vitest'
import { complex } from './complex'
import { normalize, type Ket } from './linear-algebra'
import { bornProbabilities } from './measurement'
import { createRandom } from './random'
import { assertProbabilities, sampleCounts, sampleFromTable, sampleOutcome, sampleSequence, tabulateDensity } from './sampling'
import { binomialStandardError, chiSquare, chiSquareCritical } from './statistics'

/** Upper 4σ point of the standard normal: a fixed-seed test that fails only on a real error. */
const Z_4 = 3.719

describe('probability checks (safeguard 1)', () => {
  it('accepts a normalised distribution and rejects others', () => {
    expect(() => assertProbabilities([0.25, 0.75])).not.toThrow()
    expect(() => assertProbabilities([0.5, 0.6])).toThrow(RangeError)
    expect(() => assertProbabilities([1.2, -0.2])).toThrow(RangeError)
    expect(() => assertProbabilities([])).toThrow(RangeError)
    expect(() => assertProbabilities([Number.NaN, 1])).toThrow(RangeError)
  })
})

describe('Born-rule consistency (safeguard 4)', () => {
  it('draws outcomes whose frequencies converge to the Born probabilities', () => {
    // A three-level state with unequal, complex amplitudes.
    const state: Ket = normalize([complex(1, 1), complex(0, 2), complex(-0.5, 0)])
    const basis: Ket[] = [[complex(1), complex(0), complex(0)], [complex(0), complex(1), complex(0)], [complex(0), complex(0), complex(1)]]
    const probabilities = bornProbabilities(state, basis)
    for (const seed of [1, 2, 3]) {
      const counts = sampleCounts(probabilities, 50000, createRandom(seed))
      expect(chiSquare(counts, probabilities), `seed ${seed}`).toBeLessThan(chiSquareCritical(2, Z_4))
    }
  })

  it('brings the frequency within its expected spread as the sample grows', () => {
    const p = 0.3
    const random = createRandom(7)
    for (const n of [100, 1000, 10000, 100000]) {
      const hits = sampleCounts([p, 1 - p], n, random)[0]!
      expect(Math.abs(hits / n - p), `n = ${n}`).toBeLessThan(Z_4 * binomialStandardError(p, n))
    }
  })

  it('never draws an outcome of probability zero, and always draws a certain one', () => {
    const random = createRandom(11)
    for (let i = 0; i < 5000; i++) expect(sampleOutcome([0, 1, 0], random)).toBe(1)
  })

  it('draws a sequence that agrees with the counts drawn from the same seed', () => {
    const sequence = sampleSequence([0.2, 0.3, 0.5], 1000, createRandom(9))
    const counts = sampleCounts([0.2, 0.3, 0.5], 1000, createRandom(9))
    expect([0, 1, 2].map((k) => sequence.filter((x) => x === k).length)).toEqual(counts)
    expect(() => sampleSequence([0.5, 0.5], -1, createRandom(1))).toThrow(RangeError)
  })

  it('replays the same outcomes from the same seed', () => {
    const a = sampleCounts([0.2, 0.3, 0.5], 1000, createRandom(5))
    const b = sampleCounts([0.2, 0.3, 0.5], 1000, createRandom(5))
    expect(a).toEqual(b)
  })
})

describe('sampling a tabulated density', () => {
  it('builds a cumulative distribution from 0 to 1 for an unnormalised density', () => {
    const table = tabulateDensity([0, 1, 2], [2, 2, 2])
    expect(table.cumulative).toEqual([0, 0.5, 1])
  })

  it('reproduces a uniform density’s mean and variance', () => {
    const table = tabulateDensity([0, 4], [1, 1])
    const random = createRandom(3)
    const n = 100000
    const xs = Array.from({ length: n }, () => sampleFromTable(table, random))
    const mean = xs.reduce((s, x) => s + x, 0) / n
    const variance = xs.reduce((s, x) => s + (x - mean) ** 2, 0) / n
    // Uniform on [0, 4]: mean 2, variance 16/12; standard error of the mean √(16/12/n).
    expect(Math.abs(mean - 2)).toBeLessThan(Z_4 * Math.sqrt(16 / 12 / n))
    expect(variance).toBeCloseTo(16 / 12, 1)
  })

  it('samples a Gaussian density into the expected fractions within ±1σ and ±2σ', () => {
    const x = Array.from({ length: 2001 }, (_, k) => -8 + (16 * k) / 2000)
    const table = tabulateDensity(x, x.map((v) => Math.exp(-0.5 * v * v)))
    const random = createRandom(17)
    const n = 100000
    let within1 = 0
    let within2 = 0
    for (let i = 0; i < n; i++) {
      const v = Math.abs(sampleFromTable(table, random))
      if (v < 1) within1++
      if (v < 2) within2++
    }
    // Exact normal fractions: 0.682689, 0.954500.
    expect(Math.abs(within1 / n - 0.682689)).toBeLessThan(Z_4 * binomialStandardError(0.682689, n) + 1e-4)
    expect(Math.abs(within2 / n - 0.9545)).toBeLessThan(Z_4 * binomialStandardError(0.9545, n) + 1e-4)
  })

  it('rejects malformed tables', () => {
    expect(() => tabulateDensity([0], [1])).toThrow(RangeError)
    expect(() => tabulateDensity([0, 0], [1, 1])).toThrow(RangeError)
    expect(() => tabulateDensity([0, 1], [-1, 1])).toThrow(RangeError)
    expect(() => tabulateDensity([0, 1], [0, 0])).toThrow(RangeError)
  })
})
