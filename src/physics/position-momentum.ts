import { ELEMENTARY_CHARGE, HBAR, SPEED_OF_LIGHT } from './constants'

/**
 * Position and momentum distributions of one state: a Gaussian packet, or an
 * equal superposition of two identical Gaussian packets centred at ±a, at the
 * moment it is prepared (no time evolution). Everything here is closed form:
 * the momentum density is the exact squared Fourier transform of the position
 * amplitude, and the spreads are exact (position-momentum.test.ts checks them
 * against grid integration and a numerical Fourier transform).
 *
 * Lengths are in nanometres and wavenumbers k in nm⁻¹. Momentum is p = ħk; in
 * eV/c, p = ħc k with ħc in eV nm (HBAR_C_EV_NM).
 *
 * With g(x) = (2πσ²)^(−1/4) exp(−x²/4σ²), whose |g|² has standard deviation σ,
 * and E = exp(−a²/2σ²) the overlap of the two packets:
 *
 *   ψ(x)    = [g(x − a) + g(x + a)] / √(2(1 + E))
 *   |φ(k)|² = |G(k)|² (1 + cos 2ka) / (1 + E),  |G(k)|² Gaussian with σ_k = 1/(2σ)
 *   σ_x²    = σ² + a²/(1 + E)
 *   σ_k²    = σ_k² (1 + E(1 − a²/σ²)) / (1 + E)
 *
 * Both means are zero by symmetry. At a = 0 the two packets coincide (E = 1)
 * and every formula reduces to the single packet, with σ_x σ_k = ½ exactly:
 * the minimum the uncertainty relation σ_x σ_p ≥ ħ/2 allows.
 */

/** ħc in eV nm, from the exact SI constants: about 197.327. */
export const HBAR_C_EV_NM = (HBAR * SPEED_OF_LIGHT) / ELEMENTARY_CHARGE * 1e9

/** One packet (halfSeparation 0) or two, each of position spread `width`, centred at ±halfSeparation. Both in nm. */
export interface PacketPair {
  readonly width: number
  readonly halfSeparation: number
}

function check(state: PacketPair): void {
  if (!(state.width > 0) || !Number.isFinite(state.width)) throw new RangeError('A packet needs a positive, finite width.')
  if (!(state.halfSeparation >= 0) || !Number.isFinite(state.halfSeparation)) throw new RangeError('The packets’ half separation must be zero or positive.')
}

/** The two packets’ overlap integral E = ∫ g(x − a) g(x + a) dx = exp(−a²/2σ²). */
export function packetOverlap(state: PacketPair): number {
  check(state)
  return Math.exp(-(state.halfSeparation ** 2) / (2 * state.width ** 2))
}

/** One packet’s real amplitude g(x − centre). */
function packet(width: number, centre: number, x: number): number {
  return (2 * Math.PI * width ** 2) ** -0.25 * Math.exp(-((x - centre) ** 2) / (4 * width ** 2))
}

/** The normalised, real position amplitude ψ(x), per √nm. */
export function packetPairAmplitude(state: PacketPair, x: number): number {
  const overlap = packetOverlap(state)
  return (packet(state.width, state.halfSeparation, x) + packet(state.width, -state.halfSeparation, x)) / Math.sqrt(2 * (1 + overlap))
}

/** Position probability density |ψ(x)|², per nm. */
export function packetPairPositionDensity(state: PacketPair, x: number): number {
  return packetPairAmplitude(state, x) ** 2
}

/** One packet’s wavenumber spread σ_k = 1/(2σ), in nm⁻¹. */
export const packetWavenumberSpread = (width: number) => 1 / (2 * width)

/** Wavenumber probability density |φ(k)|², per nm⁻¹, with φ the unitary Fourier transform of ψ. */
export function packetPairWavenumberDensity(state: PacketPair, k: number): number {
  const overlap = packetOverlap(state)
  const s = packetWavenumberSpread(state.width)
  const gaussian = Math.exp(-(k ** 2) / (2 * s ** 2)) / (Math.sqrt(2 * Math.PI) * s)
  return (gaussian * (1 + Math.cos(2 * k * state.halfSeparation))) / (1 + overlap)
}

/** Exact standard deviation of position, in nm. */
export function packetPairPositionSpread(state: PacketPair): number {
  const overlap = packetOverlap(state)
  return Math.sqrt(state.width ** 2 + state.halfSeparation ** 2 / (1 + overlap))
}

/** Exact standard deviation of wavenumber, in nm⁻¹. */
export function packetPairWavenumberSpread(state: PacketPair): number {
  const overlap = packetOverlap(state)
  const s = packetWavenumberSpread(state.width)
  return s * Math.sqrt((1 + overlap * (1 - state.halfSeparation ** 2 / state.width ** 2)) / (1 + overlap))
}

/** σ_x σ_k, dimensionless: σ_x σ_p in units of ħ. Never below ½. */
export function packetPairUncertaintyProduct(state: PacketPair): number {
  return packetPairPositionSpread(state) * packetPairWavenumberSpread(state)
}

/** Momentum in eV/c for a wavenumber in nm⁻¹: p = ħk = ħc k / c. */
export const wavenumberToMomentum = (k: number) => HBAR_C_EV_NM * k
/** Wavenumber in nm⁻¹ for a momentum in eV/c. */
export const momentumToWavenumber = (p: number) => p / HBAR_C_EV_NM
