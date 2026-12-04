/**
 * Catalogue of learning modules and their experiments.
 *
 * Quantum Mechanics follows one thread: from the failure of classical
 * predictions to the quantum description of a physical system
 * (docs/product/PRODUCT_VISION.md). Each module's `role` says where it sits on
 * that thread. The experiments listed are the ones the roadmap plans; an
 * experiment gets a `path` only when it is built.
 *
 * This file is the single source for the catalogue: the home page, the
 * translated catalogues (keyed by experiment id), the document titles and the
 * README's catalogue are all checked against it.
 */

export interface ExperimentEntry {
  /** Stable identifier, used for translations and for the experiment's folder. */
  readonly id: string
  readonly title: string
  readonly summary: string
  /** Route path once the experiment is built; omitted while it is planned. */
  readonly path?: string
}

export interface ModuleEntry {
  readonly number: number
  readonly title: string
  /** One sentence: the module's place in the thread. */
  readonly role: string
  readonly experiments: readonly ExperimentEntry[]
}

export const MODULES: readonly ModuleEntry[] = [
  {
    number: 1,
    title: 'The breakdown of classical physics',
    role: 'Observations that classical physics cannot explain, and the quantised energy that does.',
    experiments: [
      { id: 'photoelectric', title: 'Photoelectric effect', summary: 'Shine light of different colours and brightness on a metal. Which light ejects electrons, and how fast do they leave?', path: '/classical/photoelectric' },
      { id: 'blackbody', title: 'Blackbody radiation', summary: 'Heat an object and compare the light it gives off with what classical physics predicts.', path: '/classical/blackbody' },
    ],
  },
  {
    number: 2,
    title: 'Wave–particle duality',
    role: 'Single detection events that build an interference pattern, for light and for matter.',
    experiments: [
      { id: 'double-slit', title: 'Double-slit experiment', summary: 'Send electrons through two slits one at a time and watch where each one lands. Does a pattern appear?', path: '/duality/double-slit' },
    ],
  },
  {
    number: 3,
    title: 'The wave function',
    role: 'A state that predicts probabilities: amplitude, phase, superposition and the Schrödinger equation.',
    experiments: [
      { id: 'wave-packet', title: 'Wave-packet evolution', summary: 'Release a quantum particle and follow its wave function. Does it keep the same width as it moves?', path: '/wave-function/wave-packet' },
    ],
  },
  {
    number: 4,
    title: 'Quantum systems and energy',
    role: 'What the Schrödinger equation implies: bound states, quantised energies and tunnelling.',
    experiments: [
      { id: 'particle-in-a-box', title: 'Particle in a box', summary: 'Trap a particle between two walls. Which energies can it have, and what happens when the box gets narrower?', path: '/systems/particle-in-a-box' },
      { id: 'tunnelling', title: 'Quantum tunnelling', summary: 'Send a particle at a barrier higher than its energy. Can it be found on the other side?', path: '/systems/tunnelling' },
      { id: 'harmonic-oscillator', title: 'Harmonic oscillator', summary: 'A particle held by a spring-like force: why are its energy levels equally spaced, and why is the lowest one not zero?', path: '/systems/harmonic-oscillator' },
    ],
  },
  {
    number: 5,
    title: 'Measurement and uncertainty',
    role: 'The Born rule tested: probabilities of outcomes, expectation values and the spreads of results.',
    experiments: [
      { id: 'measurement-uncertainty', title: 'Measurement and uncertainty', summary: 'Measure position or momentum on many identically prepared particles. How are the spreads of the results related?', path: '/measurement/uncertainty' },
    ],
  },
  {
    number: 6,
    title: 'Angular momentum and spin',
    role: 'Quantised outcomes with no classical counterpart, measured along different axes.',
    experiments: [
      { id: 'stern-gerlach', title: 'Stern–Gerlach experiment', summary: 'Send atoms through a magnet and measure their spin along different axes. How many outcomes appear?', path: '/spin/stern-gerlach' },
    ],
  },
  {
    number: 7,
    title: 'Composite systems and entanglement',
    role: 'Correlations between two particles that no properties fixed in advance can produce.',
    experiments: [
      { id: 'bell-test', title: 'Bell test', summary: 'Measure pairs of particles at angles you choose. Can properties fixed in advance explain the correlations?', path: '/entanglement/bell-test' },
    ],
  },
  {
    number: 8,
    title: 'Atoms',
    role: 'The theory explaining real matter: the energy levels and orbitals of atoms.',
    experiments: [
      { id: 'hydrogen', title: 'Hydrogen atom', summary: 'Explore the energy levels and orbitals of the simplest atom.' },
    ],
  },
]

/**
 * The template experiment: a working example of the shared page layout,
 * statistical predictions and the four kinds of Meaning statement, for authors
 * to copy. It is not part of the catalogue or the learning path, and is built
 * into the app only in development and tests (see router.ts).
 */
export const TEMPLATE_EXPERIMENT = {
  id: 'template',
  title: 'Template experiment: one two-outcome measurement',
  summary: 'A worked example of the experiment page for authors. Not part of the learning path.',
  path: '/template',
} as const satisfies ExperimentEntry

/** Every built experiment, in catalogue order. */
export const IMPLEMENTED_EXPERIMENTS: readonly (ExperimentEntry & { readonly path: string; readonly module: number })[] = MODULES.flatMap((module) =>
  module.experiments.flatMap((experiment) => (experiment.path ? [{ ...experiment, path: experiment.path, module: module.number }] : [])),
)

/** Every experiment page the app can render: the built experiments and, in development and tests, the template. */
export function experimentPages(includeTemplate: boolean): readonly (ExperimentEntry & { readonly path: string })[] {
  return includeTemplate ? [...IMPLEMENTED_EXPERIMENTS, TEMPLATE_EXPERIMENT] : IMPLEMENTED_EXPERIMENTS
}
