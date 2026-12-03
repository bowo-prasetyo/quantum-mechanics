import { observedWhen, type Prediction } from '@/experiments/prediction'
import { cycleTime, type BoxView } from './model'

/**
 * The particle in a box is an exact model with no randomness, so one look at
 * the right setup decides each prediction (observedWhen). The setups asked
 * for lie on the width slider’s 0.1 nm steps.
 */
export const SETTINGS = { wide: 1, narrow: 0.5, nodes: 4 } as const

const same = (a: number, b: number) => Math.abs(a - b) < 1e-9
const viewed = (views: readonly BoxView[], test: (view: BoxView) => boolean) => views.some(test)
/** Time played with a setup, in units of its own cycle: 1 means one full turn of the phase, or one full swing. */
const cyclesPlayed = (view: BoxView) => view.played / cycleTime(view.state, view.width)

export const PREDICTIONS: readonly Prediction<BoxView>[] = [
  {
    id: 'width',
    minLevel: 'beginner',
    question: 'An electron is in the lowest energy state of a box 1.0 nm wide. If the box is made half as wide, 0.5 nm, what happens to that lowest energy?',
    task: 'Choose n = 1 and read the energy at 1.0 nm, then at 0.5 nm.',
    options: [
      { id: 'four', label: 'It becomes four times as large' },
      { id: 'double', label: 'It doubles' },
      { id: 'same', label: 'It stays the same: the electron has not changed' },
    ],
    correct: 'four',
    explanation: 'The energies are Eₙ = n²h²/(8mL²): they grow as 1/L², so halving the width multiplies every level by four, from 0.376 eV to 1.50 eV for n = 1. Only whole numbers of half-wavelengths fit between the walls, so a narrower box forces a shorter wavelength, a larger momentum and a higher kinetic energy. Confinement alone costs energy.',
    evidence: observedWhen((views) => viewed(views, (v) => v.state === 1 && same(v.width, SETTINGS.wide)) && viewed(views, (v) => v.state === 1 && same(v.width, SETTINGS.narrow))),
    hint: (views) => {
      if (!views.length) return null
      if (!viewed(views, (v) => v.state === 1)) return 'Choose n = 1, the lowest energy state, to test this prediction.'
      if (!viewed(views, (v) => v.state === 1 && same(v.width, SETTINGS.wide))) return 'Set the width to 1.0 nm and read the energy, then halve it.'
      if (!viewed(views, (v) => v.state === 1 && same(v.width, SETTINGS.narrow))) return 'Now set the width to 0.5 nm and compare the energy.'
      return null
    },
  },
  {
    id: 'stationary',
    minLevel: 'beginner',
    question: 'The electron is in its lowest energy state, n = 1. As time passes, what happens to the probability of finding it at each place in the box?',
    task: 'Choose n = 1 and play time for at least one full turn of the wave function’s phase. Watch the shaded density.',
    options: [
      { id: 'still', label: 'Nothing: the probability density stays exactly the same' },
      { id: 'slosh', label: 'It moves back and forth between the walls, like a ball bouncing' },
      { id: 'spread', label: 'It spreads out until the electron is equally likely to be anywhere' },
    ],
    correct: 'still',
    explanation: 'A state of definite energy changes in time only by a phase, Ψ = ψₙ(x) e^(−iEₙt/ħ). The real part of the wave function rises and falls, but |Ψ|² is the same at every moment: such states are called stationary. Nothing in this state moves back and forth; motion needs a superposition of different energies.',
    evidence: observedWhen((views) => viewed(views, (v) => v.state === 1 && cyclesPlayed(v) >= 1)),
    hint: (views) => (views.some((v) => v.played > 0) && !viewed(views, (v) => v.state === 1 && v.played > 0) ? 'Choose n = 1 and play time to test this prediction.' : null),
  },
  {
    id: 'swing',
    minLevel: 'intermediate',
    question: 'In an equal superposition of n = 1 and n = 2, the density swings from one side of the box to the other and back. How long does one full swing take?',
    task: 'Choose the superposition and play time until the density has swung there and back at least once. Read the time from the graph of ⟨x⟩.',
    options: [
      { id: 'gap', label: 'h/(E₂ − E₁): it depends on the gap between the two energies' },
      { id: 'sum', label: 'h/(E₁ + E₂): it depends on the total energy' },
      { id: 'ground', label: 'h/E₁: the period of the lower state' },
    ],
    correct: 'gap',
    explanation: 'Each part of the superposition turns its phase at its own rate, Eₙ/ħ. The density depends only on the difference between the two phases, which turns at (E₂ − E₁)/ħ, so the swing repeats every h/(E₂ − E₁). In a 1.0 nm box that is 3.67 fs. The overall phase, set by the energies themselves, never shows in |Ψ|².',
    evidence: observedWhen((views) => viewed(views, (v) => v.state === 'mix' && cyclesPlayed(v) >= 1)),
    hint: (views) => (views.some((v) => v.played > 0) && !viewed(views, (v) => v.state === 'mix') ? 'Choose the superposition of n = 1 and n = 2 to test this prediction.' : null),
  },
  {
    id: 'nodes',
    minLevel: 'advanced',
    question: 'In the state n = 4, at how many points inside the box, not counting the walls, is the probability density zero?',
    task: 'Choose n = 4 and count the points where the density touches zero.',
    options: [
      { id: 'three', label: 'Three' },
      { id: 'four', label: 'Four' },
      { id: 'none', label: 'None: an electron in the box can be found anywhere inside it' },
    ],
    correct: 'three',
    explanation: 'The state ψ₄ = √(2/L) sin(4πx/L) fits four half-wavelengths between the walls. It is zero at both walls and at three points inside, x = L/4, L/2 and 3L/4: in general n − 1 nodes. The electron is never detected at a node, yet it is found on both sides of each one.',
    evidence: observedWhen((views) => viewed(views, (v) => v.state === SETTINGS.nodes)),
    hint: (views) => (views.length > 1 && !viewed(views, (v) => v.state === SETTINGS.nodes) ? 'Choose n = 4 to test this prediction.' : null),
  },
]
