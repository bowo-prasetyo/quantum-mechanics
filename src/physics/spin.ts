/**
 * Spin ½ measured along axes in one plane: the Stern–Gerlach benchmark
 * (docs/science/SCIENTIFIC_VALIDATION.md, "Benchmarks").
 *
 * An axis is given by its angle θ from the z axis, turning towards x. In the
 * basis {|↑z⟩, |↓z⟩} the states up and down along it are
 *
 *   |↑θ⟩ = cos(θ/2)|↑z⟩ + sin(θ/2)|↓z⟩,   |↓θ⟩ = −sin(θ/2)|↑z⟩ + cos(θ/2)|↓z⟩,
 *
 * the eigenstates, with eigenvalues +1 and −1, of the spin component along the
 * axis in units of ħ/2, σθ = cos θ σz + sin θ σx. For a spin prepared up along
 * θ₁, the Born rule gives up along θ₂ with probability cos²((θ₂ − θ₁)/2).
 *
 * Angles are in radians.
 */

import { complex, type Complex } from './complex'
import type { Ket, Operator } from './linear-algebra'

/** Up along the axis at angle θ from z. */
export function spinUp(theta: number): Ket {
  return [complex(Math.cos(theta / 2)), complex(Math.sin(theta / 2))]
}

/** Down along the axis at angle θ from z. */
export function spinDown(theta: number): Ket {
  return [complex(-Math.sin(theta / 2)), complex(Math.cos(theta / 2))]
}

/** The measurement basis of a Stern–Gerlach magnet along θ: up first, then down. */
export function spinBasis(theta: number): readonly [Ket, Ket] {
  return [spinUp(theta), spinDown(theta)]
}

const c = (re: number): Complex => complex(re)

/** σθ = cos θ σz + sin θ σx: the spin component along θ in units of ħ/2. */
export function spinComponent(theta: number): Operator {
  const cos = Math.cos(theta)
  const sin = Math.sin(theta)
  return [
    [c(cos), c(sin)],
    [c(sin), c(-cos)],
  ]
}

/**
 * Rotation of a spin by α about the y axis, exp(−iασy/2). It turns |↑θ⟩ into
 * |↑(θ+α)⟩; a full turn, α = 2π, gives −1 times the state, a global phase.
 */
export function rotationY(alpha: number): Operator {
  const cos = Math.cos(alpha / 2)
  const sin = Math.sin(alpha / 2)
  return [
    [c(cos), c(-sin)],
    [c(sin), c(cos)],
  ]
}

/** Closed form of the Born probability of up along θ₂ for a spin prepared up along θ₁. */
export function probabilityUp(prepared: number, measured: number): number {
  return Math.cos((measured - prepared) / 2) ** 2
}

/**
 * An unpolarised beam, as from an oven, is the mixture ρ = I/2: the
 * probability of up is ½ along every axis. Modelling it as an equal mixture
 * of up and down along any one axis gives the same statistics.
 */
export const UNPOLARISED_PROBABILITY_UP = 0.5
