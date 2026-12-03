import { observedWhen, type Prediction } from '@/experiments/prediction'
import { cycleTime, type BoxView } from './model'

/**
 * The particle in a box is an exact model with no randomness, so one look at
 * the right setup decides each prediction (observedWhen). The setups asked
 * for lie on the width slider’s 0.1 nm steps and the wall-height slider’s
 * 0.5 eV steps.
 */
export const SETTINGS = { wide: 1, narrow: 0.5, nodes: 4, height: 2, shallowWidth: 0.2, shallowHeight: 0.5 } as const

const same = (a: number, b: number) => Math.abs(a - b) < 1e-9
const viewed = (views: readonly BoxView[], test: (view: BoxView) => boolean) => views.some(test)
const finite = (v: BoxView, width: number, height: number) => v.walls === 'finite' && same(v.width, width) && same(v.height, height)

/**
 * The first predictions are about infinitely high walls, and their
 * explanations quote that model’s numbers, so only looks with infinite walls
 * count for them.
 */
function withInfiniteWalls(prediction: Prediction<BoxView>): Prediction<BoxView> {
  const keep = (views: readonly BoxView[]) => views.filter((v) => v.walls === 'infinite')
  return {
    ...prediction,
    evidence: (views) => prediction.evidence(keep(views)),
    hint: (views) => {
      const boxed = keep(views)
      if (views.length > 1 && boxed.length < views.length && views[views.length - 1]!.walls === 'finite') return 'Set the walls to infinitely high to test this prediction.'
      return prediction.hint?.(boxed) ?? null
    },
  }
}
/** Time played with a setup, in units of its own cycle: 1 means one full turn of the phase, or one full swing. */
const cyclesPlayed = (view: BoxView) => view.played / cycleTime(view.state, view.width)

export const PREDICTIONS: readonly Prediction<BoxView>[] = [
  withInfiniteWalls({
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
  }),
  withInfiniteWalls({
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
  }),
  withInfiniteWalls({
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
  }),
  withInfiniteWalls({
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
  }),
  {
    id: 'lower',
    minLevel: 'beginner',
    question: 'The walls of a box 1.0 nm wide are lowered from infinitely high to 2 eV. What happens to the electron’s lowest energy?',
    task: 'Choose n = 1 at 1.0 nm and read the energy with infinitely high walls, then with finite walls 2 eV high.',
    options: [
      { id: 'lower', label: 'It falls: the electron has more room, because its wave function reaches into the walls' },
      { id: 'same', label: 'It stays the same: the walls still hold the electron between them' },
      { id: 'higher', label: 'It rises: lower walls let the electron move faster' },
    ],
    correct: 'lower',
    explanation: 'It falls from 0.376 eV to 0.229 eV. With finite walls the wave function no longer has to vanish at the walls: it reaches into them and decays there. Fitting into more room, it has a longer wavelength, a smaller momentum and a lower kinetic energy. Every level falls, the higher ones most, because they reach furthest into the walls: n = 2 falls from 1.50 eV to 0.887 eV.',
    evidence: observedWhen((views) => viewed(views, (v) => v.state === 1 && v.walls === 'infinite' && same(v.width, SETTINGS.wide))
      && viewed(views, (v) => v.state === 1 && finite(v, SETTINGS.wide, SETTINGS.height))),
    hint: (views) => {
      if (views.length < 2) return null
      if (!viewed(views, (v) => v.walls === 'finite')) return 'Choose finite walls to test this prediction.'
      if (!viewed(views, (v) => v.state === 1 && finite(v, SETTINGS.wide, SETTINGS.height))) return 'With finite walls, set the width to 1.0 nm and the wall height to 2 eV, and choose n = 1.'
      if (!viewed(views, (v) => v.state === 1 && v.walls === 'infinite' && same(v.width, SETTINGS.wide))) return 'Now compare with infinitely high walls at the same width.'
      return null
    },
  },
  {
    id: 'outside',
    minLevel: 'intermediate',
    question: 'With walls 2 eV high, an electron in the lowest state of a 1.0 nm well has less energy than the walls are high. Is it ever found inside the walls?',
    task: 'With finite walls 2 eV high and a width of 1.0 nm, choose n = 1 and read the probability inside the walls.',
    options: [
      { id: 'sometimes', label: 'Sometimes: there is a small probability, which falls off with depth into the walls' },
      { id: 'never', label: 'Never: it does not have the energy to be there' },
      { id: 'half', label: 'About half the time, because the walls are no longer infinitely high' },
    ],
    correct: 'sometimes',
    explanation: 'It is found inside the walls 2.6 % of the time. There the kinetic energy E − V₀ would be negative, which classically is impossible, but the wave function only decays, as e^(−κx), over about 0.15 nm. Higher states, closer to the top of the walls, reach further in: 12 % for n = 2 and 43 % for n = 3. This is the same decay that lets a particle tunnel through a thin barrier.',
    evidence: observedWhen((views) => viewed(views, (v) => v.state === 1 && v.intermediate && finite(v, SETTINGS.wide, SETTINGS.height))),
    hint: (views) => {
      if (views.length < 2 || viewed(views, (v) => v.state === 1 && v.intermediate && finite(v, SETTINGS.wide, SETTINGS.height))) return null
      if (!viewed(views, (v) => v.walls === 'finite')) return 'Choose finite walls to test this prediction.'
      return 'With finite walls, set the width to 1.0 nm and the wall height to 2 eV, and choose n = 1.'
    },
  },
  {
    id: 'count',
    minLevel: 'intermediate',
    question: 'With infinitely high walls there is a level for every n. A well 1.0 nm wide has walls 2 eV high instead. How many states does it hold?',
    task: 'With finite walls 2 eV high and a width of 1.0 nm, read how many states are bound.',
    options: [
      { id: 'few', label: 'A few: only those with energies below the top of the walls' },
      { id: 'all', label: 'Infinitely many, as with infinitely high walls' },
      { id: 'one', label: 'Only one, the lowest: any other would escape' },
    ],
    correct: 'few',
    explanation: 'It holds three states, with energies 0.229, 0.887 and 1.81 eV. A bound state must decay inside the walls, which needs an energy below V₀ = 2 eV; above it, the electron is free to leave. Deeper or wider wells hold more: the number is ⌈2z₀/π⌉, where z₀ = (L/2)√(2mV₀)/ħ grows with both the width and the height.',
    evidence: observedWhen((views) => viewed(views, (v) => finite(v, SETTINGS.wide, SETTINGS.height))),
    hint: (views) => {
      if (views.length < 2 || viewed(views, (v) => finite(v, SETTINGS.wide, SETTINGS.height))) return null
      if (!viewed(views, (v) => v.walls === 'finite')) return 'Choose finite walls to test this prediction.'
      return 'With finite walls, set the width to 1.0 nm and the wall height to 2 eV.'
    },
  },
  {
    id: 'shallow',
    minLevel: 'advanced',
    question: 'The well is made only 0.2 nm wide, with walls only 0.5 eV high, far below the 9.40 eV lowest energy of a box this narrow with infinite walls. Does it still hold the electron in a bound state?',
    task: 'With finite walls, set the width to 0.2 nm and the wall height to 0.5 eV, and read how many states are bound.',
    options: [
      { id: 'one', label: 'Yes, one: a well in one dimension always holds at least one state, however shallow or narrow' },
      { id: 'none', label: 'No: the walls are far lower than the energy confinement would need' },
      { id: 'zero', label: 'Only a state of zero energy, at the bottom of the well' },
    ],
    correct: 'one',
    explanation: 'It holds one state, at 0.444 eV, just below the top of the walls. The state is barely held: it spends 79 % of its time inside the walls, and its tails decay over about 0.82 nm, four times the width of the well. In one dimension the matching condition always has a solution for the lowest state, however small z₀ is, so any well binds at least one state. In three dimensions this is no longer true: a well must be deep and wide enough to bind anything.',
    evidence: observedWhen((views) => viewed(views, (v) => finite(v, SETTINGS.shallowWidth, SETTINGS.shallowHeight))),
    hint: (views) => {
      if (views.length < 2 || viewed(views, (v) => finite(v, SETTINGS.shallowWidth, SETTINGS.shallowHeight))) return null
      if (!viewed(views, (v) => v.walls === 'finite')) return 'Choose finite walls to test this prediction.'
      return 'With finite walls, set the width to 0.2 nm and the wall height to 0.5 eV.'
    },
  },
]
