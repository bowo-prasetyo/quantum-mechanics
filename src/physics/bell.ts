/**
 * Pairs of spin-½ particles measured along axes in one plane: the Bell test
 * (docs/science/SCIENTIFIC_VALIDATION.md, "Benchmarks").
 *
 * The quantum source makes the singlet |ψ⁻⟩ = (|↑↓⟩ − |↓↑⟩)/√2. Alice measures
 * her particle along an axis at angle a from z and Bob his along b, with the
 * states of spin.ts; each outcome is +1 (up) or −1 (down). The Born rule on the
 * two-particle state gives the joint probabilities
 *
 *   P(same) = sin²((a − b)/2),   P(opposite) = cos²((a − b)/2),
 *
 * so the correlation, the average of the product of the outcomes, is
 * E(a, b) = −cos(a − b), and each side alone finds up with probability ½.
 *
 * The CHSH combination of four correlations,
 *
 *   S = E(a, b) − E(a, b′) + E(a′, b) + E(a′, b′),
 *
 * has |S| ≤ 2 in every local model, in which each particle carries its answers
 * with it, and |S| ≤ 2√2 in quantum mechanics (Tsirelson’s bound), reached by
 * the singlet at a = 0, a′ = 90°, b = 45°, b′ = 135°.
 *
 * Two local models are provided: a hidden direction λ, shared by the pair and
 * uniformly random, with each particle answering up if its analyser is within
 * 90° of λ (Bob’s answers reversed); and an answer card, four fixed answers,
 * one for each setting on each side.
 *
 * Angles are in radians.
 */

import { complex, mul, type Complex } from './complex'
import type { Ket } from './linear-algebra'
import { bornProbabilities } from './measurement'
import type { Random } from './random'
import { spinBasis } from './spin'

export type Sign = 1 | -1

/** The tensor product |α⟩ ⊗ |β⟩ of two single-particle kets, in the order (↑↑, ↑↓, ↓↑, ↓↓) for spins. */
export function tensor(alpha: Ket, beta: Ket): Ket {
  const out: Complex[] = []
  for (const x of alpha) for (const y of beta) out.push(mul(x, y))
  return out
}

/** The singlet (|↑↓⟩ − |↓↑⟩)/√2. */
export const SINGLET: Ket = [complex(0), complex(Math.SQRT1_2), complex(-Math.SQRT1_2), complex(0)]

/**
 * Joint Born probabilities for the singlet, measured along a by Alice and b by
 * Bob, from the two-particle kets: [P(+,+), P(+,−), P(−,+), P(−,−)].
 */
export function singletJointProbabilities(a: number, b: number): readonly [number, number, number, number] {
  const [upA, downA] = spinBasis(a)
  const [upB, downB] = spinBasis(b)
  const basis = [tensor(upA, upB), tensor(upA, downB), tensor(downA, upB), tensor(downA, downB)]
  const p = bornProbabilities(SINGLET, basis)
  return [p[0]!, p[1]!, p[2]!, p[3]!]
}

/** Closed form of the singlet’s correlation, E(a, b) = −cos(a − b). */
export function singletCorrelation(a: number, b: number): number {
  return -Math.cos(a - b)
}

/** The angle between two analyser directions, folded into [0, π]. */
export function angleBetween(a: number, b: number): number {
  const d = Math.abs(a - b) % (2 * Math.PI)
  return d > Math.PI ? 2 * Math.PI - d : d
}

/** The hidden-direction model’s outcome for an analyser at `angle`: up when it is within 90° of λ. */
export function hiddenDirectionOutcome(angle: number, lambda: number): Sign {
  return Math.cos(angle - lambda) >= 0 ? 1 : -1
}

/**
 * Exact correlation of the hidden-direction model with λ uniform on the
 * circle and Bob’s answer reversed: E(a, b) = −1 + 2θ/π, θ the angle between
 * the analysers. It agrees with the singlet at 0°, 90° and 180° and is a
 * straight line in between.
 */
export function hiddenDirectionCorrelation(a: number, b: number): number {
  return -1 + (2 * angleBetween(a, b)) / Math.PI
}

/** The four correlations in the order E(a, b), E(a, b′), E(a′, b), E(a′, b′). */
export type Correlations = readonly [number, number, number, number]

/** S = E(a, b) − E(a, b′) + E(a′, b) + E(a′, b′). */
export function chsh([ab, ab2, a2b, a2b2]: Correlations): number {
  return ab - ab2 + a2b + a2b2
}

/** The four correlations a model gives at Alice’s angles [a, a′] and Bob’s [b, b′]. */
export function correlationsAt(correlation: (a: number, b: number) => number, alice: readonly [number, number], bob: readonly [number, number]): Correlations {
  return [correlation(alice[0], bob[0]), correlation(alice[0], bob[1]), correlation(alice[1], bob[0]), correlation(alice[1], bob[1])]
}

/** The bound every local model obeys, |S| ≤ 2. */
export const LOCAL_BOUND = 2
/** Tsirelson’s bound for quantum correlations, |S| ≤ 2√2. */
export const TSIRELSON_BOUND = 2 * Math.SQRT2

/** An answer card: Alice’s answers for her settings a and a′, and Bob’s for b and b′. */
export interface AnswerCard {
  readonly alice: readonly [Sign, Sign]
  readonly bob: readonly [Sign, Sign]
}

/** The correlations of a card: each product of answers is ±1, whatever the angles. */
export function cardCorrelations(card: AnswerCard): Correlations {
  const [x, x2] = card.alice
  const [y, y2] = card.bob
  return [x * y, x * y2, x2 * y, x2 * y2]
}

/** Every one of the sixteen answer cards. */
export const ALL_CARDS: readonly AnswerCard[] = Array.from({ length: 16 }, (_, n) => {
  const bit = (k: number): Sign => ((n >> k) & 1 ? -1 : 1)
  return { alice: [bit(0), bit(1)], bob: [bit(2), bit(3)] }
})

/** A pair of outcomes, Alice’s then Bob’s. */
export type Outcomes = readonly [Sign, Sign]

/** Draw a singlet pair’s outcomes at angles a and b from the joint Born probabilities. */
export function sampleSinglet(a: number, b: number, random: Random): Outcomes {
  const p = singletJointProbabilities(a, b)
  let u = random.next()
  for (let k = 0; k < 3; k++) {
    if (u < p[k]!) return OUTCOMES[k]!
    u -= p[k]!
  }
  return OUTCOMES[3]!
}
const OUTCOMES: readonly Outcomes[] = [[1, 1], [1, -1], [-1, 1], [-1, -1]]

/** Draw a hidden-direction pair: λ uniform on the circle, Bob’s answer reversed. */
export function sampleHiddenDirection(a: number, b: number, random: Random): Outcomes {
  const lambda = 2 * Math.PI * random.next()
  return [hiddenDirectionOutcome(a, lambda), (-hiddenDirectionOutcome(b, lambda)) as Sign]
}
