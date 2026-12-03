/**
 * Predict, then evidence: the prediction model shared by every experiment.
 *
 * Each prediction has an `evidence` function: a pure function of the runs the
 * learner has made that says how far the evidence has got. The explanation is
 * revealed only when the evidence is decided, so learners compare their
 * prediction with what they saw rather than with what they were told.
 *
 * Quantum outcomes are random, so most evidence is statistical (vision
 * principle 12). A statistical prediction says how many events decide it,
 * usually from eventsToDistinguish() in the engine: the explanation unlocks only
 * when the run has that many, and until then the card says the sample is still
 * too small rather than calling the learner right or wrong. A deterministic
 * prediction (one run settles it) uses `observedWhen`.
 */

import type { Level } from '@/levels'

export interface PredictionOption {
  readonly id: string
  readonly label: string
}

/** The parts of a prediction a card displays. */
export interface PredictionText {
  readonly id: string
  readonly question: string
  /** What the learner must do in the experiment to test the prediction. */
  readonly task: string
  readonly options: readonly PredictionOption[]
  readonly correct: string
  /** Shown once the evidence is decided, whatever the learner predicted. */
  readonly explanation: string
}

/** How far the evidence for a prediction has got. */
export type EvidenceStatus =
  /** Nothing relevant has been run yet. */
  | { readonly kind: 'none' }
  /** Relevant events are coming in, but too few to tell the options apart. */
  | { readonly kind: 'collecting'; readonly events: number; readonly required: number }
  /** The evidence decides between the options: the explanation may be shown. */
  | { readonly kind: 'decided' }

export interface Prediction<Run> extends PredictionText {
  /** Lowest level at which the prompt is shown. */
  readonly minLevel: Level
  readonly evidence: (runs: readonly Run[]) => EvidenceStatus
  /**
   * Optional nudge for a near miss: given the runs so far, what to do
   * differently when the learner is trying but is not yet collecting the
   * evidence that decides the prediction. Returns null when there is nothing to say.
   */
  readonly hint?: (runs: readonly Run[]) => string | null
}

/** Evidence for a deterministic prediction: decided as soon as one run tests it. */
export function observedWhen<Run>(test: (runs: readonly Run[]) => boolean): (runs: readonly Run[]) => EvidenceStatus {
  return (runs) => (test(runs) ? { kind: 'decided' } : { kind: 'none' })
}

/**
 * Evidence for a statistical prediction: decided once `count(runs)` relevant
 * events reach `required`. `required` is a whole number of at least one.
 */
export function decidedAfter<Run>(required: number, count: (runs: readonly Run[]) => number): (runs: readonly Run[]) => EvidenceStatus {
  if (!Number.isInteger(required) || required < 1) throw new RangeError('A statistical prediction needs a positive whole number of events.')
  return (runs) => {
    const events = count(runs)
    if (events >= required) return { kind: 'decided' }
    return events > 0 ? { kind: 'collecting', events, required } : { kind: 'none' }
  }
}
