/**
 * The quantum harmonic oscillator, V = ½kx² = ½mω²x², in exact closed form and
 * in dimensionless units: lengths in units of x₀ = √(ħ/mω), written ξ = x/x₀,
 * energies in units of ħω, and time as the phase θ = ωt.
 *
 *   Eₙ = (n + ½)ħω,  ψₙ(ξ) = (2ⁿ n! √π)^(−½) Hₙ(ξ) e^(−ξ²/2),  n = 0, 1, 2, …
 *
 * The levels are equally spaced by ħω, and the lowest, E₀ = ½ħω, is not zero.
 * A coherent state, the ground state displaced to ξ_A and released, keeps its
 * shape and swings as ⟨ξ⟩ = ξ_A cos θ, the classical motion. Model
 * boundaries: one dimension, an exactly quadratic potential, non-relativistic.
 * oscillator.test.ts checks these against grid integration, the eigenvalue
 * equation, an expansion in eigenstates and the Crank–Nicolson solver.
 */

function assertLevel(n: number): void {
  if (!Number.isInteger(n) || n < 0) throw new RangeError('The quantum number n is a whole number from 0.')
}

/** Eₙ/ħω = n + ½. */
export function oscillatorEnergy(n: number): number {
  assertLevel(n)
  return n + 0.5
}

/**
 * ψₙ(ξ), normalised so that ∫ψₙ² dξ = 1, by the stable recurrence
 * ψₙ = √(2/n) ξ ψₙ₋₁ − √((n − 1)/n) ψₙ₋₂.
 */
export function oscillatorState(n: number, xi: number): number {
  assertLevel(n)
  let previous = 0
  let current = Math.PI ** -0.25 * Math.exp(-(xi * xi) / 2)
  for (let k = 1; k <= n; k++) {
    const next = Math.sqrt(2 / k) * xi * current - Math.sqrt((k - 1) / k) * previous
    previous = current
    current = next
  }
  return current
}

/** The classical turning point of level n, where ½ξ² = n + ½: ξ = √(2n + 1). */
export function oscillatorTurningPoint(n: number): number {
  return Math.sqrt(2 * oscillatorEnergy(n))
}

/**
 * Probability of finding level n beyond its classical turning points, where a
 * classical particle with the same energy could never be: 1 − ∫ψₙ² dξ between
 * them, by Simpson’s rule on 2000 intervals. For n = 0 it is erfc(1) ≈ 0.1573.
 */
export function probabilityBeyondTurningPoints(n: number): number {
  const t = oscillatorTurningPoint(n)
  const steps = 2000
  const h = (2 * t) / steps
  let sum = oscillatorState(n, -t) ** 2 + oscillatorState(n, t) ** 2
  for (let i = 1; i < steps; i++) sum += (i % 2 ? 4 : 2) * oscillatorState(n, -t + i * h) ** 2
  return 1 - (sum * h) / 3
}

/** Density of the equal superposition of levels a and b at phase θ = ωt: ½(ψa² + ψb²) + ψa ψb cos((b − a)θ). */
export function oscillatorSuperpositionDensity(levels: readonly [number, number], theta: number, xi: number): number {
  const [a, b] = levels
  if (a === b) throw new RangeError('A superposition needs two different levels.')
  const pa = oscillatorState(a, xi)
  const pb = oscillatorState(b, xi)
  return 0.5 * (pa * pa + pb * pb) + pa * pb * Math.cos((b - a) * theta)
}

/**
 * ⟨ξ⟩ of the equal superposition of levels a and b at phase θ: zero unless the
 * levels are neighbours, when it is √(max(a, b)/2) cos((b − a)θ).
 */
export function oscillatorSuperpositionMeanPosition(levels: readonly [number, number], theta: number): number {
  const [a, b] = levels
  if (Math.abs(a - b) !== 1) return 0
  return Math.sqrt(Math.max(a, b) / 2) * Math.cos((b - a) * theta)
}

/** Density of the coherent state released from rest at ξ_A, at phase θ: the ground-state Gaussian centred on ξ_A cos θ. */
export function coherentDensity(displacement: number, theta: number, xi: number): number {
  return Math.exp(-((xi - displacement * Math.cos(theta)) ** 2)) / Math.sqrt(Math.PI)
}

/** ⟨ξ⟩ of the coherent state at phase θ: ξ_A cos θ, the classical motion. */
export const coherentMeanPosition = (displacement: number, theta: number) => displacement * Math.cos(theta)

/** Mean energy of the coherent state, in units of ħω: ½ + ξ_A²/2, the classical energy plus the zero-point energy. */
export const coherentMeanEnergy = (displacement: number) => 0.5 + (displacement * displacement) / 2

/** Position spread of level n, in units of x₀: √(n + ½). The coherent state keeps the ground state’s, √½. */
export const oscillatorPositionSpread = (n: number) => Math.sqrt(oscillatorEnergy(n))
