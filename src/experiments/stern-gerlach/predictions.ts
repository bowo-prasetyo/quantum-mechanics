import { eventsToDecide } from '@/physics'
import { decidedAfter, type Prediction } from '@/experiments/prediction'
import { SPOT_SPREAD, sameApparatus, type AtomRun, type Setup } from './model'

/** The apparatus each prediction asks for. The angles lie on the slider’s 15° steps. */
export const SETTINGS = {
  spots: { setup: 'one', angle: 0 },
  repeat: { setup: 'two', angle: 0 },
  perpendicular: { setup: 'two', angle: 90 },
  erase: { setup: 'three', angle: 90 },
  angle: { setup: 'two', angle: 60 },
  opposite: { setup: 'two', angle: 180 },
} as const satisfies Record<string, { setup: Setup; angle: number }>

type PredictionId = keyof typeof SETTINGS

/**
 * The fewest atoms on the screen that decide any prediction. Every wrong
 * option for spots, repeat, perpendicular and opposite is ruled out by a few
 * atoms: a smear or a middle spot by the first atom that lands in an outer
 * spot, “all up” or “all down” by the first atom in the other spot, and a
 * coin toss by a long run of one outcome. Twenty atoms make that run
 * unmistakable: twenty of one kind from a coin toss has probability
 * 2 × 0.5²⁰ ≈ 2 × 10⁻⁶, and under a smear, the classical prediction, the
 * chance that twenty atoms all land in the two spot regions (SPOT_REGION) is
 * about 0.28²⁰ ≈ 9 × 10⁻¹². The smear is that of a classical moment pointing
 * in a random direction: its component along the field, and so its
 * deflection, is uniform between −1 and 1 (in units of the full deflection),
 * blurred by the beam’s own spread, SPOT_SPREAD. predictions.test.ts computes
 * both chances.
 */
export const MIN_ATOMS = 20

/**
 * The two spot regions, fixed in advance from the model, not from the data:
 * within this distance of y = +1 or y = −1, in units of the full deflection,
 * that is, within four standard deviations of each spot’s centre. Under the
 * model, all MIN_ATOMS atoms land in them, with both spots occupied, in
 * 99.87 % of runs.
 */
export const SPOT_REGION = 4 * SPOT_SPREAD

/**
 * The fraction of up each option claims, where it claims one; `null` marks an
 * option ruled out by where the atoms land rather than by how many are up
 * (a smear, a middle spot, one spot half way). At the number of atoms below,
 * and at every larger number, the observed fraction of up is closer to the
 * correct option’s than to every wrong option’s with probability at least
 * 95 %, by the exact binomial distribution (eventsToDecide).
 * predictions.test.ts checks that, and that seeded samples agree with it.
 */
export const OPTION_FRACTIONS: Record<PredictionId, Record<string, number | null>> = {
  spots: { two: 0.5, smear: null, middle: null },
  repeat: { all: 1, half: 0.5, most: 0.75 },
  perpendicular: { half: 0.5, up: 1, straight: null },
  erase: { half: 0.5, up: 1, most: 0.75 },
  angle: { three: 0.75, half: 0.5, between: null },
  opposite: { down: 0, up: 1, half: 0.5 },
}

/**
 * Atoms on the screen that decide each prediction: enough that the observed
 * fraction lands nearer the correct option than every wrong one in at least
 * 95 % of samples (eventsToDecide, exact), and never fewer than MIN_ATOMS.
 */
function required(id: PredictionId, correct: string): number {
  const fractions = OPTION_FRACTIONS[id]
  const right = fractions[correct]
  const wrong = Object.entries(fractions).filter(([key, f]) => key !== correct && f !== null).map(([, f]) => f!)
  const needed = right === null || right === undefined || wrong.length === 0 ? 1 : eventsToDecide(right, wrong)
  return Math.max(MIN_ATOMS, needed)
}

export const CORRECT: Record<PredictionId, string> = { spots: 'two', repeat: 'all', perpendicular: 'half', erase: 'half', angle: 'three', opposite: 'down' }
export const REQUIRED = Object.fromEntries((Object.keys(SETTINGS) as PredictionId[]).map((id) => [id, required(id, CORRECT[id])])) as Record<PredictionId, number>

/** The predictions whose apparatus this is: the model's values here bear on them. */
export function predictionsAt(apparatus: { setup: Setup; angle: number }): PredictionId[] {
  return (Object.keys(SETTINGS) as PredictionId[]).filter((id) => sameApparatus(apparatus, SETTINGS[id]))
}

/** Atoms that reached the screen with the apparatus a prediction asks for. */
export function atomsAt(runs: readonly AtomRun[], id: PredictionId): number {
  return runs.reduce((total, run) => total + (sameApparatus(run, SETTINGS[id]) ? run.hits.length : 0), 0)
}

const elsewhere = (runs: readonly AtomRun[], id: PredictionId) => runs.some((run) => run.hits.length > 0 && !sameApparatus(run, SETTINGS[id]))
/** True when the learner has sent atoms, but none with the apparatus this prediction asks for. */
const needsHint = (runs: readonly AtomRun[], id: PredictionId) => atomsAt(runs, id) === 0 && elsewhere(runs, id)
const evidenceFor = (id: PredictionId) => decidedAfter<AtomRun>(REQUIRED[id], (runs) => atomsAt(runs, id))

export const PREDICTIONS: readonly Prediction<AtomRun>[] = [
  {
    id: 'spots',
    minLevel: 'beginner',
    question: 'Atoms from a hot oven, their magnetic moments pointing every which way, pass one at a time through a magnet that pushes them up or down according to how their moment is tilted. What will build up on the screen?',
    task: 'Choose one magnet and send atoms until the evidence decides. Watch where each one lands.',
    options: [
      { id: 'two', label: 'Two separate spots, one above and one below, with nothing in between' },
      { id: 'smear', label: 'One long smear from top to bottom: each atom is pushed by an amount that depends on its tilt' },
      { id: 'middle', label: 'One spot in the middle: the random tilts average out' },
    ],
    correct: CORRECT.spots,
    explanation: 'Every atom lands in one of two spots, never in between, and about half land in each. A classical magnetic moment could point at any angle, so its pushes would spread the atoms into a continuous smear; that is what Gerlach and Stern expected to rule out or confirm. Two spots mean that the spin’s component along the magnet’s axis can take only two values, +ħ/2 or −ħ/2, whatever way the atom’s moment “pointed” before.',
    evidence: evidenceFor('spots'),
    hint: (runs) => (needsHint(runs, 'spots') ? 'Choose one magnet to test this prediction.' : null),
  },
  {
    id: 'repeat',
    minLevel: 'beginner',
    question: 'A first magnet along z sorts the atoms, and a block stops its lower beam. The upper beam goes into a second magnet, also along z. What fraction of the atoms reaching the screen land in its upper spot?',
    task: 'Choose two magnets, turn the second to 0°, and send atoms until the evidence decides.',
    options: [
      { id: 'all', label: 'All of them: they were already found to be up along z' },
      { id: 'half', label: 'About half: each magnet sorts the atoms afresh' },
      { id: 'most', label: 'About three quarters: the first sorting is not perfect, and some drift back' },
    ],
    correct: CORRECT.repeat,
    explanation: 'Every atom lands in the upper spot. An atom that left the first magnet’s upper beam gives the same answer when the same question is asked again: measuring the same component twice in a row gives the same result. In the model, the first measurement leaves the atom in the state up along z, and a magnet along z finds up with probability 1.',
    evidence: evidenceFor('repeat'),
    hint: (runs) => (needsHint(runs, 'repeat') ? 'Choose two magnets and turn the second to 0° to test this prediction.' : null),
  },
  {
    id: 'perpendicular',
    minLevel: 'beginner',
    question: 'Atoms leave the first magnet’s upper beam, so they are up along z. The second magnet is turned to 90°, along x. Where do they land?',
    task: 'Choose two magnets, turn the second to 90°, and send atoms until the evidence decides.',
    options: [
      { id: 'half', label: 'About half in each spot, in a random order' },
      { id: 'up', label: 'All in the upper spot: they were already sorted' },
      { id: 'straight', label: 'In one spot in the middle: an atom pointing along z has no spin along x, so it is not pushed' },
    ],
    correct: CORRECT.perpendicular,
    explanation: 'The atoms split again into two spots, about half each, in an unpredictable order. Knowing the spin along z tells nothing about which way it will be found along x. Nor is the answer zero: a measurement along x, like one along any axis, always gives +ħ/2 or −ħ/2. In the model, up along z is an equal superposition of up and down along x, so each outcome has probability ½.',
    evidence: evidenceFor('perpendicular'),
    hint: (runs) => (needsHint(runs, 'perpendicular') ? 'Choose two magnets and turn the second to 90° to test this prediction.' : null),
  },
  {
    id: 'erase',
    minLevel: 'beginner',
    question: 'Three magnets: along z, then along x, then along z again. Blocks stop the lower beam of the first two. The atoms that reach the third magnet were found up along z, then up along x. What fraction land in its upper spot?',
    task: 'Choose three magnets, turn the middle one to 90°, and send atoms until the evidence decides.',
    options: [
      { id: 'half', label: 'About half: the measurement along x wiped out the earlier answer along z' },
      { id: 'up', label: 'All of them: they were found up along z, and nothing since has changed that' },
      { id: 'most', label: 'About three quarters: the measurement along x only blurred the earlier answer' },
    ],
    correct: CORRECT.erase,
    explanation: 'About half land in each spot, exactly as if the first magnet had never been there. Measuring along x leaves the atom up along x, which is an equal superposition of up and down along z, so the earlier result along z is gone. There is no way to know the spin along z and along x at once: asking one question erases the answer to the other.',
    evidence: evidenceFor('erase'),
    hint: (runs) => (needsHint(runs, 'erase') ? 'Choose three magnets and turn the middle one to 90° to test this prediction.' : null),
  },
  {
    id: 'angle',
    minLevel: 'intermediate',
    question: 'Atoms up along z enter a second magnet turned by 60°. What fraction of them land in its upper spot?',
    task: 'Choose two magnets, turn the second to 60°, and send atoms until the evidence decides.',
    options: [
      { id: 'three', label: 'About three quarters: cos²(30°) = 0.75' },
      { id: 'half', label: 'About half: any magnet not lined up with the first gives a coin toss' },
      { id: 'between', label: 'All in one spot half way up: each atom is pushed by its component along the magnet, cos 60° = ½' },
    ],
    correct: CORRECT.angle,
    explanation: 'About three quarters land in the upper spot, and every atom is in one of the two spots. The probability of up along an axis at θ to the preparation is cos²(θ/2): 1 at 0°, ½ at 90°, 0 at 180°, and cos²(30°) = 0.75 at 60°. The average of the outcomes, +1 for up and −1 for down, is 0.75 − 0.25 = ½ = cos 60°: the classical component appears only as an average over many atoms, never in a single one.',
    evidence: evidenceFor('angle'),
    hint: (runs) => (needsHint(runs, 'angle') ? 'Choose two magnets and turn the second to 60° to test this prediction.' : null),
  },
  {
    id: 'opposite',
    minLevel: 'advanced',
    question: 'Atoms up along z enter a second magnet turned by 180°, upside down. Its “up” spot is the one for spin up along its own, reversed axis. What fraction land there?',
    task: 'Choose two magnets, turn the second to 180°, and send atoms until the evidence decides.',
    options: [
      { id: 'down', label: 'None: every atom lands in its “down” spot' },
      { id: 'up', label: 'All of them: the magnet measures along the same line as the first' },
      { id: 'half', label: 'About half: a different magnet setting gives a coin toss' },
    ],
    correct: CORRECT.opposite,
    explanation: 'Every atom lands in the reversed magnet’s “down” spot: up along z is down along −z. The states for opposite directions in space, |↑θ⟩ and |↑(θ + 180°)⟩, are orthogonal, so they are 90° apart as vectors. That is why the amplitudes depend on half the angle, |↑θ⟩ = cos(θ/2)|↑z⟩ + sin(θ/2)|↓z⟩, and why turning a spin through a full 360° multiplies its state by −1, a global phase that no measurement can see. The same two-level mathematics describes a qubit.',
    evidence: evidenceFor('opposite'),
    hint: (runs) => (needsHint(runs, 'opposite') ? 'Choose two magnets and turn the second to 180° to test this prediction.' : null),
  },
]
