import { describe, expect, it } from 'vitest'
import { createRandom } from './random'
import {
  DECISION_TARGET, Z_95, bhattacharyyaCoefficient, binomialProbability, binomialStandardError, chiSquare, chiSquareCritical, decisionAccuracy, eventsToDecide,
  eventsToDecideDistributions, eventsToDistinguish, eventsToTellApart, eventsToTellDistributionsApart, logLikelihoodRatio,
} from './statistics'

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

describe('binomial probabilities', () => {
  it('match the binomial formula and sum to one', () => {
    expect(binomialProbability(4, 2, 0.5)).toBeCloseTo(6 / 16, 14)
    expect(binomialProbability(10, 3, 0.2)).toBeCloseTo(120 * 0.2 ** 3 * 0.8 ** 7, 14)
    for (const [n, p] of [[1, 0.3], [54, 0.75], [500, 0.02]] as const) {
      let total = 0
      for (let k = 0; k <= n; k++) total += binomialProbability(n, k, p)
      expect(total, `n = ${n}, p = ${p}`).toBeCloseTo(1, 12)
    }
  })

  it('put every event on one outcome when the probability is 0 or 1', () => {
    expect(binomialProbability(5, 5, 1)).toBe(1)
    expect(binomialProbability(5, 4, 1)).toBe(0)
    expect(binomialProbability(5, 0, 0)).toBe(1)
  })

  it('rejects impossible counts', () => {
    expect(() => binomialProbability(5, 6, 0.5)).toThrow(RangeError)
    expect(() => binomialProbability(5, 2.5, 0.5)).toThrow(RangeError)
  })
})

describe('deciding a prediction from a sample', () => {
  it('gives the exact chance of a correct decision, counting a frequency half way as undecided', () => {
    // Half up against "all up" after 4 events: correct when 0, 1 or 2 are up (11 of 16 sequences); 3 of 4 is half way.
    expect(decisionAccuracy(0.5, [1], 4)).toBeCloseTo(11 / 16, 14)
    // A certainty is always decided correctly.
    expect(decisionAccuracy(1, [0.5, 0.75], 3)).toBe(1)
    expect(decisionAccuracy(0, [0.5], 1)).toBe(1)
  })

  it('agrees with seeded samples', () => {
    const random = createRandom(11)
    for (const [p, wrong, n] of [[0.5, [1, 0.75], 49], [0.75, [0.5], 41], [0.3, [0.1], 60]] as const) {
      const exact = decisionAccuracy(p, wrong, n)
      let correct = 0
      const samples = 4000
      for (let s = 0; s < samples; s++) {
        let up = 0
        for (let i = 0; i < n; i++) if (random.next() < p) up++
        const f = up / n
        if (wrong.every((q) => Math.abs(f - p) < Math.abs(f - q))) correct++
      }
      expect(Math.abs(correct / samples - exact), `${p} against ${wrong.join(', ')} at ${n}`).toBeLessThan(4 * Math.sqrt((exact * (1 - exact)) / samples))
    }
  })

  it('needs enough events that every sample of that size or larger decides correctly at least 95 % of the time', () => {
    for (const [p, wrong] of [[0.5, [1]], [0.5, [1, 0.75]], [0.75, [0.5]], [0.3, [0.1]], [0.1, [0.02]], [0.5, [0.6]], [0.5, [0.854, 0.146]]] as const) {
      const n = eventsToDecide(p, wrong)
      for (let m = n; m <= 3 * n + 50; m++) expect(decisionAccuracy(p, wrong, m), `${p} against ${wrong.join(', ')} at ${m}`).toBeGreaterThanOrEqual(DECISION_TARGET)
      if (n > 1) expect(decisionAccuracy(p, wrong, n - 1), `${p} against ${wrong.join(', ')} at ${n - 1}`).toBeLessThan(DECISION_TARGET)
    }
  })

  it('needs more than the normal approximation where a probability is near 0 or 1', () => {
    // The approximation's count n ≥ (1.96 (σ₁ + σ₂)/|p₁ − p₂|)² decides only 69 % of samples correctly for ½ against 1.
    const approximate = (p1: number, p2: number) => Math.ceil(((Z_95 * (Math.sqrt(p1 * (1 - p1)) + Math.sqrt(p2 * (1 - p2)))) / Math.abs(p1 - p2)) ** 2)
    expect(approximate(0.5, 1)).toBe(4)
    expect(decisionAccuracy(0.5, [1], 4)).toBeLessThan(0.7)
    expect(eventsToDecide(0.5, [1])).toBe(13)
    expect(eventsToDecide(1, [0.5])).toBe(1)
  })

  it('tells two probabilities apart whichever is true', () => {
    expect(eventsToDistinguish(0.5, 1)).toBe(13)
    expect(eventsToDistinguish(0.5, 0.75)).toBe(Math.max(eventsToDecide(0.5, [0.75]), eventsToDecide(0.75, [0.5])))
  })

  it('asks for the same number whichever option is true, where the count for one truth can be a single event', () => {
    // If the correct option is a certainty, eventsToDecide asks for one event, which a coin toss imitates half the time.
    expect(eventsToDecide(1, [0.5, 0.75])).toBe(1)
    const options = [1, 0.5, 0.75]
    const n = eventsToTellApart(options)
    expect(n).toBe(49)
    expect(eventsToTellApart([0.75, 1, 0.5])).toBe(n)
    for (const p of options) for (let m = n; m <= 3 * n; m++) expect(decisionAccuracy(p, options.filter((q) => q !== p), m), `${p} at ${m}`).toBeGreaterThanOrEqual(DECISION_TARGET)
    expect(Math.min(...options.map((p) => decisionAccuracy(p, options.filter((q) => q !== p), n - 1)))).toBeLessThan(DECISION_TARGET)
    expect(() => eventsToTellApart([0.5])).toThrow(RangeError)
    const distributions = [[0.6, 0.3, 0.1], [0.2, 0.3, 0.5], [0.4, 0.4, 0.2]]
    const each = distributions.map((p, i) => eventsToDecideDistributions(p, distributions.filter((_, j) => j !== i)))
    expect(eventsToTellDistributionsApart(distributions)).toBe(Math.max(...each))
    expect(() => eventsToTellDistributionsApart([[0.5, 0.5]])).toThrow(RangeError)
  })

  it('needs about four times as many events to halve the gap', () => {
    const wide = eventsToDistinguish(0.5, 0.7)
    const narrow = eventsToDistinguish(0.5, 0.6)
    expect(narrow / wide).toBeGreaterThan(3.3)
    expect(narrow / wide).toBeLessThan(4.6)
  })

  it('refuses identical probabilities, which no sample can separate, and decisions without a wrong option', () => {
    expect(() => eventsToDistinguish(0.3, 0.3)).toThrow(RangeError)
    expect(() => eventsToDecide(0.3, [])).toThrow(RangeError)
    expect(() => decisionAccuracy(0.3, [0.5], 0)).toThrow(RangeError)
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

describe('deciding between distributions from a sample', () => {
  const p = [0.5, 0.3, 0.2]
  const wrong = [[0.2, 0.4, 0.4], [0.8, 0.1, 0.1]]

  /** The exact chance that n events from p are more likely under p than under every wrong option, by summing the multinomial distribution. */
  function exactAccuracy(n: number): number {
    let sum = 0
    for (let a = 0; a <= n; a++) for (let b = 0; a + b <= n; b++) {
      const counts = [a, b, n - a - b]
      if (wrong.every((q) => logLikelihoodRatio(counts, p, q) > 0)) sum += binomialProbability(n, a, p[0]!) * binomialProbability(n - a, b, p[1]! / (1 - p[0]!))
    }
    return sum
  }

  it('gives the Bhattacharyya coefficient: 1 for identical distributions, 0 for ones that share no outcome', () => {
    expect(bhattacharyyaCoefficient(p, p)).toBeCloseTo(1, 12)
    expect(bhattacharyyaCoefficient([1, 0], [0, 1])).toBe(0)
    expect(bhattacharyyaCoefficient([0.5, 0.5], [1, 0])).toBeCloseTo(Math.SQRT1_2, 12)
  })

  it('compares likelihoods, with an outcome one distribution forbids deciding against it', () => {
    expect(logLikelihoodRatio([3, 1], [0.75, 0.25], [0.5, 0.5])).toBeCloseTo(3 * Math.log(1.5) + Math.log(0.5), 12)
    expect(logLikelihoodRatio([2, 1], [0.5, 0.5], [1, 0])).toBe(Infinity)
    expect(logLikelihoodRatio([2, 1], [1, 0], [0.5, 0.5])).toBe(-Infinity)
    expect(logLikelihoodRatio([0, 0], [0.5, 0.5], [0.9, 0.1])).toBe(0)
  })

  it('names a number from which the exact multinomial chance of a correct decision is at least the target, at that number and above', () => {
    const n = eventsToDecideDistributions(p, wrong)
    for (let m = n; m <= n + 40; m++) expect(exactAccuracy(m), `${m} events`).toBeGreaterThanOrEqual(DECISION_TARGET)
    // The bound is conservative: at the number it names, the exact chance is well above the target.
    expect(exactAccuracy(n)).toBeGreaterThan(0.99)
  })

  it('bounds the chance of a wrong decision by Σ BC(p, q)ⁿ at every number of events', () => {
    for (const n of [1, 5, 20, 60]) {
      const bound = wrong.reduce((s, q) => s + bhattacharyyaCoefficient(p, q) ** n, 0)
      expect(1 - exactAccuracy(n), `${n} events`).toBeLessThanOrEqual(bound + 1e-12)
    }
  })

  it('takes the smallest such number, and more events the closer the distributions are', () => {
    const n = eventsToDecideDistributions(p, wrong)
    const bound = (m: number) => wrong.reduce((s, q) => s + bhattacharyyaCoefficient(p, q) ** m, 0)
    expect(bound(n)).toBeLessThanOrEqual(1 - DECISION_TARGET)
    expect(bound(n - 1)).toBeGreaterThan(1 - DECISION_TARGET)
    expect(eventsToDecideDistributions([0.6, 0.4], [[0.5, 0.5]])).toBeGreaterThan(eventsToDecideDistributions([0.8, 0.2], [[0.5, 0.5]]))
    expect(eventsToDecideDistributions([1, 0], [[0, 1]])).toBe(1)
  })

  it('agrees with seeded samples drawn one event at a time', () => {
    const n = 25
    const random = createRandom(23)
    let correct = 0
    const samples = 4000
    for (let s = 0; s < samples; s++) {
      const counts = [0, 0, 0]
      for (let e = 0; e < n; e++) {
        const u = random.next()
        counts[u < p[0]! ? 0 : u < p[0]! + p[1]! ? 1 : 2]! += 1
      }
      if (wrong.every((q) => logLikelihoodRatio(counts, p, q) > 0)) correct++
    }
    const exact = exactAccuracy(n)
    expect(Math.abs(correct / samples - exact)).toBeLessThan(4 * Math.sqrt((exact * (1 - exact)) / samples))
  })

  it('rejects identical distributions, mismatched outcomes and ones that are not distributions', () => {
    expect(() => eventsToDecideDistributions([0.5, 0.5], [[0.5, 0.5]])).toThrow(RangeError)
    expect(() => eventsToDecideDistributions([0.5, 0.5], [])).toThrow(RangeError)
    expect(() => eventsToDecideDistributions([0.5, 0.5], [[0.2, 0.3, 0.5]])).toThrow(RangeError)
    expect(() => eventsToDecideDistributions([0.5, 0.6], [[0.2, 0.8]])).toThrow(RangeError)
    expect(() => eventsToDecideDistributions([0.5, 0.5], [[1.2, -0.2]])).toThrow(RangeError)
    expect(() => logLikelihoodRatio([1, 2, 3], [0.5, 0.5], [0.5, 0.5])).toThrow(RangeError)
  })
})
