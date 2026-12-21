import { eventsToDistinguish } from '@/physics'
import { decidedAfter, type Prediction } from '@/experiments/prediction'

/** Outcome of one event: 0 is up, 1 is down (the order of the measurement basis). */
export type Outcome = 0 | 1

/** One press of a Run button: a batch of events, all at one setting. */
export interface MeasurementRun {
  /** Probability of up for every event in the batch. */
  readonly p: number
  readonly outcomes: readonly Outcome[]
}

/** The settings the predictions ask for. They lie on the slider’s 0.05 steps. */
export const SETTINGS = { pattern: 0.5, frequency: 0.7, amplitude: 0.2 } as const

const sameSetting = (a: number, b: number) => Math.abs(a - b) < 1e-9

/** Events recorded at setting p, over every batch. */
export function eventsAt(runs: readonly MeasurementRun[], p: number): number {
  return runs.reduce((total, run) => total + (sameSetting(run.p, p) ? run.outcomes.length : 0), 0)
}

/** Events recorded at any other setting than p. */
function eventsElsewhere(runs: readonly MeasurementRun[], p: number): number {
  return runs.reduce((total, run) => total + (sameSetting(run.p, p) ? 0 : run.outcomes.length), 0)
}

/**
 * How many events decide each prediction.
 *
 * - pattern: 20 events. A strictly alternating or a sorted sequence of 20
 *   events at P = 0.5 has probability 2 × 0.5²⁰ ≈ 2 × 10⁻⁶ under the model, so
 *   20 events tell “random order” from both wrong options.
 * - frequency: eventsToDistinguish(0.7, 0.5), the exact binomial count from
 *   which a sample tells 0.7 from 0.5 in at least 95 % of samples, whichever is
 *   true. Telling 0.7 from the nearest wrong option, 0.5, needs the most events; “always up” is ruled out by the first down.
 * - amplitude: eventsToDistinguish(0.2, √0.2). The wrong option takes the
 *   amplitude, √0.2 ≈ 0.447, for the probability.
 */
export const REQUIRED = {
  pattern: 20,
  frequency: eventsToDistinguish(SETTINGS.frequency, 0.5),
  amplitude: eventsToDistinguish(SETTINGS.amplitude, Math.sqrt(SETTINGS.amplitude)),
} as const

export const PREDICTIONS: readonly Prediction<MeasurementRun>[] = [
  {
    id: 'pattern',
    minLevel: 'beginner',
    question: 'With P(up) set to 0.50, what will the order of the outcomes look like?',
    task: 'Set P(up) to 0.50 and run at least 20 events. Look at the strip of latest outcomes.',
    options: [
      { id: 'random', label: 'No pattern: ups and downs come in an unpredictable order, with some runs of the same outcome' },
      { id: 'alternate', label: 'Up, down, up, down: it alternates so the two stay even' },
      { id: 'sorted', label: 'A block of ups, then a block of downs' },
    ],
    correct: 'random',
    explanation: 'Each event is independent: the model gives the probability of up for every event, but nothing about the previous outcome changes the next one. So the order shows no pattern, and runs of three or four of the same outcome are common. Nothing keeps the counts even in the short term; they even out only as a fraction, over many events.',
    evidence: decidedAfter(REQUIRED.pattern, (runs) => eventsAt(runs, SETTINGS.pattern)),
    hint: (runs) => (eventsAt(runs, SETTINGS.pattern) === 0 && eventsElsewhere(runs, SETTINGS.pattern) > 0 ? 'Set P(up) to 0.50 to test this prediction.' : null),
  },
  {
    id: 'frequency',
    minLevel: 'beginner',
    question: 'With P(up) set to 0.70, what fraction of many events will be up?',
    task: 'Set P(up) to 0.70 and keep running events until the evidence decides.',
    options: [
      { id: 'near', label: 'Close to 0.70, but not exactly, and closer the more events you run' },
      { id: 'half', label: 'About 0.50: each event is either up or down, so half and half' },
      { id: 'always', label: 'Always up, because up is the more likely outcome' },
    ],
    correct: 'near',
    explanation: 'P(up) is the probability of up in each event, so the fraction of ups settles near 0.70. It is almost never exactly 0.70: a fresh sample gives a slightly different fraction, and the typical gap shrinks like 1/√N as the number of events N grows. The more likely outcome is not certain, so downs keep appearing about 30 % of the time.',
    evidence: decidedAfter(REQUIRED.frequency, (runs) => eventsAt(runs, SETTINGS.frequency)),
    hint: (runs) => (eventsAt(runs, SETTINGS.frequency) === 0 && eventsElsewhere(runs, SETTINGS.frequency) > 0 ? 'Set P(up) to 0.70 to test this prediction.' : null),
  },
  {
    id: 'amplitude',
    minLevel: 'intermediate',
    question: 'With P(up) set to 0.20, the state is √0.2 |up⟩ + √0.8 |down⟩. What fraction of many events will be up?',
    task: 'Set P(up) to 0.20 and keep running events until the evidence decides.',
    options: [
      { id: 'square', label: 'About 0.20: the square of the amplitude √0.2' },
      { id: 'amplitude', label: 'About 0.45: the amplitude √0.2 itself' },
      { id: 'other', label: 'About 0.80: the larger amplitude belongs to down, so it wins' },
    ],
    correct: 'square',
    explanation: 'The Born rule gives the probability as the squared magnitude of the amplitude: |√0.2|² = 0.2. The amplitude itself, about 0.447, is not a probability; the two amplitudes’ squares, not the amplitudes, add up to 1.',
    evidence: decidedAfter(REQUIRED.amplitude, (runs) => eventsAt(runs, SETTINGS.amplitude)),
    hint: (runs) => (eventsAt(runs, SETTINGS.amplitude) === 0 && eventsElsewhere(runs, SETTINGS.amplitude) > 0 ? 'Set P(up) to 0.20 to test this prediction.' : null),
  },
]
