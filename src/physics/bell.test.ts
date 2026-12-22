import { describe, expect, it } from 'vitest'
import { complex, mul } from './complex'
import { expectation, isNormalized, type Operator } from './linear-algebra'
import { createRandom } from './random'
import { spinComponent } from './spin'
import { CLOSED_FORM_TOLERANCE } from './tolerances'
import { DECISION_TARGET } from './statistics'
import {
  ALL_CARDS, LOCAL_BOUND, SINGLET, TSIRELSON_BOUND, angleBetween, cardCorrelations, chsh, correlationsAt, hiddenDirectionCorrelation, hiddenDirectionOutcome,
  pairsToTellScoresApart, sampleHiddenDirection, sampleSinglet, scoreDecisionAccuracy, scoreProbability, singletCorrelation, singletJointProbabilities, tensor,
} from './bell'

const DEG = Math.PI / 180
const grid = Array.from({ length: 25 }, (_, i) => i * 15 * DEG)
/** A ⊗ B for two 2×2 operators. */
const kron = (A: Operator, B: Operator): Operator =>
  Array.from({ length: 4 }, (_, r) => Array.from({ length: 4 }, (_, c) => mul(A[r >> 1]![c >> 1]!, B[r & 1]![c & 1]!)))
const OPTIMAL = { alice: [0, 90 * DEG] as const, bob: [45 * DEG, 135 * DEG] as const }

describe('the singlet measured along two axes', () => {
  it('is a normalised state, and the tensor product of kets has the right order', () => {
    expect(isNormalized(SINGLET)).toBe(true)
    expect(tensor([complex(1), complex(0)], [complex(0), complex(1)])).toEqual([complex(0), complex(1), complex(0), complex(0)])
  })

  it('gives joint probabilities from the two-particle kets that match ½ sin²(θ/2) for each same pair and ½ cos²(θ/2) for each opposite pair', () => {
    for (const a of grid) for (const b of grid) {
      const [pp, pm, mp, mm] = singletJointProbabilities(a, b)
      const half = (a - b) / 2
      expect(pp + pm + mp + mm).toBeCloseTo(1, 12)
      for (const same of [pp, mm]) expect(same).toBeCloseTo(0.5 * Math.sin(half) ** 2, 12)
      for (const opposite of [pm, mp]) expect(opposite).toBeCloseTo(0.5 * Math.cos(half) ** 2, 12)
    }
  })

  it('has correlation −cos(a − b), which equals ⟨ψ⁻|σa ⊗ σb|ψ⁻⟩ from the operators', () => {
    for (const a of grid) for (const b of grid) {
      const [pp, pm, mp, mm] = singletJointProbabilities(a, b)
      expect(pp + mm - pm - mp).toBeCloseTo(singletCorrelation(a, b), 12)
      expect(expectation(kron(spinComponent(a), spinComponent(b)), SINGLET)).toBeCloseTo(-Math.cos(a - b), 12)
    }
  })

  it('cannot carry a signal: each side alone finds up with probability ½, whatever the other side’s angle', () => {
    for (const a of grid) for (const b of grid) {
      const [pp, pm, mp] = singletJointProbabilities(a, b)
      expect(pp + pm).toBeCloseTo(0.5, 12)
      expect(pp + mp).toBeCloseTo(0.5, 12)
    }
  })

  it('reaches Tsirelson’s bound 2√2 at 0°, 90°, 45° and 135°, and never exceeds it on a 15° grid', () => {
    expect(Math.abs(chsh(correlationsAt(singletCorrelation, OPTIMAL.alice, OPTIMAL.bob)))).toBeCloseTo(TSIRELSON_BOUND, 12)
    let largest = 0
    for (const a of grid) for (const a2 of grid) for (const b of grid.slice(0, 13)) for (const b2 of grid.slice(0, 13)) {
      largest = Math.max(largest, Math.abs(chsh(correlationsAt(singletCorrelation, [a, a2], [b, b2]))))
    }
    expect(largest).toBeLessThanOrEqual(TSIRELSON_BOUND + CLOSED_FORM_TOLERANCE)
    expect(largest).toBeCloseTo(TSIRELSON_BOUND, 12)
  })
})

describe('local models', () => {
  it('folds the angle between analysers into [0, π]', () => {
    expect(angleBetween(0, 270 * DEG)).toBeCloseTo(90 * DEG, 12)
    expect(angleBetween(10 * DEG, 350 * DEG)).toBeCloseTo(20 * DEG, 12)
    expect(angleBetween(0, 180 * DEG)).toBeCloseTo(Math.PI, 12)
  })

  it('gives the hidden-direction correlation −1 + 2θ/π, checked by integrating over λ', () => {
    const steps = 36000
    for (const a of grid.slice(0, 13)) for (const b of grid.slice(0, 13)) {
      let sum = 0
      for (let k = 0; k < steps; k++) {
        const lambda = ((k + 0.5) / steps) * 2 * Math.PI
        sum += hiddenDirectionOutcome(a, lambda) * -hiddenDirectionOutcome(b, lambda)
      }
      expect(sum / steps).toBeCloseTo(hiddenDirectionCorrelation(a, b), 3)
    }
    expect(hiddenDirectionCorrelation(0, 0)).toBe(-1)
    expect(hiddenDirectionCorrelation(0, Math.PI / 2)).toBeCloseTo(0, 12)
  })

  it('keeps the hidden-direction model within |S| ≤ 2 everywhere on a 15° grid, reaching 2 at the singlet’s best angles', () => {
    let largest = 0
    for (const a of grid) for (const a2 of grid) for (const b of grid.slice(0, 13)) for (const b2 of grid.slice(0, 13)) {
      largest = Math.max(largest, Math.abs(chsh(correlationsAt(hiddenDirectionCorrelation, [a, a2], [b, b2]))))
    }
    expect(largest).toBeLessThanOrEqual(LOCAL_BOUND + CLOSED_FORM_TOLERANCE)
    expect(Math.abs(chsh(correlationsAt(hiddenDirectionCorrelation, OPTIMAL.alice, OPTIMAL.bob)))).toBeCloseTo(2, 12)
  })

  it('gives |S| = 2 exactly for every one of the sixteen answer cards', () => {
    expect(ALL_CARDS).toHaveLength(16)
    expect(new Set(ALL_CARDS.map((c) => [...c.alice, ...c.bob].join(','))).size).toBe(16)
    for (const card of ALL_CARDS) expect(Math.abs(chsh(cardCorrelations(card)))).toBe(2)
  })
})

describe('sampling pairs', () => {
  it('draws singlet outcomes with the Born frequencies, from a seeded generator', () => {
    const random = createRandom(11)
    const n = 40000
    const a = 0
    const b = 60 * DEG
    let same = 0
    let aliceUp = 0
    for (let k = 0; k < n; k++) {
      const [x, y] = sampleSinglet(a, b, random)
      if (x === y) same++
      if (x === 1) aliceUp++
    }
    // P(same) = sin²(30°) = 0.25; four standard errors at n = 40000 is 0.009.
    expect(Math.abs(same / n - 0.25)).toBeLessThan(0.009)
    expect(Math.abs(aliceUp / n - 0.5)).toBeLessThan(0.01)
    const first = Array.from({ length: 20 }, () => sampleSinglet(a, b, createRandom(5)))
    expect(first.every((o) => o[0] === first[0]![0] && o[1] === first[0]![1])).toBe(true)
  })

  it('draws hidden-direction outcomes with the model’s correlation', () => {
    const random = createRandom(12)
    const n = 40000
    let product = 0
    for (let k = 0; k < n; k++) {
      const [x, y] = sampleHiddenDirection(0, 45 * DEG, random)
      product += x * y
    }
    expect(Math.abs(product / n - hiddenDirectionCorrelation(0, 45 * DEG))).toBeLessThan(0.02)
  })
})

describe('deciding between scores', () => {
  const Q = TSIRELSON_BOUND

  it('gives the exact distribution of |S|, against a direct sum over the four combinations', () => {
    // Four independent binomial counts of n = 3 pairs, each raising the score with probability (1 + s/4)/2.
    const n = 3
    const choose = [1, 3, 3, 1]
    for (const s of [0, 2, Q]) {
      const p = (1 + s / 4) / 2
      const pmf = choose.map((c, k) => c * p ** k * (1 - p) ** (n - k))
      let direct = 0
      for (let a = 0; a <= n; a++) for (let b = 0; b <= n; b++) for (let c = 0; c <= n; c++) for (let d = 0; d <= n; d++) {
        const size = Math.abs([a, b, c, d].reduce((sum, k) => sum + (2 * k - n) / n, 0))
        if (size > 2 + 1e-9) direct += pmf[a]! * pmf[b]! * pmf[c]! * pmf[d]!
      }
      expect(scoreProbability(s, n, (size) => size > 2 + 1e-9), `s = ${s}`).toBeCloseTo(direct, 10)
      expect(scoreProbability(s, n, () => true)).toBeCloseTo(1, 10)
    }
  })

  it('finds the fewest pairs that decide in at least 95 % of samples, whichever score is true, there and beyond', () => {
    for (const options of [[Q, 2, 4], [2, Q, 0]]) {
      const n = pairsToTellScoresApart(options)
      const worst = (m: number) => Math.min(...options.map((s) => scoreDecisionAccuracy(s, options.filter((q) => q !== s), m)))
      for (let m = n; m <= 3 * n; m++) expect(worst(m), `${options.join(', ')} at ${m}`).toBeGreaterThanOrEqual(DECISION_TARGET)
      expect(worst(n - 1)).toBeLessThan(DECISION_TARGET)
    }
    expect(() => pairsToTellScoresApart([2])).toThrow(RangeError)
    expect(() => pairsToTellScoresApart([2, 2])).toThrow(RangeError)
  })

  it('lets a finite sample from a model at the local limit exceed 2 by chance, nearly half the time', () => {
    const above = scoreProbability(LOCAL_BOUND, 60, (size) => size > 2 + 1e-9)
    expect(above).toBeGreaterThan(0.45)
    expect(above).toBeLessThan(0.5)
  })
})
