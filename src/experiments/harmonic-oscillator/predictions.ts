import { observedWhen, type Prediction } from '@/experiments/prediction'
import { period, type OscillatorChoice, type OscillatorView } from './model'

/**
 * The oscillator is an exact model with no randomness, so one look at the
 * right setup decides each prediction (observedWhen). The stiffnesses asked
 * for lie on the slider’s 0.25 eV/nm² steps.
 */
export const SETTINGS = { soft: 1, stiff: 4 } as const

const same = (a: number, b: number) => Math.abs(a - b) < 1e-9
const viewed = (views: readonly OscillatorView[], test: (view: OscillatorView) => boolean) => views.some(test)
const isLevel = (state: OscillatorChoice): state is 0 | 1 | 2 | 3 | 4 | 5 => typeof state === 'number'
/** True when the learner has looked at n = 0, 1, 2 and 3 with one stiffness. */
const ladderRead = (views: readonly OscillatorView[]) =>
  views.some((first) => [0, 1, 2, 3].every((n) => viewed(views, (v) => v.state === n && same(v.stiffness, first.stiffness))))

export const PREDICTIONS: readonly Prediction<OscillatorView>[] = [
  {
    id: 'spacing',
    minLevel: 'beginner',
    question: 'An electron is held by a spring-like force, V = ½kx². How are its allowed energies spaced?',
    task: 'Choose n = 0, 1, 2 and 3 in turn, without changing the stiffness, and read each energy.',
    options: [
      { id: 'equal', label: 'Equally: each level is the same step above the one below' },
      { id: 'apart', label: 'Further apart higher up, as in a box' },
      { id: 'closer', label: 'Closer together higher up, as the well gets wider' },
    ],
    correct: 'equal',
    explanation: 'The levels are equally spaced: Eₙ = (n + ½)ħω, with the same step ħω = ħ√(k/m) between neighbours. In a box the levels spread apart as n², because the walls stay put while the wavelength shrinks. In this well, higher states reach further out, where the walls rise ever more steeply, and the two effects balance exactly: the step is the energy of one quantum of the classical frequency ω.',
    evidence: observedWhen(ladderRead),
    hint: (views) => (views.length > 1 && !ladderRead(views) && views.some((v) => isLevel(v.state)) ? 'Look at n = 0, 1, 2 and 3 with the same stiffness, and compare the energies.' : null),
  },
  {
    id: 'ground',
    minLevel: 'beginner',
    question: 'What is the lowest energy the electron can have in this well?',
    task: 'Choose n = 0 and read its energy and the step to the next level.',
    options: [
      { id: 'half', label: 'Half a step above the bottom of the well, ½ħω: never zero' },
      { id: 'zero', label: 'Zero: the electron can sit at rest at the bottom' },
      { id: 'step', label: 'One full step, ħω: the smallest amount of energy it can have' },
    ],
    correct: 'half',
    explanation: 'The lowest energy is E₀ = ½ħω, half a step above the bottom. An electron at rest at the bottom would have both a definite position, x = 0, and a definite momentum, p = 0, which no wave function allows: squeezing it towards the bottom raises its kinetic energy, and letting it spread raises its potential energy. The ground state is the best balance, a Gaussian whose spreads give σ_x σ_p = ħ/2 exactly. This zero-point energy can never be removed.',
    evidence: observedWhen((views) => viewed(views, (v) => v.state === 0)),
    hint: (views) => (views.length > 1 && !viewed(views, (v) => v.state === 0) ? 'Choose n = 0, the lowest state, to test this prediction.' : null),
  },
  {
    id: 'stiffer',
    minLevel: 'beginner',
    question: 'The spring is made four times stiffer, from k = 1 to 4 eV/nm². What happens to the step between neighbouring levels?',
    task: 'Choose any single state and read the energies with the stiffness at 1 eV/nm², then at 4 eV/nm².',
    options: [
      { id: 'double', label: 'It doubles' },
      { id: 'four', label: 'It becomes four times as large, like the force' },
      { id: 'same', label: 'It stays the same: the levels are fixed whole numbers' },
    ],
    correct: 'double',
    explanation: 'The step doubles, from 0.276 eV to 0.552 eV. A classical mass on a spring oscillates at ω = √(k/m), so four times the stiffness only doubles the frequency, and the step ħω follows the frequency. Every level, the zero-point energy included, doubles with it.',
    evidence: observedWhen((views) => viewed(views, (v) => isLevel(v.state) && same(v.stiffness, SETTINGS.soft)) && viewed(views, (v) => isLevel(v.state) && same(v.stiffness, SETTINGS.stiff))),
    hint: (views) => {
      if (!views.some((v) => !same(v.stiffness, SETTINGS.soft) || v.state !== 0)) return null
      if (!viewed(views, (v) => isLevel(v.state) && same(v.stiffness, SETTINGS.soft))) return 'Set the stiffness to 1 eV/nm² with a single state, and read the energies.'
      if (!viewed(views, (v) => isLevel(v.state) && same(v.stiffness, SETTINGS.stiff))) return 'Now set the stiffness to 4 eV/nm² and compare the energies.'
      return null
    },
  },
  {
    id: 'swing',
    minLevel: 'intermediate',
    question: 'The electron starts in a coherent state: the ground state’s Gaussian, moved off to one side and released. What does it do as time passes?',
    task: 'Choose the coherent state and play time for at least one full period. Watch the density and the graph of ⟨x⟩.',
    options: [
      { id: 'classical', label: 'It swings back and forth like a mass on a spring, keeping its shape' },
      { id: 'spread', label: 'It spreads out as it moves, like a free wave packet, until it fills the well' },
      { id: 'stay', label: 'It stays where it is: the states of a well do not move' },
    ],
    correct: 'classical',
    explanation: 'The packet swings from side to side with the classical period 2π/ω and keeps exactly the same shape. In this potential, ⟨x⟩ obeys the classical equation of motion exactly, because the force is proportional to x. The packet does not spread, because the states it is made of have equally spaced energies: their phases all line up again after each period. Only states of a single energy stand still.',
    evidence: observedWhen((views) => viewed(views, (v) => v.state === 'coherent' && v.played >= period(v.stiffness))),
    hint: (views) => (views.some((v) => v.played > 0) && !viewed(views, (v) => v.state === 'coherent') ? 'Choose the coherent state and play time to test this prediction.' : null),
  },
  {
    id: 'beyond',
    minLevel: 'advanced',
    question: 'A classical particle with the ground-state energy ½ħω could never go beyond the points where ½kx² = ½ħω. How often is the electron in the ground state found beyond them?',
    task: 'Choose n = 0 and read the probability beyond the classical turning points.',
    options: [
      { id: 'some', label: 'About one time in six' },
      { id: 'never', label: 'Never: it does not have the energy to get there' },
      { id: 'half', label: 'About half the time: the turning points are only an average' },
    ],
    correct: 'some',
    explanation: 'About 16 % of the time: the probability beyond ξ = ±1 is erfc(1) ≈ 0.157. There the kinetic energy E − V would be negative, which classically is impossible, but the wave function only decays there, as it does inside a barrier. Every level leaks a little beyond its turning points; the leak falls slowly as n grows, and the density piles up near the turning points, where a classical particle moves slowest.',
    evidence: observedWhen((views) => viewed(views, (v) => v.state === 0 && v.advanced)),
    hint: (views) => (views.length > 1 && !viewed(views, (v) => v.state === 0 && v.advanced) ? 'Choose n = 0 to test this prediction.' : null),
  },
]
