import { Z_POWER_95, eventsToDecide, type Correlations } from '@/physics'
import { decidedAfter, decidedWhenAll, observedWhen, type Prediction } from '@/experiments/prediction'
import { BEST_ANGLES, COMBINATIONS, DEFAULT_CARD, cardToText, isRun, modelCorrelations, sameSetup, tally, type Look, type Pair, type PairRun, type Source } from './model'

/**
 * The fewest pairs that decide a prediction about single outcomes. For
 * “always opposite” at equal angles, the wrong option “no relation” is ruled
 * out by a run of opposite outcomes: twenty from a fair coin has probability
 * 0.5²⁰ ≈ 10⁻⁶. “Always the same” is ruled out by the first pair.
 */
export const MIN_PAIRS = 20

/**
 * A margin on the count of pairs for the predictions about S. The count is
 * designed so that a sample is closer to the correct value of |S| than to
 * every wrong one in about 95 % of samples; predictions.test.ts checks, by
 * 400 seeded samples each, that with this margin it is in at least 95 %.
 */
export const S_MARGIN = 1.25

/**
 * Pairs needed for each combination of settings so that a measured S lands
 * nearer the true value than a wrong one: each correlation from n pairs has
 * variance (1 − E²)/n, so S has variance Σ(1 − E²)/n, and one-sided 95 %
 * confidence needs 1.645 standard deviations within half the gap.
 */
export function pairsPerCombination(correlations: Correlations, trueS: number, wrongS: readonly number[]): number {
  const variance = correlations.reduce((sum, e) => sum + (1 - e * e), 0)
  const gap = Math.min(...wrongS.map((w) => Math.abs(Math.abs(trueS) - w)))
  return Math.ceil(S_MARGIN * variance * ((2 * Z_POWER_95) / gap) ** 2)
}

/** The value of |S| each option of the two predictions about S claims. */
export const S_OPTIONS = {
  chsh: { above: 2 * Math.SQRT2, two: 2, four: 4 },
  direction: { two: 2, same: 2 * Math.SQRT2, zero: 0 },
} as const

const entangledBest = modelCorrelations('entangled', BEST_ANGLES, DEFAULT_CARD)
const directionBest = modelCorrelations('direction', BEST_ANGLES, DEFAULT_CARD)
export const REQUIRED_PER_COMBINATION = {
  chsh: pairsPerCombination(entangledBest, S_OPTIONS.chsh.above, [S_OPTIONS.chsh.two, S_OPTIONS.chsh.four]),
  direction: pairsPerCombination(directionBest, S_OPTIONS.direction.two, [S_OPTIONS.direction.same, S_OPTIONS.direction.zero]),
} as const

/**
 * The predictions the model's correlations and score bear on, for a source and
 * its settings. For entangled pairs the score bears on the score prediction,
 * and a correlation at equal angles, E = −1, on the prediction about them;
 * the hidden direction's score bears on its own prediction, and an answer
 * card's, always |S| = 2, on the card prediction.
 */
export function modelBearsOn(source: Source, angles: { readonly alice: readonly number[]; readonly bob: readonly number[] }): string[] {
  if (source === 'direction') return ['direction']
  if (source === 'cards') return ['cards']
  const equal = angles.alice.some((a) => angles.bob.includes(a))
  return equal ? ['chsh', 'same-angle'] : ['chsh']
}

/** The settings the prediction on single outcomes asks for: Alice at 0°, Bob at 45°. */
export const ALONE = { alice: 0, bob: 45 } as const
/** The fraction of Alice’s results that each option claims are up. */
export const ALONE_FRACTIONS = { half: 0.5, toward: Math.cos(Math.PI / 8) ** 2, away: Math.sin(Math.PI / 8) ** 2 } as const
/**
 * Pairs that decide it: the wrong options lie on both sides of ½, 0.354 away,
 * so the observed fraction must land nearer ½ than either of them. By the
 * exact binomial distribution (eventsToDecide), from 33 pairs on it does so in
 * at least 95 % of samples; the normal approximation's 31 pairs fall short,
 * at 93 %.
 */
export const REQUIRED_ALONE = Math.max(MIN_PAIRS, eventsToDecide(ALONE_FRACTIONS.half, [ALONE_FRACTIONS.toward, ALONE_FRACTIONS.away]))

/** How many different answer cards, each with all four combinations of settings measured, decide the card prediction. */
export const CARDS_TO_TRY = 2

const angleOf = (run: PairRun, side: 'alice' | 'bob', pick: 0 | 1) => run.angles[side][pick]
const pairsWhere = (runs: readonly PairRun[], source: Source, test: (run: PairRun, pair: Pair) => boolean) =>
  runs.reduce((sum, run) => sum + (run.source === source ? run.pairs.filter((pair) => test(run, pair)).length : 0), 0)

/** Entangled pairs whose two analysers were at the same angle. */
export const pairsAtEqualAngles = (runs: readonly PairRun[]) => pairsWhere(runs, 'entangled', (run, p) => angleOf(run, 'alice', p.alice) === angleOf(run, 'bob', p.bob))
/** Entangled pairs with Alice at 0° and Bob at 45°. */
export const pairsAlone = (runs: readonly PairRun[]) => pairsWhere(runs, 'entangled', (run, p) => angleOf(run, 'alice', p.alice) === ALONE.alice && angleOf(run, 'bob', p.bob) === ALONE.bob)

/** Pairs in each combination of settings, for one source at the best angles. */
function combinationsAtBest(runs: readonly PairRun[], source: 'entangled' | 'direction'): readonly number[] {
  const setup = { source, angles: BEST_ANGLES, card: DEFAULT_CARD }
  const pairs = runs.filter((run) => sameSetup(run, setup)).flatMap((run) => run.pairs)
  return tally(pairs).map((t) => t.pairs)
}

/** Different answer cards tried with every combination of settings measured. */
export function cardsTried(runs: readonly PairRun[]): number {
  const complete = new Set<string>()
  const byCard = new Map<string, Pair[]>()
  for (const run of runs.filter((r) => r.source === 'cards')) {
    const key = cardToText(run.card)
    byCard.set(key, [...(byCard.get(key) ?? []), ...run.pairs])
  }
  for (const [key, pairs] of byCard) if (COMBINATIONS.every(([i, j]) => pairs.some((p) => p.alice === i && p.bob === j))) complete.add(key)
  return complete.size
}

const sent = (runs: readonly PairRun[]) => runs.some((run) => run.pairs.length > 0)
const atBest = (runs: readonly PairRun[], source: Source) => runs.some((run) => run.source === source && run.pairs.length > 0 && sameSetup(run, { source, angles: BEST_ANGLES, card: DEFAULT_CARD }))
const usedSource = (runs: readonly PairRun[], source: Source) => runs.some((run) => run.source === source && run.pairs.length > 0)

const SIMULATION: readonly Prediction<PairRun>[] = [
  {
    id: 'same-angle',
    minLevel: 'beginner',
    question: 'A source sends pairs of particles in opposite directions, one to Alice and one to Bob, who each measure the spin of theirs with an analyser like a Stern–Gerlach magnet. When their two analysers point the same way, how do their results compare?',
    task: 'Choose entangled pairs, set one of Bob’s angles equal to one of Alice’s, and send pairs until the evidence decides.',
    options: [
      { id: 'opposite', label: 'Always opposite: when Alice finds up, Bob finds down' },
      { id: 'random', label: 'No relation: as often the same as opposite' },
      { id: 'same', label: 'Always the same: both up or both down' },
    ],
    correct: 'opposite',
    explanation: 'Every pair gives opposite results, though each result on its own is up or down at random. So far this is easy to explain without anything quantum: the source could give the two particles opposite spins, or opposite instructions, when it makes them. The Bell test asks whether such instructions, fixed in advance, can also explain what happens when the analysers point different ways.',
    evidence: decidedAfter(MIN_PAIRS, pairsAtEqualAngles),
    hint: (runs) => (sent(runs) && pairsAtEqualAngles(runs) === 0 ? 'Choose entangled pairs and set one of Bob’s angles equal to one of Alice’s to test this prediction.' : null),
  },
  {
    id: 'chsh',
    minLevel: 'beginner',
    question: 'The score S combines how strongly the results agree at four combinations of settings. If each pair carries instructions fixed in advance, S can never be larger than 2. For entangled pairs, with Alice at 0° and 90° and Bob at 45° and 135°, what size do you expect S to be?',
    task: 'Choose entangled pairs with Alice’s angles at 0° and 90° and Bob’s at 45° and 135°, and send pairs until the evidence decides.',
    options: [
      { id: 'above', label: 'About 2.8: above the limit for instructions fixed in advance' },
      { id: 'two', label: 'At most 2: the particles must have carried their answers with them' },
      { id: 'four', label: '4, the largest possible: the pairs are perfectly correlated' },
    ],
    correct: 'above',
    explanation: 'The measured |S| comes out near 2.8, well above 2, and the gap grows clearer as more pairs arrive. Quantum mechanics predicts 2√2 ≈ 2.83 at these angles, the largest value it allows. No source that hands each particle its answers in advance, however cleverly, can score more than 2 once every pair is counted, so these correlations cannot come from instructions fixed when the pair was made and carried apart. This is what Bell showed in 1964.',
    evidence: decidedWhenAll((runs) => combinationsAtBest(runs, 'entangled').map((events) => ({ events, required: REQUIRED_PER_COMBINATION.chsh }))),
    hint: (runs) => (sent(runs) && !atBest(runs, 'entangled') ? 'Choose entangled pairs with Alice at 0° and 90° and Bob at 45° and 135° to test this prediction.' : null),
  },
  {
    id: 'alone',
    minLevel: 'intermediate',
    question: 'Alice’s analyser is at 0° and Bob’s at 45°. Looking only at Alice’s results, what fraction of them are up?',
    task: 'Choose entangled pairs with one of Alice’s angles at 0° and one of Bob’s at 45°, and send pairs until the evidence decides. Read Alice’s fraction of up at that combination.',
    options: [
      { id: 'half', label: 'About half: Alice cannot tell what Bob is doing' },
      { id: 'toward', label: 'About 85 %: Bob’s measurement turns Alice’s particle towards his analyser, cos²(22.5°)' },
      { id: 'away', label: 'About 15 %: Bob’s measurement sets Alice’s particle against his analyser, sin²(22.5°)' },
    ],
    correct: 'half',
    explanation: 'Alice finds up in about half of the pairs, at this combination of angles and at every other one. Whatever Bob chooses, her results alone look like fair coin tosses. The correlations show up only when the two lists of results are brought together and compared, which can happen no faster than light. So, although no instructions fixed in advance can explain the correlations, Bob cannot use his choice of angle to send Alice a message.',
    evidence: decidedAfter(REQUIRED_ALONE, pairsAlone),
    hint: (runs) => (sent(runs) && pairsAlone(runs) === 0 ? 'Choose entangled pairs with one of Alice’s angles at 0° and one of Bob’s at 45° to test this prediction.' : null),
  },
  {
    id: 'direction',
    minLevel: 'intermediate',
    question: 'Switch the source to a local model: each pair shares a hidden direction, chosen at random, and each particle answers up if its analyser is within 90° of that direction (Bob’s answer reversed). At the same angles as the entangled pairs, what size do you expect S to be?',
    task: 'Choose the hidden-direction model with Alice’s angles at 0° and 90° and Bob’s at 45° and 135°, and send pairs until the evidence decides.',
    options: [
      { id: 'two', label: 'About 2: as high as instructions fixed in advance can go, and no higher' },
      { id: 'same', label: 'About 2.8, like the entangled pairs: a hidden direction explains everything' },
      { id: 'zero', label: 'About 0: the random directions cancel out' },
    ],
    correct: 'two',
    explanation: 'The hidden-direction model scores about 2, never clearly above it. At equal angles it gives perfectly opposite results, just like the entangled pairs, but between 0° and 90° its correlation falls in a straight line instead of following −cos(a − b). At these angles each correlation is ±0.5 instead of ±0.71, and S = 2 exactly, the local limit. Turning the analysers will not raise it: this model, like every model whose particles carry their answers, stays at or below 2.',
    evidence: decidedWhenAll((runs) => combinationsAtBest(runs, 'direction').map((events) => ({ events, required: REQUIRED_PER_COMBINATION.direction }))),
    hint: (runs) => (usedSource(runs, 'direction') && !atBest(runs, 'direction') ? 'Set Alice’s angles to 0° and 90° and Bob’s to 45° and 135° to test this prediction.' : null),
  },
  {
    id: 'cards',
    minLevel: 'advanced',
    question: 'Write the instructions yourself: an answer card gives Alice’s answer for each of her settings and Bob’s for each of his. Can any card make |S| larger than 2?',
    task: 'Choose answer cards, measure at least two different cards with every combination of settings, and compare their S.',
    options: [
      { id: 'two', label: 'No: every card gives |S| = 2 exactly' },
      { id: 'four', label: 'Yes: the right card makes every correlation ±1 with the right signs, giving 4' },
      { id: 'angles', label: 'It depends on the angles: at the entangled pairs’ best angles a card can reach about 2.8' },
    ],
    correct: 'two',
    explanation: 'Every card gives |S| = 2 exactly, at any angles, because the angles never enter. Write S = x(y − y′) + x′(y + y′), with x and x′ Alice’s answers and y and y′ Bob’s, each ±1. Either y and y′ are equal, and the first bracket is 0 while the second is ±2, or they differ, and the reverse. Any local model hands out cards, perhaps a different one for each pair, so its S is an average of values between −2 and 2: |S| ≤ 2. That is the CHSH inequality. It needs only that the cards a pair can carry, and how often each is handed out, do not depend on the settings chosen, and that neither answer depends on the setting on the other side. Random local answers obey it too, because they can be written as such a mixture of cards.',
    // The cards are the learner's own instructions: each gives the same S every time, so no sample is involved.
    evidence: decidedAfter(CARDS_TO_TRY, cardsTried, { random: false }),
    hint: (runs) => (cardsTried(runs) > 0 && cardsTried(runs) < CARDS_TO_TRY ? 'Change the card and measure it too to test this prediction.' : null),
  },
]

/** The simulation’s predictions read only the runs of pairs, not a look at the published measurement. */
function onRuns(prediction: Prediction<PairRun>): Prediction<Look> {
  const runs = (looks: readonly Look[]) => looks.filter(isRun)
  const { hint, ...rest } = prediction
  return {
    ...rest,
    evidence: (looks) => prediction.evidence(runs(looks)),
    ...(hint ? { hint: (looks: readonly Look[]) => hint(runs(looks)) } : {}),
  }
}

/** The published measurement’s values are fixed, not random, so one look decides its prediction. */
const shownHensen = (looks: readonly Look[]) => looks.some((look) => !isRun(look))

const PUBLISHED: Prediction<Look> = {
  id: 'hensen',
  minLevel: 'beginner',
  question: 'In 2015 Hensen and colleagues entangled two electrons in diamond, in laboratories 1.3 km apart, and let a fast random number generator on each side choose each setting, too late for any signal at light speed to tell the other side. What do you expect their score S to be?',
  task: 'Show the published measurement below the simulation and read the S that Hensen and colleagues measured.',
  options: [
    { id: 'above', label: 'Above 2, as quantum mechanics predicts, though with a sizeable uncertainty' },
    { id: 'two', label: 'At most 2: with the loopholes closed, the violation goes away' },
    { id: 'tsirelson', label: 'Exactly 2√2 ≈ 2.83, with almost no uncertainty' },
  ],
  correct: 'above',
  explanation: 'They measured S = 2.42 ± 0.20 from 245 trials over 220 hours: above 2 by about two standard deviations, and close to the 2.30 they expected from how well their electrons were entangled. Real equipment falls short of 2√2, and so few trials leave a large uncertainty; they put the probability that a local model would produce a violation this large by chance at 0.039. What makes the test convincing is not the size of S but its conditions: every trial was counted, so no unfavourable pairs could be left out, and each side’s setting was chosen and its result recorded before light could carry news of the other.',
  evidence: observedWhen(shownHensen),
  hint: (looks) => (looks.some(isRun) && !shownHensen(looks) ? 'Show the published measurement to test this prediction.' : null),
}

export const PREDICTIONS: readonly Prediction<Look>[] = [...SIMULATION.map(onRuns), PUBLISHED]
