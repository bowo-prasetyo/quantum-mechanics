/**
 * The infinite square well (particle in a box) of width L, walls at x = 0 and
 * x = L: exact stationary states, energies and the time evolution of a
 * superposition of two of them.
 *
 *   ψₙ(x) = √(2/L) sin(nπx/L),  Eₙ = n²h²/(8mL²),  n = 1, 2, 3, …
 *
 * A stationary state only gains a phase e^(−iEₙt/ħ), so its density never
 * changes. A superposition c₁ψₐ + c₂ψᵦ has a density that oscillates with
 * period h/|Eᵦ − Eₐ|. Model boundaries: infinitely high walls, one dimension,
 * non-relativistic. Units: SI unless the name says otherwise.
 */

import { add, fromPolar, scale, type Complex } from './complex'
import { HBAR, PLANCK } from './constants'

function assertWell(width: number, mass: number): void {
  if (!(width > 0) || !Number.isFinite(width)) throw new RangeError('The box needs a positive width.')
  if (!(mass > 0) || !Number.isFinite(mass)) throw new RangeError('The particle needs a positive mass.')
}

function assertLevel(n: number): void {
  if (!Number.isInteger(n) || n < 1) throw new RangeError('The quantum number n is a whole number from 1.')
}

/** Eₙ = n²h²/(8mL²), J. */
export function boxEnergy(n: number, width: number, mass: number): number {
  assertLevel(n)
  assertWell(width, mass)
  return (n * n * PLANCK * PLANCK) / (8 * mass * width * width)
}

/** ψₙ(x), m^(−1/2); zero outside the box. */
export function boxState(n: number, width: number, x: number): number {
  assertLevel(n)
  if (!(width > 0)) throw new RangeError('The box needs a positive width.')
  if (x <= 0 || x >= width) return 0
  return Math.sqrt(2 / width) * Math.sin((n * Math.PI * x) / width)
}

/** The positions of the n − 1 nodes of ψₙ inside the box, m. */
export function boxNodes(n: number, width: number): number[] {
  assertLevel(n)
  return Array.from({ length: n - 1 }, (_, k) => ((k + 1) * width) / n)
}

/** A normalised superposition of two box states, with real weights and a relative phase at t = 0. */
export interface BoxSuperposition {
  readonly levels: readonly [number, number]
  /** Probability of the first level, from 0 to 1; the second has the rest. */
  readonly firstWeight: number
  /** Phase of the second amplitude relative to the first at t = 0, rad. */
  readonly relativePhase: number
}

function assertSuperposition(s: BoxSuperposition): void {
  assertLevel(s.levels[0])
  assertLevel(s.levels[1])
  if (s.levels[0] === s.levels[1]) throw new RangeError('A superposition needs two different levels.')
  if (!(s.firstWeight >= 0 && s.firstWeight <= 1)) throw new RangeError('The weight is a probability from 0 to 1.')
}

/** Ψ(x, t) for a superposition of two box states, m^(−1/2). */
export function boxSuperpositionAt(s: BoxSuperposition, width: number, mass: number, x: number, t: number): Complex {
  assertSuperposition(s)
  const [a, b] = s.levels
  const ea = boxEnergy(a, width, mass)
  const eb = boxEnergy(b, width, mass)
  const first = scale(fromPolar(Math.sqrt(s.firstWeight), (-ea * t) / HBAR), boxState(a, width, x))
  const second = scale(fromPolar(Math.sqrt(1 - s.firstWeight), s.relativePhase - (eb * t) / HBAR), boxState(b, width, x))
  return add(first, second)
}

/** The period of a two-level superposition’s density, h/|Eᵦ − Eₐ|, s. */
export function boxOscillationPeriod(levels: readonly [number, number], width: number, mass: number): number {
  if (levels[0] === levels[1]) throw new RangeError('A superposition needs two different levels.')
  return PLANCK / Math.abs(boxEnergy(levels[1], width, mass) - boxEnergy(levels[0], width, mass))
}

/**
 * ⟨x⟩(t) for a two-level superposition, exactly: L/2 plus an interference term
 * 2√(w(1 − w)) cos(ΔE t/ħ − φ) ∫ψₐ x ψᵦ dx, where the matrix element is zero
 * when a + b is even and −8abL/(π²(a² − b²)²) when a + b is odd.
 */
export function boxSuperpositionMeanPosition(s: BoxSuperposition, width: number, mass: number, t: number): number {
  assertSuperposition(s)
  const [a, b] = s.levels
  const element = (a + b) % 2 === 0 ? 0 : (-8 * a * b * width) / (Math.PI ** 2 * (a * a - b * b) ** 2)
  const omega = (boxEnergy(b, width, mass) - boxEnergy(a, width, mass)) / HBAR
  return width / 2 + 2 * Math.sqrt(s.firstWeight * (1 - s.firstWeight)) * Math.cos(omega * t - s.relativePhase) * element
}
