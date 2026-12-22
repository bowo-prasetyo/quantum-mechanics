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
 * usually from eventsToTellApart() in the engine: the explanation unlocks only
 * when the run has that many, and until then the card says the sample is still
 * too small rather than calling the learner right or wrong. A deterministic
 * prediction (one run settles it) uses `observedWhen`.
 */

import { atLeast, type Level } from '@/levels'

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
  /**
   * The evidence decides between the options: the explanation may be shown.
   * `random` marks a decision made by a random sample of the declared size,
   * which points to the correct option in at least 95 % of samples, not in
   * every one; the card says so, rather than presenting the answer as what
   * the learner's own sample must have shown.
   */
  | { readonly kind: 'decided'; readonly random?: true }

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
 * events reach `required`. `required` is a whole number of at least one. The
 * events are random unless `random` is false, as for a count of the learner's
 * own deterministic trials.
 */
export function decidedAfter<Run>(required: number, count: (runs: readonly Run[]) => number, { random = true }: { random?: boolean } = {}): (runs: readonly Run[]) => EvidenceStatus {
  if (!Number.isInteger(required) || required < 1) throw new RangeError('A statistical prediction needs a positive whole number of events.')
  return (runs) => {
    const events = count(runs)
    if (events >= required) return random ? DECIDED_BY_SAMPLE : { kind: 'decided' }
    return events > 0 ? { kind: 'collecting', events, required } : { kind: 'none' }
  }
}

/** The status of a prediction decided by random samples of the declared size. */
export const DECIDED_BY_SAMPLE: EvidenceStatus = { kind: 'decided', random: true }

/** One sample a statistical prediction needs: the events it has and the events that decide it. */
export interface EvidenceTally {
  readonly events: number
  readonly required: number
}

function checkTally(tally: EvidenceTally): void {
  if (!Number.isInteger(tally.required) || tally.required < 1) throw new RangeError('A statistical prediction needs a positive whole number of events.')
}

/**
 * Evidence that needs several samples, such as one at each of two settings:
 * decided once every tally reaches its required number. Progress counts only
 * the events that still help, so extra events at one setting cannot stand in
 * for missing events at the other.
 */
export function decidedWhenAll<Run>(tallies: (runs: readonly Run[]) => readonly EvidenceTally[]): (runs: readonly Run[]) => EvidenceStatus {
  return (runs) => {
    const all = tallies(runs)
    all.forEach(checkTally)
    if (all.every((t) => t.events >= t.required)) return DECIDED_BY_SAMPLE
    const events = all.reduce((sum, t) => sum + Math.min(t.events, t.required), 0)
    const required = all.reduce((sum, t) => sum + t.required, 0)
    return events > 0 ? { kind: 'collecting', events, required } : { kind: 'none' }
  }
}

/**
 * Evidence that any one of several samples can decide on its own, such as a
 * sample at whichever setup the learner chooses, where each setup needs its
 * own number of events. Decided when one tally reaches its number; until then
 * the card shows the tally closest to deciding.
 */
export function decidedByAny<Run>(tallies: (runs: readonly Run[]) => readonly EvidenceTally[]): (runs: readonly Run[]) => EvidenceStatus {
  return (runs) => {
    const all = tallies(runs).filter((t) => t.events > 0)
    all.forEach(checkTally)
    if (all.some((t) => t.events >= t.required)) return DECIDED_BY_SAMPLE
    if (!all.length) return { kind: 'none' }
    const best = all.reduce((a, b) => (b.events / b.required > a.events / a.required ? b : a))
    return { kind: 'collecting', events: best.events, required: best.required }
  }
}

/**
 * Model values wait for the evidence (CLAUDE.md): beside a simulated sample, a
 * model value that bears on a prediction stays hidden while that prediction is
 * open. Open means shown at the learner's level and not yet decided; a
 * prediction above the level is not asked, so a model value it bears on shows.
 */
export function openPredictions<Run>(predictions: readonly Prediction<Run>[], runs: readonly Run[], level: Level): ReadonlySet<string> {
  return new Set(predictions.filter((p) => atLeast(level, p.minLevel) && p.evidence(runs).kind !== 'decided').map((p) => p.id))
}

/** Whether a model value may be shown: none of the predictions it bears on is open. */
export function modelMayShow(open: ReadonlySet<string>, bearsOn: readonly string[]): boolean {
  return bearsOn.every((id) => !open.has(id))
}
