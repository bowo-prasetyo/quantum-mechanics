/**
 * The one-dimensional time-dependent Schrödinger equation
 *   iħ ∂ψ/∂t = −(ħ²/2m) ∂²ψ/∂x² + V(x) ψ
 * solved by the Crank–Nicolson scheme (docs/science/SCIENTIFIC_VALIDATION.md,
 * "Numerical methods"):
 *   (1 + iHΔt/2ħ) ψⁿ⁺¹ = (1 − iHΔt/2ħ) ψⁿ,
 * with H discretised by second-order finite differences on a uniform grid and
 * ψ = 0 at both ends (hard walls). The discrete H is real and symmetric, so the
 * propagator is unitary: the norm is preserved to rounding error for any time
 * step. Accuracy is second order in Δt and Δx, and is tested against exact
 * solutions (schrodinger.test.ts).
 *
 * The solver is unit-free: it takes ħ/2m and V/ħ in whatever consistent
 * units the caller uses (for an electron, nm and fs: see ELECTRON_HBAR_OVER_2M_NM2_PER_FS).
 */

import { HBAR, ELECTRON_MASS, ELEMENTARY_CHARGE } from './constants'
import type { Grid } from './grid'

/** A wave function as separate real and imaginary arrays, for speed. */
export interface ComplexArrays {
  readonly re: Float64Array
  readonly im: Float64Array
}

/** ħ/2mₑ for an electron, in nm²/fs. */
export const ELECTRON_HBAR_OVER_2M_NM2_PER_FS = (HBAR / (2 * ELECTRON_MASS)) * 1e18 / 1e15

/** 1 eV divided by ħ, in 1/fs: V/ħ for a potential given in eV. */
export const EV_OVER_HBAR_PER_FS = ELEMENTARY_CHARGE / HBAR / 1e15

export interface CrankNicolsonOptions {
  readonly grid: Grid
  /** ħ/2m, in length²/time. */
  readonly hbarOver2m: number
  /** V(x)/ħ at each grid point, in 1/time. Omit for a free particle. */
  readonly potentialOverHbar?: readonly number[]
  /** Time step, in the same time unit. */
  readonly dt: number
}

export interface CrankNicolson {
  /** Advance ψ (modified in place) by `steps` time steps. */
  readonly step: (psi: ComplexArrays, steps?: number) => void
}

/**
 * Prepare a Crank–Nicolson propagator. Interior points 1 … N−2 are unknowns;
 * the end points stay at zero. Each step solves one complex tridiagonal system
 * by the Thomas algorithm, whose forward sweep is computed once here.
 */
export function crankNicolson(options: CrankNicolsonOptions): CrankNicolson {
  const { grid, hbarOver2m, dt } = options
  const n = grid.x.length
  if (!(hbarOver2m > 0) || !(dt > 0)) throw new RangeError('ħ/2m and the time step must be positive.')
  const v = options.potentialOverHbar ?? new Array<number>(n).fill(0)
  if (v.length !== n) throw new RangeError('The potential needs one value per grid point.')
  const m = n - 2
  // H/ħ = −(ħ/2m) D² + V/ħ: diagonal 2c + V/ħ, off-diagonal −c, with c = (ħ/2m)/dx².
  const c = hbarOver2m / grid.dx ** 2
  const half = dt / 2
  // Left matrix A = 1 + i(dt/2)(H/ħ): diagonal 1 + i·half·(2c + vₖ), off-diagonal −i·half·c.
  const offIm = -half * c
  const diagIm = new Float64Array(m)
  for (let k = 0; k < m; k++) diagIm[k] = half * (2 * c + v[k + 1]!)
  // Thomas forward sweep for A: modified super-diagonal c′ₖ (complex), stored once.
  const cpRe = new Float64Array(m)
  const cpIm = new Float64Array(m)
  const denRe = new Float64Array(m)
  const denIm = new Float64Array(m)
  for (let k = 0; k < m; k++) {
    // denominator = bₖ − aₖ c′ₖ₋₁, with a = c(off) = i·offIm, b = 1 + i·diagIm.
    let dRe = 1
    let dIm = diagIm[k]!
    if (k > 0) {
      // a·c′ = (i offIm)(cpRe + i cpIm) = −offIm·cpIm + i offIm·cpRe
      dRe -= -offIm * cpIm[k - 1]!
      dIm -= offIm * cpRe[k - 1]!
    }
    denRe[k] = dRe
    denIm[k] = dIm
    // c′ = (i offIm)/d
    const mod = dRe * dRe + dIm * dIm
    cpRe[k] = (offIm * dIm) / mod
    cpIm[k] = (offIm * dRe) / mod
  }
  const rRe = new Float64Array(m)
  const rIm = new Float64Array(m)

  function once(psi: ComplexArrays): void {
    const { re, im } = psi
    // Right side r = (1 − i·half·H/ħ) ψ on interior points: diagonal 1 − i·diagIm, off-diagonal +i·half·c = −i·offIm.
    for (let k = 0; k < m; k++) {
      const j = k + 1
      const nRe = re[j - 1]! + re[j + 1]!
      const nIm = im[j - 1]! + im[j + 1]!
      // (1 − i d) ψ = ψre + d ψim + i(ψim − d ψre)
      let sRe = re[j]! + diagIm[k]! * im[j]!
      let sIm = im[j]! - diagIm[k]! * re[j]!
      // (−i offIm)(nRe + i nIm) = offIm nIm − i offIm nRe
      sRe += offIm * nIm
      sIm -= offIm * nRe
      rRe[k] = sRe
      rIm[k] = sIm
    }
    // Forward substitution: d′ₖ = (rₖ − a d′ₖ₋₁)/denₖ, stored in r.
    for (let k = 0; k < m; k++) {
      let nRe = rRe[k]!
      let nIm = rIm[k]!
      if (k > 0) {
        // a·d′ = (i offIm)(pRe + i pIm) = −offIm pIm + i offIm pRe
        nRe -= -offIm * rIm[k - 1]!
        nIm -= offIm * rRe[k - 1]!
      }
      const mod = denRe[k]! * denRe[k]! + denIm[k]! * denIm[k]!
      rRe[k] = (nRe * denRe[k]! + nIm * denIm[k]!) / mod
      rIm[k] = (nIm * denRe[k]! - nRe * denIm[k]!) / mod
    }
    // Back substitution: xₖ = d′ₖ − c′ₖ xₖ₊₁.
    re[m] = rRe[m - 1]!
    im[m] = rIm[m - 1]!
    for (let k = m - 2; k >= 0; k--) {
      const xRe = re[k + 2]!
      const xIm = im[k + 2]!
      re[k + 1] = rRe[k]! - (cpRe[k]! * xRe - cpIm[k]! * xIm)
      im[k + 1] = rIm[k]! - (cpRe[k]! * xIm + cpIm[k]! * xRe)
    }
    re[0] = 0
    im[0] = 0
    re[n - 1] = 0
    im[n - 1] = 0
  }

  return {
    step(psi, steps = 1) {
      if (psi.re.length !== n || psi.im.length !== n) throw new RangeError('The wave function does not match the grid.')
      if (!Number.isInteger(steps) || steps < 0) throw new RangeError('The number of steps must be a non-negative whole number.')
      for (let s = 0; s < steps; s++) once(psi)
    },
  }
}

/** ∫|ψ|² dx by the trapezoid rule (the end points are zero). */
export function arraysNorm(grid: Grid, psi: ComplexArrays): number {
  let sum = 0
  for (let k = 0; k < psi.re.length; k++) sum += psi.re[k]! ** 2 + psi.im[k]! ** 2
  return sum * grid.dx
}

/** ⟨x⟩ and the spread σ = √(⟨x²⟩ − ⟨x⟩²) of a normalised or unnormalised ψ. */
export function arraysMoments(grid: Grid, psi: ComplexArrays): { mean: number; spread: number } {
  let w = 0
  let sx = 0
  let sxx = 0
  for (let k = 0; k < psi.re.length; k++) {
    const p = psi.re[k]! ** 2 + psi.im[k]! ** 2
    const x = grid.x[k]!
    w += p
    sx += p * x
    sxx += p * x * x
  }
  const mean = sx / w
  return { mean, spread: Math.sqrt(Math.max(0, sxx / w - mean * mean)) }
}

/** The probability within `margin` of either end of the grid: how close ψ is to feeling the walls. */
export function probabilityNearEdges(grid: Grid, psi: ComplexArrays, margin: number): number {
  const lo = grid.x[0]! + margin
  const hi = grid.x[grid.x.length - 1]! - margin
  let edge = 0
  let total = 0
  for (let k = 0; k < psi.re.length; k++) {
    const p = psi.re[k]! ** 2 + psi.im[k]! ** 2
    total += p
    if (grid.x[k]! < lo || grid.x[k]! > hi) edge += p
  }
  return edge / total
}

/** A free Gaussian packet’s parameters, in the solver’s units. */
export interface GaussianPacket {
  /** Initial centre x₀. */
  readonly centre: number
  /** Initial position spread σ₀ (standard deviation of |ψ|²). */
  readonly width: number
  /** Mean wave number k₀ = p₀/ħ. */
  readonly waveNumber: number
}

/**
 * The exact free Gaussian packet at time t:
 *   ψ(x, t) = (2πσ₀²)^(−1/4) (1 + iτ)^(−1/2) exp(−(x − x₀ − vt)²/(4σ₀²(1 + iτ)) + ik₀(x − x₀) − iωt),
 * with D = ħ/2m, τ = ħt/(2mσ₀²) = Dt/σ₀², v = ħk₀/m = 2Dk₀ and ω = ħk₀²/2m = Dk₀².
 */
export function freeGaussian(packet: GaussianPacket, hbarOver2m: number, x: number, t: number): { re: number; im: number } {
  const { centre, width, waveNumber: k0 } = packet
  const D = hbarOver2m
  const tau = (D * t) / (width * width)
  const shift = x - centre - 2 * D * k0 * t
  // 1/(1 + iτ) = (1 − iτ)/(1 + τ²)
  const den = 1 + tau * tau
  const expRe = (-shift * shift) / (4 * width * width) / den
  const expIm = (shift * shift * tau) / (4 * width * width) / den + k0 * (x - centre) - D * k0 * k0 * t
  // (1 + iτ)^(−1/2) = den^(−1/4) e^(−i atan(τ)/2)
  const amp = (2 * Math.PI * width * width) ** -0.25 * den ** -0.25 * Math.exp(expRe)
  const ph = expIm - Math.atan(tau) / 2
  return { re: amp * Math.cos(ph), im: amp * Math.sin(ph) }
}

/** σ(t) = σ₀ √(1 + (ħt/2mσ₀²)²) = σ₀ √(1 + (Dt/σ₀²)²) for a free Gaussian, with D = ħ/2m. */
export function freeGaussianWidth(width: number, hbarOver2m: number, t: number): number {
  return width * Math.sqrt(1 + ((hbarOver2m * t) / (width * width)) ** 2)
}

/** A free Gaussian sampled on a grid, ready for the solver. */
export function gaussianOnGrid(grid: Grid, packet: GaussianPacket): ComplexArrays {
  const n = grid.x.length
  const re = new Float64Array(n)
  const im = new Float64Array(n)
  for (let k = 1; k < n - 1; k++) {
    const v = freeGaussian(packet, 1, grid.x[k]!, 0)
    re[k] = v.re
    im[k] = v.im
  }
  return { re, im }
}
