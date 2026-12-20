import { eventsToDistinguishDistributions, electronWavelength } from '@/physics'
import { decidedByAny, observedWhen, type EvidenceStatus, type Prediction } from '@/experiments/prediction'
import { binProbabilities, detectionsToTellPatterns, detectionsWith, isRun, setupsWith, type Dataset, type DetectionRun, type Look, type SlitSetting } from './model'

/**
 * The fewest detections any pattern prediction accepts. The decision rule
 * (eventsToDistinguishDistributions) rests on the chi-squared approximation,
 * which needs most of the 100 bins to expect more than a handful of events;
 * below 100 detections most bins are empty and the rule can promise more
 * than the sample shows. Where the rule asks for fewer (telling a which-path
 * sample from the interference pattern can need only a dozen), the floor
 * decides. predictions.test.ts checks by seeded simulation that samples of
 * this size reject the wrong pattern.
 */
export const MIN_DETECTIONS = 100

/**
 * A margin on the decision rule. The rule is designed so that about 95 % of
 * samples of the size it names reject the wrong pattern, but its normal
 * approximation overstates that when many bins expect only a few events: at
 * 800 eV and 420 nm only 76 % did, in 200 seeded samples. With the rule’s
 * number multiplied by 1.25, at least 93 % rejected at every one of 16 setups
 * spread over the sliders (50 to 800 eV, 150 to 600 nm), for both patterns.
 */
export const RULE_MARGIN = 1.25

const withMargin = (events: number) => Math.ceil(RULE_MARGIN * Math.max(MIN_DETECTIONS, events))

/** The energies the spacing prediction compares: four times the energy. */
export const SPACING_ENERGIES = { low: 200, high: 800 } as const

/**
 * The predictions the model's pattern for a setup bears on: both slits open
 * shows the stripes, and at the two energies compared their spacing; the
 * which-path detector shows the pattern without them. One slit alone answers
 * none of them.
 */
export function modelBearsOn(setting: SlitSetting, energy: number): string[] {
  if (setting === 'which-path') return ['which-path']
  if (setting !== 'both') return []
  return energy === SPACING_ENERGIES.low || energy === SPACING_ENERGIES.high ? ['stripes', 'spacing'] : ['stripes']
}

/** Detections that decide a pattern prediction at one setup. */
export function requiredFor(energy: number, separation: number, setting: 'both' | 'which-path'): number {
  return withMargin(detectionsToTellPatterns(energy, separation, setting))
}

/**
 * Detections at 800 eV that tell the observed spacing from both wrong
 * options: the spacing of the 200 eV pattern (unchanged), and a quarter of it
 * (the wavelength scaling with 1/E instead of 1/√E).
 */
export function requiredForSpacing(separation: number): number {
  const { low, high } = SPACING_ENERGIES
  const observed = binProbabilities(high, separation, 'both')
  const unchanged = binProbabilities(high, separation, 'both', electronWavelength(low))
  const quarter = binProbabilities(high, separation, 'both', electronWavelength(low) / 4)
  return withMargin(Math.max(eventsToDistinguishDistributions(observed, unchanged), eventsToDistinguishDistributions(observed, quarter)))
}

const patternEvidence = (setting: 'both' | 'which-path') =>
  decidedByAny<DetectionRun>((runs) => setupsWith(runs, setting).map((s) => ({ events: s.detections, required: requiredFor(s.energy, s.separation, setting) })))

/** The spacing prediction needs the stripes at 200 eV and enough detections at 800 eV, both at the same slit separation. */
function spacingEvidence(runs: readonly DetectionRun[]): EvidenceStatus {
  const { low, high } = SPACING_ENERGIES
  const separations = [...new Set(runs.filter((r) => r.setting === 'both' && (r.energy === low || r.energy === high)).map((r) => r.separation))]
  let best: { events: number; required: number } | null = null
  for (const separation of separations) {
    const tallies = [
      { events: detectionsWith(runs, low, separation, 'both'), required: requiredFor(low, separation, 'both') },
      { events: detectionsWith(runs, high, separation, 'both'), required: requiredForSpacing(separation) },
    ]
    if (tallies.every((t) => t.events >= t.required)) return { kind: 'decided' }
    const progress = { events: tallies.reduce((s, t) => s + Math.min(t.events, t.required), 0), required: tallies.reduce((s, t) => s + t.required, 0) }
    if (!best || progress.events / progress.required > best.events / best.required) best = progress
  }
  return best && best.events > 0 ? { kind: 'collecting', ...best } : { kind: 'none' }
}

const sentWith = (runs: readonly DetectionRun[], test: (run: DetectionRun) => boolean) => runs.some((run) => run.positions.length > 0 && test(run))

/** The simulation’s predictions read only the runs of electrons, not a look at the published data. */
function onRuns(prediction: Prediction<DetectionRun>): Prediction<Look> {
  const runs = (looks: readonly Look[]) => looks.filter(isRun)
  const { hint, ...rest } = prediction
  return {
    ...rest,
    evidence: (looks) => prediction.evidence(runs(looks)),
    ...(hint ? { hint: (looks: readonly Look[]) => hint(runs(looks)) } : {}),
  }
}

/** A published-data prediction is decided by showing that data set: the values are fixed, not random, so one look is enough. */
const isShown = (dataset: Dataset) => (look: Look) => !isRun(look) && look.published === dataset
const shown = (dataset: Dataset) => observedWhen<Look>((looks) => looks.some(isShown(dataset)))
/** Whether a published-data prediction should hint: the learner has run the simulation but not shown that data set. */
const unshown = (looks: readonly Look[], dataset: Dataset) => looks.some(isRun) && !looks.some(isShown(dataset))

const SIMULATION: readonly Prediction<DetectionRun>[] = [
  {
    id: 'stripes',
    minLevel: 'beginner',
    question: 'Electrons go through the two open slits one at a time, long after one another. After many have landed, what will the screen show?',
    task: 'With both slits open, send electrons until the evidence decides. Watch the dots and the histogram.',
    options: [
      { id: 'stripes', label: 'Stripes: bands where many electrons land, separated by bands where almost none do' },
      { id: 'smooth', label: 'One smooth band, brightest in the middle: each electron goes through one slit or the other' },
      { id: 'two', label: 'Two bands, one behind each slit' },
    ],
    correct: 'stripes',
    explanation: 'Each electron lands at a single point, but the points build up stripes: an interference pattern. With one electron in the apparatus at a time, there is nothing for it to interfere with except its own two possibilities. The model adds an amplitude for each slit and squares the sum; where the two amplitudes cancel, almost no electrons land. The slits are a few hundred nanometres apart, far closer than the width of the pattern, so “two bands, one behind each slit” is not what particles would make here either: without interference the pattern would be one smooth band.',
    evidence: patternEvidence('both'),
    hint: (runs) => (runs.length > 0 && !sentWith(runs, (r) => r.setting === 'both') ? 'Open both slits, with no which-path detector, to test this prediction.' : null),
  },
  {
    id: 'which-path',
    minLevel: 'beginner',
    question: 'Now a detector at the slits records which slit each electron goes through. What happens to the pattern?',
    task: 'Turn on the which-path detector and send electrons until the evidence decides.',
    options: [
      { id: 'smooth', label: 'The stripes disappear: one smooth band' },
      { id: 'same', label: 'The same stripes as before: recording the slit does not change where electrons land' },
      { id: 'sharper', label: 'Sharper stripes, because the electrons’ paths are now known' },
    ],
    correct: 'smooth',
    explanation: 'With the slit recorded, the two possibilities can be told apart, so their amplitudes no longer add: the probabilities do. The pattern becomes the sum of the two single-slit patterns, one smooth band with no stripes. Interference needs possibilities that leave no record of which one happened.',
    evidence: patternEvidence('which-path'),
    hint: (runs) => (runs.length > 0 && !sentWith(runs, (r) => r.setting === 'which-path') ? 'Choose “Which-path detector on” to test this prediction.' : null),
  },
  {
    id: 'spacing',
    minLevel: 'intermediate',
    question: 'Raise the electrons’ energy from 200 eV to 800 eV, four times as much, keeping the slits the same. What happens to the distance between the stripes?',
    task: 'With both slits open, collect a pattern at 200 eV and another at 800 eV, with the same slit separation.',
    options: [
      { id: 'half', label: 'It halves' },
      { id: 'quarter', label: 'It shrinks to a quarter' },
      { id: 'same', label: 'It stays the same: the slits have not moved' },
    ],
    correct: 'half',
    explanation: 'The stripes are λL/d apart, and the electron’s wavelength is λ = h/p. Kinetic energy grows as the square of momentum, p = √(2mK), so four times the energy doubles the momentum and halves the wavelength: the stripes come twice as close. (At 800 eV relativity changes the wavelength by less than 0.1 %.)',
    evidence: spacingEvidence,
    hint: (runs) => {
      const { low, high } = SPACING_ENERGIES
      const both = runs.filter((r) => r.setting === 'both' && r.positions.length > 0)
      if (!both.length) return null
      const atLow = both.some((r) => r.energy === low)
      const atHigh = both.some((r) => r.energy === high)
      if (!atLow && !atHigh) return 'Set the energy to 200 eV, then to 800 eV, to test this prediction.'
      if (atLow !== atHigh) return null
      if (both.some((a) => a.energy === low && both.some((b) => b.energy === high && b.separation === a.separation))) return null
      return 'Keep the same slit separation at both energies.'
    },
  },
]

export const PREDICTIONS: readonly Prediction<Look>[] = [
  ...SIMULATION.map(onRuns),
  {
    id: 'davisson-germer',
    minLevel: 'intermediate',
    question: 'In 1927 Davisson and Germer aimed electrons of a known energy at a nickel crystal. The rows of atoms on its surface, 2.15 Å apart, act like a grating, so a beam leaves at an angle where 2.15 Å × sin θ is one wavelength. How do you expect the wavelengths measured this way to compare with λ = h/p, calculated from each electron’s energy?',
    task: 'Show Davisson and Germer’s measurements below the simulation and compare each measured wavelength with h/p.',
    options: [
      { id: 'agree', label: 'They agree within a few per cent, and both get shorter as the energy rises' },
      { id: 'fixed', label: 'They are the same at every energy: the angles are set by the crystal’s atoms, not by the electrons' },
      { id: 'longer', label: 'They get longer as the energy rises, because faster electrons carry longer waves' },
    ],
    correct: 'agree',
    explanation: 'For 15 of the 16 beams in their Table II the measured wavelength is within 3 % of h/p, from 1.12 Å at 112.5 V to 2.14 Å at 32 V; the farthest is 6 % short. As the voltage rises, each beam moves up towards the incoming electrons: a shorter wavelength needs a smaller angle. Their famous 54-volt beam at 50° gives 2.15 Å × sin 50° = 1.65 Å, against h/p = 1.67 Å. Electrons scattered by a crystal behave as waves with de Broglie’s wavelength, the same wavelength that sets the spacing of the stripes in the simulation above.',
    evidence: shown('davisson-germer'),
    hint: (looks) => (unshown(looks, 'davisson-germer') ? 'Show Davisson and Germer’s measurements to test this prediction.' : null),
  },
  {
    id: 'c60',
    minLevel: 'beginner',
    question: 'In 1999 Arndt and colleagues sent C₆₀ molecules, each a ball of 60 carbon atoms more than a million times heavier than an electron, straight from an oven at 900 to 1000 K through a grating with slits 100 nm apart. What do you expect they recorded 1.25 m behind the grating?',
    task: 'Show the C₆₀ measurements below the simulation and read what Arndt and colleagues recorded.',
    options: [
      { id: 'pattern', label: 'A central peak with a smaller peak on each side and dips between them: an interference pattern' },
      { id: 'one-peak', label: 'A single peak, the same shape as the beam without the grating: something this large travels as a particle' },
      { id: 'smear', label: 'One broad, smooth band: the grating knocks the molecules aside at random' },
    ],
    correct: 'pattern',
    explanation: 'Their Figure 2a shows a central peak and a first-order peak on each side, with well-developed dips between them, which the authors attribute to destructive interference of C₆₀ waves passing through neighbouring slits. Without the grating the beam has a single narrow peak. Diffraction theory with the measured speeds reproduces the pattern, and the authors conclude that each molecule interferes only with itself. A molecule of 60 atoms, hot enough to give off infrared light on the way, interferes as one body with the wavelength h/(Mv) of its whole mass, just as the electrons build up the stripes in the simulation above.',
    evidence: shown('c60'),
    hint: (looks) => (unshown(looks, 'c60') ? 'Show the C₆₀ measurements to test this prediction.' : null),
  },
  {
    id: 'c60-wavelength',
    minLevel: 'intermediate',
    question: 'In that experiment a C₆₀ molecule, of mass 720 u, most often moved at 220 m/s. How do you expect its de Broglie wavelength to compare with the molecule itself and with the slits?',
    task: 'Show the C₆₀ measurements and compare the wavelength h/(Mv) with the molecule and with the 100 nm between the slits.',
    options: [
      { id: 'smaller', label: 'Hundreds of times smaller than the molecule, and far smaller than the gap between the slits' },
      { id: 'larger', label: 'Larger than the molecule: only a wave bigger than the object could make it interfere' },
      { id: 'slits', label: 'About the 100 nm between the slits: a wave must span neighbouring slits to interfere' },
    ],
    correct: 'smaller',
    explanation: 'λ = h/(Mv) = 6.63 × 10⁻³⁴ J s ÷ (720 × 1.66 × 10⁻²⁷ kg × 220 m/s) = 2.52 pm, which the authors give as 2.5 pm: almost 400 times smaller than the molecule’s diameter, and about 40 000 times smaller than the 100 nm between neighbouring slits. That is why the first-order peaks are only about 25 µrad from the straight-through beam, 31 µm from it at 1.25 m. Interference does not need a wave larger than the object or the slits; it needs paths through neighbouring slits that leave no record of which one was taken.',
    evidence: shown('c60'),
    hint: (looks) => (unshown(looks, 'c60') ? 'Show the C₆₀ measurements to test this prediction.' : null),
  },
]
