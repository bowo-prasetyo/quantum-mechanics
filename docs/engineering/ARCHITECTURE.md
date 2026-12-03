# Architecture

> Describes the code as built in roadmap P0. Product decisions live in the [vision](../product/PRODUCT_VISION.md) and [roadmap](../product/CURRICULUM_ROADMAP.md); house rules in [CLAUDE.md](../../CLAUDE.md).

The skeleton was copied once from Physica (Vue 3, TypeScript, Vite, hash routing, the shared page layout, translations and audits) and is independent from here on. Three things are new, because quantum outcomes are random: a seeded random engine, statistical prediction rules, and the four kinds of *Meaning* statement.

## Layers

```
src/physics/        engine: framework-free TypeScript, imports nothing outside the folder
src/experiments/    one folder per experiment page, plus the shared prediction and Meaning models
src/components/     shared page parts: PredictionCard, MeaningStatements, ResultKind, ExperimentGuide, …
src/i18n/           interface messages, catalogue and prediction translations, number formatters
src/modules.ts      the catalogue: modules and experiments, the single source for home, titles and README
```

Dependencies point one way: pages use components, the engine and i18n; the engine uses nothing (`src/physics/architecture.test.ts`).

## Engine foundations

| File | What it provides | How it is checked |
|---|---|---|
| `complex.ts`, `linear-algebra.ts` | Complex numbers, kets, operators, inner products, Hermitian and unitary checks, expectation values | Pauli algebra, unitarity of rotations, ⟨σ_z⟩ = cos θ |
| `random.ts` | xoshiro128\*\* seeded by splitmix32; `createRandom(seed)`, `freshSeed()` | Agreement with an independent implementation; χ² uniformity |
| `statistics.ts` | Binomial standard error, `eventsToDistinguish(p₁, p₂)`, Pearson χ² and its critical value | Exact values and known quantiles |
| `sampling.ts` | Drawing outcomes, sequences and counts; inverse-transform sampling of a tabulated density | Born-rule χ² convergence over several seeds; Gaussian fractions |
| `measurement.ts` | Born probabilities in an orthonormal basis; projective measurement | cos²(θ/2); global versus relative phase; repeated measurement |
| `grid.ts` | 1D grids, trapezoid integration, normalisation, ⟨x⟩, spread, probability in a region | Second-order convergence; Gaussian moments |
| `constants.ts` | Exact SI constants | CODATA values |

Tolerances are in `tolerances.ts` and match the [scientific validation policy](../science/SCIENTIFIC_VALIDATION.md).

## Statistical predictions

A prediction (`src/experiments/prediction.ts`) has an `evidence` function: a pure function of the runs so far that returns `none`, `collecting` (with events and required) or `decided`. `PredictionCard` moves from *Predict* to *Collect evidence* when the learner locks in, shows a progress bar and "not decided yet" while collecting, and shows the explanation only when the evidence is decided.

- `decidedAfter(required, count)` is for statistical predictions. `required` usually comes from `eventsToDistinguish(p₁, p₂)`: the number of events after which the correct option's frequency and the nearest wrong option's are more than 1.96 combined standard deviations apart. The reason for each number is written beside it and tested.
- `observedWhen(test)` is for deterministic predictions that one run settles.

## Meaning and result kinds

Each experiment's `meaning.ts` lists its statements in English with their kind; `MeaningStatements.vue` groups them in a fixed order, names each kind in words and line style (never colour alone), and translates them through the page's `copy.ts`. `meaning.test.ts` requires at least one observation and one prediction, and rejects interpretations written as settled fact. `ResultKind` labels every experiment view as a published measurement, exact model, numerical model or simulated sample.

## The template experiment

`src/experiments/template/` is a complete example page: one two-outcome measurement, repeated, with a P(up) slider, seeded runs of 1, 10 or 100 events, a strip of outcomes, the frequency against P with its ±σ band, and three statistical predictions. It is the P0 acceptance test (`TemplateView.test.ts`): in every language, a prediction stays undecided at 80 events and unlocks at 90 events (89 needed to tell 0.7 from 0.5), and the same seed with the same presses replays the same outcomes.

The route exists only when `import.meta.env.DEV` or `VITE_TEMPLATE=1` (`src/router.ts`). Tests run in development mode; CI's browser job builds with `VITE_TEMPLATE=1`; the deployed site has no template.

## Adding an experiment

1. Give it a `path` in `src/modules.ts` and add its route in `src/router.ts`; run `npm run docs:catalogue`.
2. Copy `src/experiments/template/` and rename. Replace the model (add engine functions under `src/physics/` with validation tests first), the predictions and their evidence rules, the Meaning statements and the text.
3. Translate: prediction text in `src/i18n/experiment-content.ts`, page text in the page's `copy.ts`. The completeness tests and both audits tell you what is missing.
4. Run everything in [Before you push](../../CLAUDE.md#before-you-push).

## Tests that guard the structure

| Test | Guards |
|---|---|
| `experiments/layout.test.ts` | Section order, collapsed Mathematics and Meaning, share links |
| `experiments/meaning.test.ts` | The four kinds of statement |
| `experiments/number-output.test.ts` | Share links read back in every language; TeX keeps English digits |
| `conventions.test.ts` | No inline translations, no `toFixed` in template text, randomness only from the seeded generator, a result kind on every page |
| `i18n/*` | Key parity, catalogue and prediction translations, strict runtime audit |
| `scripts/audit-localization.mjs` | No English text written into a template |
| `scripts/browser-smoke.mjs` | Real-browser checks and axe (WCAG 2.1 AA) in both themes and at phone and desktop widths |
