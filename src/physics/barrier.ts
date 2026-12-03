/**
 * Transmission through a rectangular potential barrier, the benchmark for
 * tunnelling (docs/science/SCIENTIFIC_VALIDATION.md, "Benchmarks"). A plane
 * wave of energy E meets V(x) = V₀ for 0 ≤ x ≤ a and 0 elsewhere:
 *
 *   E < V₀: T = [1 + V₀² sinh²(κa) / (4E(V₀ − E))]⁻¹,  κ = √(2m(V₀ − E))/ħ
 *   E > V₀: T = [1 + V₀² sin²(qa)  / (4E(E − V₀))]⁻¹,  q = √(2m(E − V₀))/ħ
 *   E = V₀: T = [1 + V₀ a² · 2m/(4ħ²)]⁻¹ (the limit of both)
 *
 * and R = 1 − T. The formulas are written with sinh(x)/x and sin(y)/y so that
 * they stay accurate as E passes through V₀.
 *
 * Unit-free: energies, the width and `hbar2Over2m` = ħ²/2m in any consistent
 * units (for an electron in eV and nm: ELECTRON_HBAR2_OVER_2M_EV_NM2).
 */

import { ELECTRON_MASS, ELEMENTARY_CHARGE, HBAR } from './constants'

/** ħ²/2mₑ for an electron, in eV nm² (about 0.0381). */
export const ELECTRON_HBAR2_OVER_2M_EV_NM2 = (HBAR * HBAR) / (2 * ELECTRON_MASS) / ELEMENTARY_CHARGE * 1e18

/** sinh(x)/x, accurate near 0. */
function sinhc(x: number): number {
  return Math.abs(x) < 1e-4 ? 1 + (x * x) / 6 : Math.sinh(x) / x
}

/** sin(y)/y, accurate near 0. */
function sinc(y: number): number {
  return Math.abs(y) < 1e-4 ? 1 - (y * y) / 6 : Math.sin(y) / y
}

/** Transmission probability T of a plane wave through a rectangular barrier. */
export function barrierTransmission(energy: number, height: number, width: number, hbar2Over2m: number): number {
  if (!(hbar2Over2m > 0)) throw new RangeError('ħ²/2m must be positive.')
  if (!(width >= 0) || !(height >= 0)) throw new RangeError('A barrier needs a width and height of zero or more.')
  if (!(energy > 0)) return 0
  if (height === 0 || width === 0) return 1
  // V₀² sinh²(κa)/(4E(V₀ − E)) = V₀² a² (sinh(κa)/κa)² / (4E · ħ²/2m), since V₀ − E = (ħ²/2m) κ².
  const gap = height - energy
  const factor = (height * height * width * width) / (4 * energy * hbar2Over2m)
  const shape = gap >= 0 ? sinhc(Math.sqrt(gap / hbar2Over2m) * width) ** 2 : sinc(Math.sqrt(-gap / hbar2Over2m) * width) ** 2
  const t = 1 / (1 + factor * shape)
  return Number.isFinite(t) ? t : 0
}

/**
 * The thick-barrier approximation for E < V₀, T ≈ 16 (E/V₀)(1 − E/V₀) e^(−2κa):
 * the exponential that makes tunnelling so sensitive to the width.
 */
export function thickBarrierTransmission(energy: number, height: number, width: number, hbar2Over2m: number): number {
  if (!(energy > 0 && energy < height)) throw new RangeError('The thick-barrier approximation needs 0 < E < V₀.')
  const kappa = Math.sqrt((height - energy) / hbar2Over2m)
  return 16 * (energy / height) * (1 - energy / height) * Math.exp(-2 * kappa * width)
}

/**
 * Transmission of a Gaussian packet whose position spread is σ: the plane-wave
 * T averaged over the packet’s wave numbers, |φ(k)|² ∝ exp(−2σ²(k − k₀)²).
 * Components with k ≤ 0 move away from the barrier and count as not
 * transmitted. Simpson’s rule over k₀ ± 8σₖ, σₖ = 1/(2σ), with 2000 intervals:
 * the weights’ sum is checked against 1 (barrier.test.ts).
 */
export function packetTransmission(meanWaveNumber: number, positionSpread: number, height: number, width: number, hbar2Over2m: number): number {
  if (!(positionSpread > 0)) throw new RangeError('The packet needs a positive width.')
  const sigmaK = 1 / (2 * positionSpread)
  const from = meanWaveNumber - 8 * sigmaK
  const to = meanWaveNumber + 8 * sigmaK
  const intervals = 2000
  const h = (to - from) / intervals
  let weights = 0
  let transmitted = 0
  for (let i = 0; i <= intervals; i++) {
    const k = from + i * h
    const simpson = i === 0 || i === intervals ? 1 : i % 2 === 1 ? 4 : 2
    const w = simpson * Math.exp(-((k - meanWaveNumber) ** 2) / (2 * sigmaK * sigmaK))
    weights += w
    if (k > 0) transmitted += w * barrierTransmission(hbar2Over2m * k * k, height, width, hbar2Over2m)
  }
  return transmitted / weights
}
