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

/** The decisions a statistical prediction must get right in at least this share of samples. */
export const DECISION_TARGET = 0.95

function logChoose(n: number, k: number): number {
  return logGamma(n + 1) - logGamma(k + 1) - logGamma(n - k + 1)
}

/** ln Γ(x) for x > 0, by the Lanczos approximation (g = 7, nine terms), accurate to about 1e-15 relative. */
function logGamma(x: number): number {
  const c = [0.99999999999980993, 676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61502916214059, 12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7]
  if (x < 0.5) return Math.log(Math.PI / Math.sin(Math.PI * x)) - logGamma(1 - x)
  const y = x - 1
  let a = c[0]!
  const t = y + 7.5
  for (let i = 1; i < 9; i++) a += c[i]! / (y + i)
  return 0.5 * Math.log(2 * Math.PI) + (y + 0.5) * Math.log(t) - t + Math.log(a)
}

/** The binomial probability of k successes in n events, each with probability p. */
export function binomialProbability(n: number, k: number, p: number): number {
  assertCount(n)
  assertProbability(p)
  if (!Number.isInteger(k) || k < 0 || k > n) throw new RangeError('k must be a whole number from 0 to n.')
  if (p === 0) return k === 0 ? 1 : 0
  if (p === 1) return k === n ? 1 : 0
  return Math.exp(logChoose(n, k) + k * Math.log(p) + (n - k) * Math.log(1 - p))
}

function assertOptions(p: number, wrong: readonly number[]): void {
  assertProbability(p)
  if (wrong.length === 0) throw new RangeError('A decision needs at least one wrong option.')
  for (const q of wrong) {
    assertProbability(q, 'wrong option')
    if (q === p) throw new RangeError('Identical probabilities cannot be told apart by any sample.')
  }
}

/**
 * The exact probability that, after n independent events with probability p,
 * the observed frequency k/n is strictly closer to p than to every wrong
 * option: the chance that a sample of that size decides the prediction
 * correctly. A frequency exactly half way counts as undecided, not correct.
 */
export function decisionAccuracy(p: number, wrong: readonly number[], n: number): number {
  assertOptions(p, wrong)
  assertCount(n)
  let total = 0
  for (let k = 0; k <= n; k++) {
    const f = k / n
    const d = Math.abs(f - p)
    if (wrong.every((q) => d < Math.abs(f - q))) total += binomialProbability(n, k, p)
  }
  return Math.min(1, total)
}

/**
 * The fewest events from which a sample decides a prediction correctly in at
 * least `target` of samples, for every larger sample too: the observed
 * frequency is strictly closer to the correct probability p than to every
 * wrong option, by the exact binomial distribution. Counts are whole numbers,
 * so the accuracy rises unevenly and can dip below the target just after it
 * first reaches it; the returned count is the one after the last dip.
 *
 * Beyond H = ⌈ln(2/(1 − target)) / (2t²)⌉ events, where t is half the gap to
 * the nearest wrong option, Hoeffding's inequality bounds the chance of
 * crossing either half-way point by 2·exp(−2nt²) ≤ 1 − target, so only counts
 * up to H need checking.
 */
export function eventsToDecide(p: number, wrong: readonly number[], target = DECISION_TARGET): number {
  assertOptions(p, wrong)
  if (!(target > 0 && target < 1)) throw new RangeError('target must lie between 0 and 1.')
  const half = Math.min(...wrong.map((q) => Math.abs(q - p))) / 2
  const horizon = Math.ceil(Math.log(2 / (1 - target)) / (2 * half * half))
  let from = 1
  for (let n = 1; n <= horizon; n++) if (decisionAccuracy(p, wrong, n) < target) from = n + 1
  return from
}

/**
 * The fewest events from which a sample tells two probabilities apart in at
 * least `target` of samples, whichever of the two is true: the larger of
 * eventsToDecide(p₁, [p₂]) and eventsToDecide(p₂, [p₁]).
 */
export function eventsToDistinguish(p1: number, p2: number, target = DECISION_TARGET): number {
  return Math.max(eventsToDecide(p1, [p2], target), eventsToDecide(p2, [p1], target))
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
