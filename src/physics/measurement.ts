/**
 * Measurement in a finite-dimensional space: Born-rule probabilities and the
 * state after an outcome (safeguards 1, 2 and 4).
 *
 * A measurement is described by an orthonormal basis of the observable's
 * eigenstates. Outcome k has probability |⟨bₖ|ψ⟩|², and the state after it is
 * bₖ. That update is the projection postulate: the engine models it, and
 * nothing in the engine decides what it means physically.
 */

import { abs2 } from './complex'
import { inner, isNormalized, isOrthonormal, type Ket } from './linear-algebra'
import type { Random } from './random'
import { sampleOutcome } from './sampling'
import { CLOSED_FORM_TOLERANCE } from './tolerances'

/** Born probabilities |⟨bₖ|ψ⟩|² of each basis outcome, for a normalised ψ and a complete orthonormal basis. */
export function bornProbabilities(state: Ket, basis: readonly Ket[], tolerance = CLOSED_FORM_TOLERANCE): number[] {
  if (basis.length !== state.length) throw new RangeError(`A complete basis for this state needs ${state.length} vectors, not ${basis.length}.`)
  if (!isNormalized(state, tolerance)) throw new RangeError('Born probabilities need a normalised state.')
  if (!isOrthonormal(basis, tolerance)) throw new RangeError('A measurement basis must be orthonormal.')
  return basis.map((b) => abs2(inner(b, state)))
}

export interface MeasurementResult {
  /** Index of the basis vector observed. */
  readonly outcome: number
  /** The state after the measurement (projection postulate). */
  readonly after: Ket
}

/** One measurement, with its outcome drawn from the Born probabilities. */
export function measure(state: Ket, basis: readonly Ket[], random: Random): MeasurementResult {
  const outcome = sampleOutcome(bornProbabilities(state, basis), random)
  return { outcome, after: basis[outcome]! }
}
