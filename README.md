<p align="center"><img src="docs/brand/quantica-stacked-on-light.svg#gh-light-mode-only" alt="Quantica" height="150"><img src="docs/brand/quantica-stacked-on-dark.svg#gh-dark-mode-only" alt="Quantica" height="150"></p>

# Quantica

*Explore the quantum world through experiments.*

An interactive learning app for the foundations of quantum physics: why classical predictions fail, single events that build interference patterns, wave functions and probabilities, measurement and spin. Learners predict what an experiment will show, run it, and then discover the mathematics that explains the evidence.

It is the third app in a family with [Physica](https://bowo-prasetyo.github.io/physics-lab/) (space, time and motion) and [Glass Qubit](https://bowo-prasetyo.github.io/quantum-lab/) (quantum computing). It shares their principles, including privacy. Its project skeleton was copied once from Physica; after that the code is independent.

## Status

The foundation (roadmap P0) is in place: the project skeleton, the engine's foundations with their validation tests, statistical prediction rules in the shared prediction cards, and the four kinds of *Meaning* statement. No learning experiment is built yet; a template experiment, available in development only, shows every shared part working together. The first four experiments are roadmap P1.

The site is at https://bowo-prasetyo.github.io/quantum-mechanics/ and is published on every merge to `main`; until the first experiment is built, it shows the catalogue of planned experiments.

The documents the code is written against, all agreed:

- [Product vision, principles, audiences and learning outcomes](docs/product/PRODUCT_VISION.md)
- [Curriculum roadmap and decision rules](docs/product/CURRICULUM_ROADMAP.md)
- [Scientific validation policy](docs/science/SCIENTIFIC_VALIDATION.md)
- [Sister apps: the three-app family document](docs/product/FAMILY.md)

The logo, palette and their rules: [brand identity](docs/brand/BRAND_IDENTITY.md).

How the code is organised, and how to add an experiment: [architecture](docs/engineering/ARCHITECTURE.md). How translation works, and the terms each language uses: [internationalization](docs/engineering/INTERNATIONALIZATION.md). House rules for changes: [CLAUDE.md](CLAUDE.md).

## Experiments

<!-- catalogue:start (generated from src/modules.ts by `npm run docs:catalogue`; do not edit by hand) -->
Ten of the eleven planned experiments built, across eight modules.

**Module 1 · The breakdown of classical physics.** Observations that classical physics cannot explain, and the quantised energy that does.

- [Photoelectric effect](https://bowo-prasetyo.github.io/quantum-mechanics/#/classical/photoelectric): Shine light of different colours and brightness on a metal. Which light ejects electrons, and how fast do they leave?
- [Blackbody radiation](https://bowo-prasetyo.github.io/quantum-mechanics/#/classical/blackbody): Heat an object and compare the light it gives off with what classical physics predicts.

**Module 2 · Wave–particle duality.** Single detection events that build an interference pattern, for light and for matter.

- [Double-slit experiment](https://bowo-prasetyo.github.io/quantum-mechanics/#/duality/double-slit): Send electrons through two slits one at a time and watch where each one lands. Does a pattern appear?

**Module 3 · The wave function.** A state that predicts probabilities: amplitude, phase, superposition and the Schrödinger equation.

- [Wave-packet evolution](https://bowo-prasetyo.github.io/quantum-mechanics/#/wave-function/wave-packet): Release a quantum particle and follow its wave function. Does it keep the same width as it moves?

**Module 4 · Quantum systems and energy.** What the Schrödinger equation implies: bound states, quantised energies and tunnelling.

- [Particle in a box](https://bowo-prasetyo.github.io/quantum-mechanics/#/systems/particle-in-a-box): Trap a particle between two walls. Which energies can it have, and what happens when the box gets narrower?
- [Quantum tunnelling](https://bowo-prasetyo.github.io/quantum-mechanics/#/systems/tunnelling): Send a particle at a barrier higher than its energy. Can it be found on the other side?
- [Harmonic oscillator](https://bowo-prasetyo.github.io/quantum-mechanics/#/systems/harmonic-oscillator): A particle held by a spring-like force: why are its energy levels equally spaced, and why is the lowest one not zero?

**Module 5 · Measurement and uncertainty.** The Born rule tested: probabilities of outcomes, expectation values and the spreads of results.

- [Measurement and uncertainty](https://bowo-prasetyo.github.io/quantum-mechanics/#/measurement/uncertainty): Measure position or momentum on many identically prepared particles. How are the spreads of the results related?

**Module 6 · Angular momentum and spin.** Quantised outcomes with no classical counterpart, measured along different axes.

- [Stern–Gerlach experiment](https://bowo-prasetyo.github.io/quantum-mechanics/#/spin/stern-gerlach): Send atoms through a magnet and measure their spin along different axes. How many outcomes appear?

**Module 7 · Composite systems and entanglement.** Correlations between two particles that no properties fixed in advance can produce.

- [Bell test](https://bowo-prasetyo.github.io/quantum-mechanics/#/entanglement/bell-test): Measure pairs of particles at angles you choose. Can properties fixed in advance explain the correlations?

**Module 8 · Atoms.** The theory explaining real matter: the energy levels and orbitals of atoms.

- Hydrogen atom (planned): Explore the energy levels and orbitals of the simplest atom.
<!-- catalogue:end -->

## Development

Node 22 or later.

```bash
npm install
```

```bash
npm run dev
```

The development server includes the template experiment at `#/template`. Before pushing, run what CI runs:

```bash
npm test
```

```bash
npm run audit:localization && npm run audit:localization:runtime
```

```bash
npm run build
```

The browser smoke test (Chromium with axe accessibility checks) runs against a build that includes the template:

```bash
VITE_TEMPLATE=1 npm run build && npm run test:browser
```

## Privacy

No accounts, tracking or analytics. Nothing about a learner is sent anywhere. The app stores only the chosen language, theme and mathematical level in the browser.

## License

[MIT](LICENSE)
