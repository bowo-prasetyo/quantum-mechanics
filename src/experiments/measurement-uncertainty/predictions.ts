import { eventsToDecideDistributions } from '@/physics'
import { decidedAfter, decidedWhenAll, type Prediction } from '@/experiments/prediction'
import { exactSpread, probabilityBetween, resultsAt, sameSetting, type MeasurementRun, type Quantity, type Setting } from './model'

/** A sample a prediction needs: a prepared state and the quantity measured. Widths lie on the slider’s steps. */
export interface Sample extends Setting {
  readonly quantity: Quantity
}

export const SAMPLES = {
  repeat: [{ packets: 'one', width: 1, quantity: 'position' }],
  tradeoff: [{ packets: 'one', width: 0.5, quantity: 'momentum' }, { packets: 'one', width: 2, quantity: 'momentum' }],
  expectation: [{ packets: 'two', width: 0.5, quantity: 'position' }],
  product: [{ packets: 'two', width: 0.5, quantity: 'momentum' }, { packets: 'one', width: 0.5, quantity: 'momentum' }],
  fringes: [{ packets: 'two', width: 0.5, quantity: 'momentum' }],
} as const satisfies Record<string, readonly Sample[]>

export type PredictionId = keyof typeof SAMPLES

/**
 * The fewest results that decide any prediction, in each sample it needs.
 * Thirty results pin a spread down: a sample standard deviation from 30
 * Gaussian results is typically within 1/√(2 × 29) ≈ 13 % of the exact one,
 * so a factor of four or six between spreads is unmistakable. Thirty also
 * rule out the options no fraction describes: two results already differ
 * (“the same result every time”), and 30 results from two equal packets all
 * on one side has probability 2 × 0.5³⁰ ≈ 2 × 10⁻⁹. predictions.test.ts
 * checks every prediction by seeded simulation.
 */
export const MIN_RESULTS = 30

/**
 * Predictions about where results land compare the fraction of results in
 * each of a few regions. A region is a range of |value|: nm for position,
 * eV/c for momentum; what is left over is a last region of its own.
 */
export const REGIONS: Partial<Record<PredictionId, readonly (readonly [number, number])[]>> = {
  // Within 2 nm of the centre: two widths of the 1 nm packet.
  repeat: [[0, 2]],
  // Within 1 nm of the expectation value, 0.
  expectation: [[0, 1]],
  // The centre, and a window 60 eV/c wide around the first momentum zero, πħc/2a ≈ 103 eV/c.
  fringes: [[0, 50], [73.3, 133.3]],
}

/** The region a result falls in: the index of its range, or the number of ranges when it is in none. */
export function regionOf(ranges: readonly (readonly [number, number])[], value: number): number {
  const index = ranges.findIndex(([lo, hi]) => Math.abs(value) >= lo && Math.abs(value) < hi)
  return index < 0 ? ranges.length : index
}

/** Exact probability of each region for a state: both signs of each range, then the rest. */
function regionProbabilities(setting: Setting, quantity: Quantity, ranges: readonly (readonly [number, number])[]): number[] {
  const inside = ranges.map(([lo, hi]) => 2 * probabilityBetween(setting, quantity, lo, hi))
  return [...inside, 1 - inside.reduce((s, p) => s + p, 0)]
}

const twoPacketPositionSpread = exactSpread({ packets: 'two', width: 0.5 }, 'position')

/**
 * Region probabilities for each option of a prediction about where results
 * land; `null` marks an option ruled out by MIN_RESULTS rather than by a
 * fraction. The correct option’s are the model’s. A wrong option’s are the
 * distribution it describes:
 * - repeat, even: uniform over ±10 nm, so 4 nm of 20 lie within 2 nm of 0.
 * - expectation, mostly: “most results near 0”, taken as a bell with about two thirds within 1 nm.
 * - fringes, smooth: one packet of the same width.
 * - fringes, narrow: one packet as wide as the two packets’ position spread, whose momentum spread is six times smaller.
 */
export const OPTION_REGIONS: Partial<Record<PredictionId, Record<string, readonly number[] | null>>> = {
  repeat: {
    spread: regionProbabilities(SAMPLES.repeat[0], 'position', REGIONS.repeat!),
    same: null,
    even: [0.2, 0.8],
  },
  expectation: {
    rarely: regionProbabilities(SAMPLES.expectation[0], 'position', REGIONS.expectation!),
    mostly: [0.68, 0.32],
    side: null,
  },
  fringes: {
    bands: regionProbabilities(SAMPLES.fringes[0], 'momentum', REGIONS.fringes!),
    smooth: regionProbabilities({ packets: 'one', width: 0.5 }, 'momentum', REGIONS.fringes!),
    narrow: regionProbabilities({ packets: 'one', width: twoPacketPositionSpread }, 'momentum', REGIONS.fringes!),
  },
}

/**
 * Predictions about how wide the results spread compare the ratio of two
 * sample spreads, first sample over second, with the ratio each option claims.
 */
export const OPTION_RATIOS: Partial<Record<PredictionId, Record<string, number>>> = {
  // σ_p(0.5 nm)/σ_p(2 nm) = 4 exactly; the wrong options claim the same spread, or the reverse.
  tradeoff: { narrow: 4, same: 1, wide: 1 / 4 },
  // Two packets’ momentum spread over one packet’s: 1 to within 10⁻⁶; the wrong options claim a sixfold change either way.
  product: { same: 1, smaller: 0.5 / twoPacketPositionSpread, larger: twoPacketPositionSpread / 0.5 },
}

export const CORRECT: Record<PredictionId, string> = { repeat: 'spread', tradeoff: 'narrow', expectation: 'rarely', product: 'same', fringes: 'bands' }

/**
 * Results that decide a prediction, in each of its samples: enough to tell
 * the correct region probabilities from every wrong option’s
 * (eventsToDecideDistributions: more likely under the correct option than under every wrong one in at least 95 % of samples), and never fewer than MIN_RESULTS.
 */
function required(id: PredictionId): number {
  const options = OPTION_REGIONS[id]
  if (!options) return MIN_RESULTS
  const right = options[CORRECT[id]]!
  const wrong = Object.entries(options).filter(([key, q]) => key !== CORRECT[id] && q !== null).map(([, q]) => q!)
  return Math.max(MIN_RESULTS, eventsToDecideDistributions(right, wrong))
}

export const REQUIRED = Object.fromEntries((Object.keys(SAMPLES) as PredictionId[]).map((id) => [id, required(id)])) as Record<PredictionId, number>

/**
 * The predictions the model's values for a state bear on: those with a sample
 * of that state, and of that quantity when one is given (a distribution is of
 * one quantity; the spreads and their product are of both).
 */
export function modelBearsOn(setting: Setting, quantity?: Quantity): PredictionId[] {
  return (Object.keys(SAMPLES) as PredictionId[]).filter((id) => (SAMPLES[id] as readonly Sample[]).some((s) => sameSetting(s, setting) && (quantity === undefined || s.quantity === quantity)))
}

/** Results of one of a prediction’s samples. */
export const resultsFor = (runs: readonly MeasurementRun[], sample: Sample) => resultsAt(runs, sample, sample.quantity)

const matches = (run: MeasurementRun, sample: Sample) => run.quantity === sample.quantity && sameSetting(run, sample)
/** True when the learner has measured, but not yet any sample this prediction asks for. */
function needsHint(runs: readonly MeasurementRun[], id: PredictionId): boolean {
  const samples: readonly Sample[] = SAMPLES[id]
  return runs.length > 0 && !runs.some((run) => samples.some((sample) => matches(run, sample)))
}

function evidenceFor(id: PredictionId) {
  const samples: readonly Sample[] = SAMPLES[id]
  if (samples.length === 1) return decidedAfter<MeasurementRun>(REQUIRED[id], (runs) => resultsFor(runs, samples[0]!).length)
  return decidedWhenAll<MeasurementRun>((runs) => samples.map((sample) => ({ events: resultsFor(runs, sample).length, required: REQUIRED[id] })))
}

export const PREDICTIONS: readonly Prediction<MeasurementRun>[] = [
  {
    id: 'repeat',
    minLevel: 'beginner',
    question: 'Many particles are prepared in exactly the same way: one packet, 1 nm wide, centred at 0. The position of each is measured once. What will the results be?',
    task: 'Choose one packet, set the width to 1 nm, measure position, and measure particles until the evidence decides.',
    options: [
      { id: 'spread', label: 'Different results each time, scattered around 0, most of them within about 1 nm of it' },
      { id: 'same', label: 'The same result every time: the particles were prepared identically, so they are all in the same place' },
      { id: 'even', label: 'Results spread evenly across the whole range: a quantum particle could be anywhere' },
    ],
    correct: CORRECT.repeat,
    explanation: 'The results differ from particle to particle, though every particle was prepared in the same state, and they cluster around 0: about two thirds land within 1 nm of it. Identical preparation fixes the probabilities, not the outcomes. The Born rule gives the probability density of finding the particle at x as |ψ(x)|², and the histogram of many results approaches it. The spread of the results, σ_x, belongs to the state: it is the same for every batch, however precisely each position is measured.',
    evidence: evidenceFor('repeat'),
    hint: (runs) => (needsHint(runs, 'repeat') ? 'Choose one packet, set the width to 1 nm and measure position to test this prediction.' : null),
  },
  {
    id: 'tradeoff',
    minLevel: 'beginner',
    question: 'Now measure momentum instead. Compare a narrow packet, 0.5 nm wide, with a wide one, 2 nm wide. Which gives the wider spread of momentum results?',
    task: 'Choose one packet and measure momentum, first with the width at 0.5 nm, then at 2 nm, until the evidence decides for both.',
    options: [
      { id: 'narrow', label: 'The narrow packet: its momentum results spread about four times wider' },
      { id: 'same', label: 'Neither: the width of a packet says where the particle is, not how it moves' },
      { id: 'wide', label: 'The wide packet: a particle with more room has more ways to move' },
    ],
    correct: CORRECT.tradeoff,
    explanation: 'The narrow packet’s momentum results spread about four times wider than the wide packet’s. Making the position spread four times smaller makes the momentum spread four times larger: for one Gaussian packet σ_x σ_p = ħ/2, the least the uncertainty relation allows. No particle here had its position measured, so no measurement disturbed its momentum. The trade-off belongs to the state that was prepared, not to clumsy instruments.',
    evidence: evidenceFor('tradeoff'),
    hint: (runs) => (needsHint(runs, 'tradeoff') ? 'Choose one packet and measure momentum, with the width at 0.5 nm and at 2 nm, to test this prediction.' : null),
  },
  {
    id: 'expectation',
    minLevel: 'beginner',
    question: 'Prepare each particle in two packets at once, each 0.5 nm wide, centred at −3 nm and +3 nm. The expectation value of position, the average over many measurements, is 0. How often does a single measurement find the particle within 1 nm of 0?',
    task: 'Choose two packets, set the width to 0.5 nm, measure position, and measure particles until the evidence decides.',
    options: [
      { id: 'rarely', label: 'Almost never: the results land near −3 nm or +3 nm, and their average is close to 0' },
      { id: 'mostly', label: 'Most of the time: the expectation value is the result to expect' },
      { id: 'side', label: 'Never: identically prepared particles are all found in the same packet, on one side' },
    ],
    correct: CORRECT.expectation,
    explanation: 'Almost no result lands near 0. The results split about half and half between the two sides, at random, and their average approaches 0 as more come in. The expectation value ⟨x⟩ = ∫ x |ψ(x)|² dx is the mean of many results, not a prediction of any single one, and it can lie where a result is almost never found.',
    evidence: evidenceFor('expectation'),
    hint: (runs) => (needsHint(runs, 'expectation') ? 'Choose two packets, set the width to 0.5 nm and measure position to test this prediction.' : null),
  },
  {
    id: 'product',
    minLevel: 'intermediate',
    question: 'Two packets, each 0.5 nm wide, at ±3 nm, have a position spread about six times one packet’s. Compared with one packet 0.5 nm wide, how widely do their momentum results spread?',
    task: 'Measure momentum with the width at 0.5 nm, once with one packet and once with two, until the evidence decides for both.',
    options: [
      { id: 'same', label: 'About as widely: σ_x σ_p is then about six times ħ/2' },
      { id: 'smaller', label: 'About six times less widely, so that σ_x σ_p stays at ħ/2' },
      { id: 'larger', label: 'About six times more widely: a particle that is less well located is less certain in every way' },
    ],
    correct: CORRECT.product,
    explanation: 'The momentum results spread about as widely as one packet’s, so σ_x σ_p is about six times ħ/2. The uncertainty relation σ_x σ_p ≥ ħ/2 is a lower bound, not an equality: one Gaussian packet reaches it, and most states lie above it. A large position spread allows a small momentum spread but does not force one. Here each packet’s width sets the momentum spread, and the separation adds fine structure instead.',
    evidence: evidenceFor('product'),
    hint: (runs) => (needsHint(runs, 'product') ? 'Set the width to 0.5 nm and measure momentum, with one packet and with two, to test this prediction.' : null),
  },
  {
    id: 'fringes',
    minLevel: 'advanced',
    question: 'Look at the shape of the momentum results for two packets 0.5 nm wide at ±3 nm. How does it compare with one packet’s?',
    task: 'Choose two packets, set the width to 0.5 nm, measure momentum, and measure particles until the evidence decides.',
    options: [
      { id: 'bands', label: 'The same overall width, cut into bright and dark bands' },
      { id: 'smooth', label: 'The same smooth bell as one packet: each packet has the same momentum distribution' },
      { id: 'narrow', label: 'A smooth bell about six times narrower, to match the wider position spread' },
    ],
    correct: CORRECT.fringes,
    explanation: 'The results keep one packet’s overall width but fall in bands: almost none land near ±103 eV/c, and the centre is twice as dense. The momentum amplitudes of the two packets interfere, φ(p) ∝ G(p) cos(pa/ħ), which is zero where pa/ħ = π/2 + nπ; for a = 3 nm the first zero is at p = πħ/(2a) ≈ 103 eV/c, and the zeros are πħ/a ≈ 207 eV/c apart. It is the double slit in momentum: two separated sources in position give fringes in momentum, spaced by their separation.',
    evidence: evidenceFor('fringes'),
    hint: (runs) => (needsHint(runs, 'fringes') ? 'Choose two packets, set the width to 0.5 nm and measure momentum to test this prediction.' : null),
  },
]
