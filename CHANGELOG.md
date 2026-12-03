# Changelog

## Unreleased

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
