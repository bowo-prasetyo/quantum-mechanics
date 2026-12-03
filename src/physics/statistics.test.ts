import { describe, expect, it } from 'vitest'
import { Z_95, binomialStandardError, chiSquare, chiSquareCritical, eventsToDistinguish } from './statistics'

describe('binomial standard error', () => {
  it('is √(p(1 − p)/n)', () => {
    expect(binomialStandardError(0.5, 100)).toBeCloseTo(0.05, 15)
    expect(binomialStandardError(0.1, 900)).toBeCloseTo(0.01, 15)
  })

  it('is zero for a certain outcome', () => {
    expect(binomialStandardError(1, 10)).toBe(0)
    expect(binomialStandardError(0, 10)).toBe(0)
  })

  it('rejects impossible inputs', () => {
    expect(() => binomialStandardError(1.2, 10)).toThrow(RangeError)
    expect(() => binomialStandardError(0.5, 0)).toThrow(RangeError)
    expect(() => binomialStandardError(0.5, 2.5)).toThrow(RangeError)
  })
})

describe('events needed to tell two probabilities apart', () => {
  it('separates the z-sigma intervals of the two frequencies at the returned count', () => {
    for (const [p1, p2] of [[0.5, 0.6], [0.5, 1], [0.25, 0.75], [0.02, 0.05]] as const) {
      const n = eventsToDistinguish(p1, p2)
      const separated = (m: number) => Math.abs(p1 - p2) >= Z_95 * (binomialStandardError(p1, m) + binomialStandardError(p2, m))
      expect(separated(n), `${p1} vs ${p2} at ${n}`).toBe(true)
      if (n > 1) expect(separated(n - 1), `${p1} vs ${p2} at ${n - 1}`).toBe(false)
    }
  })

  it('needs four times as many events to halve the gap', () => {
    const wide = eventsToDistinguish(0.5, 0.7)
    const narrow = eventsToDistinguish(0.5, 0.6)
    expect(narrow / wide).toBeGreaterThan(3.5)
    expect(narrow / wide).toBeLessThan(4.6)
  })

  it('refuses identical probabilities, which no sample can separate', () => {
    expect(() => eventsToDistinguish(0.3, 0.3)).toThrow(RangeError)
  })
})

describe('χ² test', () => {
  it('is zero when the counts match the expectation exactly', () => {
    expect(chiSquare([25, 75], [0.25, 0.75])).toBe(0)
  })

  it('computes Pearson’s statistic', () => {
    // (60 − 50)²/50 + (40 − 50)²/50 = 4
    expect(chiSquare([60, 40], [0.5, 0.5])).toBeCloseTo(4, 12)
  })

  it('approximates tabulated critical values (Wilson–Hilferty): within 3.5% at k = 1, within 1% from k = 10', () => {
    // Upper 0.1% points of χ²: 10.828 (k = 1), 13.816 (k = 2), 29.588 (k = 10), 43.820 (k = 19). z = 3.0902.
    for (const [k, table] of [[1, 10.828], [2, 13.816], [10, 29.588], [19, 43.820]] as const) {
      expect(Math.abs(chiSquareCritical(k, 3.0902) / table - 1), `k = ${k}`).toBeLessThan(k >= 10 ? 0.01 : 0.035)
    }
  })

  it('rejects malformed input', () => {
    expect(() => chiSquare([1], [1])).toThrow(RangeError)
    expect(() => chiSquare([1, 2], [1, 0])).toThrow(RangeError)
    expect(() => chiSquareCritical(0, 3)).toThrow(RangeError)
  })
})
