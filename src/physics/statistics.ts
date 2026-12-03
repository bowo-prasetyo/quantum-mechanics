/**
 * Statistics for deciding what a sample of random outcomes can show
 * (vision principle 12: statistical evidence has its own rules).
 */

/** Two-sided standard-normal quantile for a 95% interval. */
export const Z_95 = 1.959963984540054

function assertProbability(p: number, name = 'p'): void {
  if (!(p >= 0 && p <= 1)) throw new RangeError(`${name} must be a probability from 0 to 1.`)
}

function assertCount(n: number): void {
  if (!Number.isInteger(n) || n < 1) throw new RangeError('A sample needs a positive whole number of events.')
}

/**
 * The expected spread of a measured frequency around its probability p after
 * n independent events: √(p(1 − p)/n), the binomial standard error.
 */
export function binomialStandardError(p: number, n: number): number {
  assertProbability(p)
  assertCount(n)
  return Math.sqrt((p * (1 - p)) / n)
}

/**
 * The fewest independent events after which a frequency can tell two
 * probabilities apart: the z-sigma intervals around p₁ and p₂ no longer
 * overlap, n ≥ (z(σ₁ + σ₂)/|p₁ − p₂|)² with σ = √(p(1 − p)).
 */
export function eventsToDistinguish(p1: number, p2: number, z = Z_95): number {
  assertProbability(p1, 'p1')
  assertProbability(p2, 'p2')
  if (!(z > 0) || !Number.isFinite(z)) throw new RangeError('z must be a positive number.')
  const gap = Math.abs(p1 - p2)
  if (gap === 0) throw new RangeError('Identical probabilities cannot be told apart by any sample.')
  const spread = Math.sqrt(p1 * (1 - p1)) + Math.sqrt(p2 * (1 - p2))
  return Math.max(1, Math.ceil(((z * spread) / gap) ** 2))
}

/** Pearson's χ² statistic of observed counts against expected probabilities. */
export function chiSquare(counts: readonly number[], probabilities: readonly number[]): number {
  if (counts.length !== probabilities.length || counts.length < 2) throw new RangeError('χ² needs matching counts and probabilities for at least two outcomes.')
  const total = counts.reduce((s, c) => s + c, 0)
  assertCount(total)
  let statistic = 0
  for (let k = 0; k < counts.length; k++) {
    const expected = total * probabilities[k]!
    if (!(expected > 0)) throw new RangeError('Every outcome in a χ² test needs a positive expected count.')
    statistic += (counts[k]! - expected) ** 2 / expected
  }
  return statistic
}

/**
 * Approximate upper critical value of χ² with k degrees of freedom at
 * standard-normal quantile z, by the Wilson–Hilferty cube-root
 * transformation: k(1 − 2/(9k) + z√(2/(9k)))³. At the 0.1% tail it is about
 * 3% high for k = 1 and within 1% from k = 10 (statistics.test.ts), which is
 * conservative enough for fixed-seed tests at 4σ.
 */
export function chiSquareCritical(degreesOfFreedom: number, z: number): number {
  if (!Number.isInteger(degreesOfFreedom) || degreesOfFreedom < 1) throw new RangeError('Degrees of freedom must be a positive integer.')
  const a = 2 / (9 * degreesOfFreedom)
  return degreesOfFreedom * (1 - a + z * Math.sqrt(a)) ** 3
}

/** Upper standard-normal quantile for a one-sided 95% bound: the power used by eventsToDistinguishDistributions. */
export const Z_POWER_95 = 1.6448536269514722

/**
 * The fewest independent events after which a sample drawn from distribution
 * p is expected to reject distribution q: Pearson’s χ² of counts drawn from p,
 * tested against q over k + 1 outcomes, has mean about k + λ and variance
 * about 2(k + 2λ), with λ = n Σ (pᵢ − qᵢ)²/qᵢ. The answer is the smallest n
 * whose statistic, 1.645 standard deviations below its mean, still exceeds
 * q’s 95% critical value: so about 95% of such samples reject q at the 5%
 * level. Every qᵢ must be positive.
 *
 * Both approximations assume most outcomes expect more than a few events.
 * When many outcomes are sparse, fewer samples than designed reject q: a
 * caller checks its own use by seeded simulation and adds a margin where
 * needed (the double-slit page measures and documents one).
 */
export function eventsToDistinguishDistributions(p: readonly number[], q: readonly number[]): number {
  if (p.length !== q.length || p.length < 2) throw new RangeError('Two distributions over the same outcomes, at least two, are needed.')
  let distance = 0
  for (let i = 0; i < p.length; i++) {
    if (!(q[i]! > 0)) throw new RangeError('Every outcome of the rejected distribution needs a positive probability.')
    distance += (p[i]! - q[i]!) ** 2 / q[i]!
  }
  if (!(distance > 0)) throw new RangeError('Identical distributions cannot be told apart by any sample.')
  const k = p.length - 1
  const critical = chiSquareCritical(k, Z_POWER_95)
  const enough = (n: number) => {
    const lambda = n * distance
    return k + lambda - Z_POWER_95 * Math.sqrt(2 * (k + 2 * lambda)) >= critical
  }
  let hi = 1
  while (!enough(hi)) hi *= 2
  let lo = hi / 2
  if (hi === 1) return 1
  while (hi - lo > 1) {
    const mid = Math.floor((lo + hi) / 2)
    if (enough(mid)) hi = mid
    else lo = mid
  }
  return hi
}
