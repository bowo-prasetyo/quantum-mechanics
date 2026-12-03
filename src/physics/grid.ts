/**
 * Wave functions on a uniform one-dimensional grid: normalisation,
 * probabilities and expectation values (safeguards 1 and 2 for continuous
 * states). Integrals use the trapezoid rule, whose error for a smooth
 * function falls as the square of the grid spacing.
 */

import { abs2, scale, type Complex } from './complex'
import { CLOSED_FORM_TOLERANCE } from './tolerances'

export interface Grid {
  readonly x: readonly number[]
  /** Spacing between neighbouring points. */
  readonly dx: number
}

export type WaveFunction = readonly Complex[]

/** n equally spaced points from min to max inclusive. */
export function uniformGrid(min: number, max: number, n: number): Grid {
  if (!Number.isFinite(min) || !Number.isFinite(max) || !(max > min)) throw new RangeError('A grid needs finite limits with max > min.')
  if (!Number.isInteger(n) || n < 3) throw new RangeError('A grid needs at least three points.')
  const dx = (max - min) / (n - 1)
  return { x: Array.from({ length: n }, (_, k) => (k === n - 1 ? max : min + k * dx)), dx }
}

function assertOnGrid(grid: Grid, values: { length: number }): void {
  if (values.length !== grid.x.length) throw new RangeError(`${values.length} values do not match a grid of ${grid.x.length} points.`)
}

/** ∫ f dx over the whole grid, by the trapezoid rule. */
export function integrate(grid: Grid, f: readonly number[]): number {
  assertOnGrid(grid, f)
  let sum = 0
  for (let k = 0; k < f.length; k++) sum += (k === 0 || k === f.length - 1 ? 0.5 : 1) * f[k]!
  return sum * grid.dx
}

/** |ψ(x)|² at each grid point. */
export function probabilityDensity(psi: WaveFunction): number[] {
  return psi.map(abs2)
}

/** ∫|ψ|² dx. */
export function normSquared(grid: Grid, psi: WaveFunction): number {
  return integrate(grid, probabilityDensity(psi))
}

/** ψ scaled so that ∫|ψ|² dx = 1 on this grid. */
export function normalizeOnGrid(grid: Grid, psi: WaveFunction): WaveFunction {
  const n2 = normSquared(grid, psi)
  if (!(n2 > 0) || !Number.isFinite(n2)) throw new RangeError('A wave function that is zero everywhere cannot be normalised.')
  return psi.map((c) => scale(c, 1 / Math.sqrt(n2)))
}

export function isNormalizedOnGrid(grid: Grid, psi: WaveFunction, tolerance = CLOSED_FORM_TOLERANCE): boolean {
  return Math.abs(normSquared(grid, psi) - 1) <= tolerance
}

/** ψ(x) evaluated at every grid point. */
export function sampleOnGrid(grid: Grid, f: (x: number) => Complex): WaveFunction {
  return grid.x.map(f)
}

/**
 * The probability of finding the particle between a and b, ∫ₐᵇ |ψ|² dx, for a
 * normalised ψ. The interval is clipped to the grid; partial cells at its ends
 * are included by linear interpolation of the density.
 */
export function probabilityBetween(grid: Grid, psi: WaveFunction, a: number, b: number): number {
  assertOnGrid(grid, psi)
  if (!(b >= a)) throw new RangeError('The interval needs b ≥ a.')
  const density = probabilityDensity(psi)
  const { x } = grid
  const lo = Math.max(a, x[0]!)
  const hi = Math.min(b, x[x.length - 1]!)
  if (hi <= lo) return 0
  const at = (p: number) => {
    const k = Math.min(x.length - 2, Math.max(0, Math.floor((p - x[0]!) / grid.dx)))
    const t = (p - x[k]!) / grid.dx
    return density[k]! * (1 - t) + density[k + 1]! * t
  }
  let sum = 0
  let left = lo
  let fLeft = at(lo)
  for (let k = 0; k < x.length; k++) {
    if (x[k]! <= lo) continue
    if (x[k]! >= hi) break
    sum += 0.5 * (fLeft + density[k]!) * (x[k]! - left)
    left = x[k]!
    fLeft = density[k]!
  }
  return sum + 0.5 * (fLeft + at(hi)) * (hi - left)
}

/** ⟨x⟩ for a normalised ψ. */
export function expectedPosition(grid: Grid, psi: WaveFunction): number {
  const density = probabilityDensity(psi)
  return integrate(grid, density.map((p, k) => p * grid.x[k]!))
}

/** σₓ = √(⟨x²⟩ − ⟨x⟩²) for a normalised ψ. */
export function positionSpread(grid: Grid, psi: WaveFunction): number {
  const density = probabilityDensity(psi)
  const mean = integrate(grid, density.map((p, k) => p * grid.x[k]!))
  const meanSquare = integrate(grid, density.map((p, k) => p * grid.x[k]! ** 2))
  return Math.sqrt(Math.max(0, meanSquare - mean * mean))
}
