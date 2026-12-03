# Changelog

## Unreleased

### P1: the first four experiments

- **Photoelectric effect** (Module 1): wavelength, brightness and an abstract work function; Einstein's exact model. Predictions on colour against brightness and on the slope h/e. It uses no published measurements yet: the sources could not be checked from the build environment, so the page compares nothing with data and says so.
- **Double slit** (Module 2): electrons detected one at a time from the exact Fraunhofer pattern, with a seeded generator; both slits or which-path. Statistical predictions decided by χ² event counts with a measured margin; fringe spacing against energy.
- **Wave-packet evolution** (Module 3): a free Gaussian packet evolved by a Crank–Nicolson solver validated against the exact free spreading and the box's stationary states.
- **Particle in a box** (Module 4): exact stationary states and an animated two-state superposition; predictions on width, stationary densities, the swing and nodes.
- Each page has predictions at all three levels, four-kind *Meaning*, share links, screen-reader descriptions of its plots, and English, Bahasa Indonesia and Japanese text.
- Engine: diffraction, bound states, the Schrödinger solver, photoemission, the electron mass (CODATA 2018) and an event count for telling distributions apart. Prediction cards gain `decidedWhenAll` and `decidedByAny`.

### Publishing and family

- The site is published to GitHub Pages at https://bowo-prasetyo.github.io/quantum-mechanics/ on every merge to `main`. The template experiment is never part of it.
- The three-app family document is marked agreed, with the same text in Physica, Glass Qubit and Quantum Mechanics.

### P0: foundation

- Project skeleton, copied once from Physica: Vue 3, TypeScript and Vite; the catalogue in `src/modules.ts`; the shared experiment page layout; English, Bahasa Indonesia and Japanese with completeness tests; strict localisation audits; conventions, layout and number-output tests; house rules in `CLAUDE.md`; a GitHub Pages workflow.
- Engine foundations with validation tests: complex linear algebra, a seeded random generator, statistics, sampling with Born-rule convergence tests, measurement, 1D grids and exact constants.
- Statistical prediction rules in the shared prediction cards: a prediction declares the events that decide it and unlocks only when a run reaches them.
- The four kinds of *Meaning* statement and the four kinds of result, with their tests.
- A template experiment for authors (development and CI only), which is the P0 acceptance test.
- The four starting documents marked agreed; the family document synced with Physica and Glass Qubit.
