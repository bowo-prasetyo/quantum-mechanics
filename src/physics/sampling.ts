/**
 * Drawing random outcomes from a model's probabilities. Every function takes
 * a seeded Random (random.ts), so a run can be replayed exactly.
 */

import type { Random } from './random'
import { CLOSED_FORM_TOLERANCE } from './tolerances'

/** Safeguard 1: probabilities are non-negative and sum to one within tolerance. */
export function assertProbabilities(probabilities: readonly number[], tolerance = CLOSED_FORM_TOLERANCE): void {
  if (probabilities.length === 0) throw new RangeError('A distribution needs at least one outcome.')
  let sum = 0
  for (const p of probabilities) {
    if (!(p >= 0) || !Number.isFinite(p)) throw new RangeError('Probabilities must be finite and non-negative.')
    sum += p
  }
  if (Math.abs(sum - 1) > tolerance) throw new RangeError(`Probabilities must sum to 1 (they sum to ${sum}).`)
}

/** The index of one outcome, drawn with the given probabilities. */
export function sampleOutcome(probabilities: readonly number[], random: Random): number {
  assertProbabilities(probabilities)
  const u = random.next()
  let cumulative = 0
  for (let k = 0; k < probabilities.length; k++) {
    cumulative += probabilities[k]!
    if (u < cumulative) return k
  }
  // Rounding can leave the cumulative sum a hair below 1: the last outcome with non-zero probability takes the remainder.
  for (let k = probabilities.length - 1; k >= 0; k--) if (probabilities[k]! > 0) return k
  return probabilities.length - 1
}

/** n independent outcomes, in the order they were drawn. */
export function sampleSequence(probabilities: readonly number[], n: number, random: Random): number[] {
  if (!Number.isInteger(n) || n < 0) throw new RangeError('The number of draws must be a non-negative integer.')
  assertProbabilities(probabilities)
  return Array.from({ length: n }, () => sampleOutcome(probabilities, random))
}

/** How many times each outcome occurs in n independent draws. */
export function sampleCounts(probabilities: readonly number[], n: number, random: Random): number[] {
  if (!Number.isInteger(n) || n < 0) throw new RangeError('The number of draws must be a non-negative integer.')
  const counts = new Array<number>(probabilities.length).fill(0)
  for (let i = 0; i < n; i++) counts[sampleOutcome(probabilities, random)]! += 1
  return counts
}

/** A density tabulated on increasing points, with its normalised cumulative distribution. */
export interface DensityTable {
  readonly x: readonly number[]
  /** Cumulative probability at each x: starts at 0, ends at exactly 1. */
  readonly cumulative: readonly number[]
}

/**
 * Tabulate a non-negative density for inverse-transform sampling. The
 * cumulative distribution uses the trapezoid rule on the given points and is
 * normalised to end at 1, so the density need not be normalised; the
 * tabulation error shrinks as the points get closer together.
 */
export function tabulateDensity(x: readonly number[], density: readonly number[]): DensityTable {
  if (x.length < 2 || x.length !== density.length) throw new RangeError('A density table needs matching points and values, at least two of each.')
  const cumulative = [0]
  for (let k = 1; k < x.length; k++) {
    const dx = x[k]! - x[k - 1]!
    if (!(dx > 0)) throw new RangeError('Density points must strictly increase.')
    const a = density[k - 1]!
    const b = density[k]!
    if (!(a >= 0 && b >= 0) || !Number.isFinite(a + b)) throw new RangeError('A density must be finite and non-negative.')
    cumulative.push(cumulative[k - 1]! + 0.5 * (a + b) * dx)
  }
  const total = cumulative[cumulative.length - 1]!
  if (!(total > 0)) throw new RangeError('A density must have positive total weight.')
  return { x: [...x], cumulative: cumulative.map((c) => c / total) }
}

/** One position drawn from a tabulated density, by inverse transform with linear interpolation. */
export function sampleFromTable(table: DensityTable, random: Random): number {
  const u = random.next()
  const { x, cumulative } = table
  let lo = 0
  let hi = cumulative.length - 1
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1
    if (cumulative[mid]! <= u) lo = mid
    else hi = mid
  }
  const span = cumulative[hi]! - cumulative[lo]!
  const t = span > 0 ? (u - cumulative[lo]!) / span : 0
  return x[lo]! + t * (x[hi]! - x[lo]!)
}
