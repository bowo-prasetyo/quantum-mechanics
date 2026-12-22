# Architecture

> Describes the code as built in roadmap P0 and P1. Product decisions live in the [vision](../product/PRODUCT_VISION.md) and [roadmap](../product/CURRICULUM_ROADMAP.md); house rules in [CLAUDE.md](../../CLAUDE.md).

The skeleton was copied once from Physica (Vue 3, TypeScript, Vite, routing, the shared page layout, translations and audits) and is independent from here on. Three things are new, because quantum outcomes are random: a seeded random engine, statistical prediction rules, and the four kinds of *Meaning* statement. Every page has an address of its own in each language, written as a page by the build ([ADDRESSES.md](ADDRESSES.md)).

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
| `statistics.ts` | Binomial standard error and probabilities, `decisionAccuracy`, `eventsToDecide(p, wrong)`, `eventsToTellApart(options)`, `eventsToDistinguish(p₁, p₂)`, Pearson χ² and its critical value, `bhattacharyyaCoefficient`, `logLikelihoodRatio`, `eventsToDecideDistributions(p, wrong)`, `eventsToTellDistributionsApart(options)` | Exact values and known quantiles; exact multinomial sums; seeded decision rates |
| `sampling.ts` | Drawing outcomes, sequences and counts; inverse-transform sampling of a tabulated density | Born-rule χ² convergence over several seeds; Gaussian fractions |
| `measurement.ts` | Born probabilities in an orthonormal basis; projective measurement | cos²(θ/2); global versus relative phase; repeated measurement |
| `grid.ts` | 1D grids, trapezoid integration, normalisation, ⟨x⟩, spread, probability in a region | Second-order convergence; Gaussian moments |
| `constants.ts` | Exact SI constants; the electron mass and the atomic mass constant (CODATA 2018, measured) | CODATA values |
| `diffraction.ts` | De Broglie wavelength (relativistic for electrons; h/(Mv) for a whole body such as a molecule), exact Fraunhofer two-slit intensity with finite slit width, the which-path incoherent sum, screen bin probabilities | Single-slit and cos² limits, fringe spacing λL/d, known wavelengths at 100 eV and 50 keV, h/(Mv) against the electron's wavelength at low speed and C₆₀'s printed 2.5 pm, bins summing to one |
| `bound-states.ts` | Infinite well: E_n, eigenfunctions, exact time evolution of superpositions, ⟨x⟩(t) | Orthonormality, n − 1 nodes, stationary densities, the period h/(E₂ − E₁) |
| `finite-well.ts` | Finite square well in units of a and ħ²/(2ma²): the number of bound states, the roots of the matching conditions, states, the probability beyond the walls, the decay constant, ⟨1|ξ|2⟩ | Continuity of ψ and ψ′, finite differences, orthonormality and nodes, eigenvalues of the discretised Hamiltonian, the infinite-well limit, grid integration, the Crank–Nicolson solver |
| `schrodinger.ts` | 1D Crank–Nicolson solver (tridiagonal), Gaussian packets, the exact free-packet width, `MIN_POINTS_PER_WAVELENGTH` | Exact free spreading and drift, box eigenstates stationary, second-order convergence, norm conserved, at the experiment's own resolution |
| `barrier.ts` | Exact transmission through a rectangular barrier (below, at and above its height), the thick-barrier approximation, and the transmission of a Gaussian packet averaged over its wave numbers | Independent Runge–Kutta integration of the time-independent equation to 10⁻⁸, continuity at E = V₀, limits, resonance at qa = π |
| `spin.ts` | Spin ½ along an axis in the x–z plane: up and down states, σθ, the rotation exp(−iασy/2), cos²((θ₂ − θ₁)/2), the unpolarised beam | Orthonormal eigenstates of a Hermitian σθ, Born probabilities against the closed form at every angle, orthogonal opposite directions, −1 after a full turn, z–x–z gives ½ |
| `bell.ts` | Two spins: the singlet as a tensor-product ket, its joint Born probabilities and correlation −cos(a − b); the hidden-direction model; answer cards; the CHSH score, the local bound 2 and Tsirelson's 2√2; the exact distribution of a measured |S| and `pairsToTellScoresApart(options)`; seeded sampling of pairs | Joint probabilities against the closed form, the correlation against ⟨σa ⊗ σb⟩, no signalling, Tsirelson's bound on a grid, the hidden-direction model against integration, |S| = 2 for every card, sampled frequencies, the distribution of |S| against a direct sum |
| `oscillator.ts` | The harmonic oscillator in units of x₀ and ħω: energies, Hermite-function states, turning points and the probability beyond them, a two-level superposition, the coherent state | Orthonormality, the eigenvalue equation, nodes, virial balance, erfc(1), the coherent state against its expansion, and the Crank–Nicolson solver against all of these |
| `position-momentum.ts` | One or two Gaussian packets at the moment they are prepared: position and momentum densities, exact spreads, σ_x σ_p, ħc in eV nm | Grid moments, a numerical Fourier transform, σ_x σ_k = ½ for one packet and never below it, momentum zeros of two packets |
| `blackbody.ts` | Planck's law and the classical Rayleigh–Jeans law, the average energy of a mode with steps hf, Wien's peak, σT⁴, the fraction of the power below a wavelength | CODATA b, σ and c₂ from the exact constants, the peak, π∫B_λ dλ = σT⁴, modes times average energy, the Boltzmann sum, direct integration of the fraction |
| `photoemission.ts` | Einstein's relation: photon energy, threshold, K_max, stopping voltage, slope h/e, emission rate | Threshold, slope h/e, K_max independent of intensity |

Tolerances are in `tolerances.ts` and match the [scientific validation policy](../science/SCIENTIFIC_VALIDATION.md).

## Statistical predictions

A prediction (`src/experiments/prediction.ts`) has an `evidence` function: a pure function of the runs so far that returns `none`, `collecting` (with events and required) or `decided`. `PredictionCard` moves from *Predict* to *Collect evidence* when the learner locks in, shows a progress bar and "not decided yet" while collecting, and shows the explanation only when the evidence is decided.

- `decidedAfter(required, count)` is for statistical predictions. `required` usually comes from `eventsToTellApart(options)`: the fewest events from which the observed frequency lands nearest the true probability in at least 95 % of samples, whichever option is true, at that number and every larger one, by the exact binomial distribution. `eventsToDistinguish(p₁, p₂)` is the same for two probabilities. Do not use `eventsToDecide(p, wrong)`, its building block, for a card: it takes one option as true, so its number depends on the answer. The reason for each number is written beside it and tested.
- `eventsToTellDistributionsApart(options)` is the same idea for whole distributions: the events after which a sample is most likely under the true distribution in at least 95% of samples, whichever is true. It is a proven bound (Chernoff, through the Bhattacharyya coefficient), exact however sparse the outcomes, so a page needs no margin; the double slit and the measurement page still check their own use by seeded simulation. The double slit keeps a floor of `MIN_DETECTIONS = 100` so the stripes are visible.
- `decidedWhenAll(tallies)` and `decidedByAny(tallies)` combine several `{events, required}` tallies: a prediction that compares two setups needs enough events in both, or one that either of two runs can settle.
- `observedWhen(test)` is for deterministic predictions that one run settles.

Model values wait for the evidence. Beside a simulated sample, a model value that bears on a prediction (an expected curve, a model probability, spread or score) stays hidden while that prediction is open: `openPredictions(predictions, runs, level)` lists the predictions shown at the learner's level and not yet decided, and `modelMayShow(open, bearsOn)` says whether a value may show. Each page's `predictions.ts` says which predictions its model values bear on for the current setup (`predictionsAt` on Stern–Gerlach, `modelBearsOn` on the Bell test, double slit and measurement uncertainty); a hidden value shows "—" with the note `experiment.modelWaits`. *Mathematics* is reference and stays open; its heading asks learners to open it after the run.

## Meaning and result kinds

Each experiment's `meaning.ts` lists its statements in English with their kind; `MeaningStatements.vue` groups them in a fixed order, names each kind in words and line style (never colour alone), and shows observations in two groups, in the model and in the laboratory, from each observation's `source`. It translates them through the page's `copy.ts`. `meaning.test.ts` requires at least one observation and one prediction, checks that each observation's text fits its source, and rejects interpretations written as settled fact. `ResultKind` labels every experiment view as a published measurement, exact model, numerical model or simulated sample.

## The template experiment

`src/experiments/template/` is a complete example page: one two-outcome measurement, repeated, with a P(up) slider, seeded runs of 1, 10 or 100 events, a strip of outcomes, the frequency against P with its ±σ band, and three statistical predictions. It is the P0 acceptance test (`TemplateView.test.ts`): in every language, a prediction stays undecided at 80 events and unlocks at 90 events (89 needed to tell 0.7 from 0.5), and the same seed with the same presses replays the same outcomes.

The route exists only when `import.meta.env.DEV` or `VITE_TEMPLATE=1` (`src/router.ts`). Tests run in development mode; CI's browser job builds with `VITE_TEMPLATE=1`; the deployed site has no template.

## The P1 experiments

| Page | Path | Result kind | Predictions (level) |
|---|---|---|---|
| Photoelectric effect | `/classical/photoelectric` | Exact model; published measurement (Millikan 1916, in `published.ts`) | Colour and intensity (beginner); slope of V_s against f, and Millikan's points against h/e (intermediate) |
| Blackbody radiation | `/classical/blackbody` | Exact model | The peak at 3000 and 6000 K, and the classical prediction at short wavelengths (beginner); total power at 1500 and 3000 K, and a mode's average energy (intermediate); visible light at room temperature (advanced) |
| Double slit | `/duality/double-slit` | Simulated sample | Stripes and which-path (beginner), decided by a likelihood comparison with a proven bound on the events needed; what Arndt and colleagues recorded with C₆₀ molecules (beginner); fringe spacing against energy, Davisson and Germer's published electron beams against λ = h/p, and the C₆₀ wavelength against the molecule and the slits (intermediate) |
| Wave-packet evolution | `/wave-function/wave-packet` | Numerical model | Width and the narrow packet (beginner); speed (intermediate) |
| Particle in a box | `/systems/particle-in-a-box` | Exact model | Width, stationary state and lowering the walls (beginner); the swinging superposition, probability inside finite walls and how many states they hold (intermediate); nodes and a shallow, narrow well (advanced) |
| Harmonic oscillator | `/systems/harmonic-oscillator` | Exact model | Equal spacing, the ground-state energy and a four times stiffer spring (beginner); the coherent state's swing (intermediate); beyond the turning points (advanced) |
| Measurement and uncertainty | `/measurement/uncertainty` | Simulated sample | Repeated position measurements, the momentum spread of a narrow and a wide packet, and the expectation value of two packets (beginner); two packets' momentum spread and σ_x σ_p (intermediate); bands in momentum (advanced) |
| Stern–Gerlach experiment | `/spin/stern-gerlach` | Simulated sample | Two spots, repeat along z, perpendicular, and erasure with three magnets (beginner); three quarters at 60° (intermediate); the reversed magnet (advanced) |
| Bell test | `/entanglement/bell-test` | Simulated sample; published measurement | Always opposite at equal angles, S above 2 for entangled pairs, and Hensen and colleagues' measured S (beginner); each side alone at ½, and the hidden-direction model at 2 (intermediate); every answer card gives |S| = 2 (advanced) |
| Quantum tunnelling | `/systems/tunnelling` | Numerical model, compared with the exact packet transmission | Below the barrier, doubling its width and doubling its height (beginner); above the barrier (intermediate); resonance above the barrier (advanced) |

Each keeps its setup in the link (`useQuerySync`), the double slit also its seed. Shared pieces: `plot.ts` (scales, paths and ticks for the SVG plots), `copy.ts` (`createLocalizer` for a page's dictionary) and the `.lab-*` classes in `styles/lesson.css`. Test helpers end in `.testing.ts` (`copy-check.testing.ts` for dictionary completeness, `mount.testing.ts` for mounting a page and driving its cards, sliders and an animation clock) and are excluded from the app build.

The wave-packet grid keeps at least 30 points per wavelength at the highest energy (`MIN_POINTS_PER_WAVELENGTH`), and a run stops before probability reaches the grid's edges; the page shows how much is there. The tunnelling page uses the same rule on a wider grid (−60 to 60 nm) and ends a run when the packet has left the barrier, so its transmitted and reflected probabilities are final.

## Adding an experiment

1. Give it a `path` in `src/modules.ts` and add its route in `src/router.ts`; run `npm run docs:catalogue`. The build then writes its page in every language and lists it in the sitemap.
2. Copy `src/experiments/template/` (or the P1 page closest to yours) and rename. Replace the model (add engine functions under `src/physics/` with validation tests first), the predictions and their evidence rules, the Meaning statements and the text.
3. Translate: prediction text in `src/i18n/experiment-content.ts`, page text in the page's `copy.ts`, using the terms in the [Indonesian](glossary-id.md) and [Japanese](glossary-ja.md) glossaries, and add both to `src/i18n/translation-corpus.testing.ts`. The completeness tests, the glossary test and both audits tell you what is missing or inconsistent; [the internationalization guide](INTERNATIONALIZATION.md) says how translation works. Formulas hold symbols, not words ([family document](../product/FAMILY.md), principle 6): a word in a formula becomes a symbol defined in the text beside it ("the probability P′(x) has no cross term"), and a condition goes in brackets, `(L = 1\,\text{nm})`, not after *at* or *for*. Only unit symbols (nm, eV, fs, erg, statV…), abbreviations and operator names (sinc, erfc, Re) that Indonesian and Japanese texts also write unchanged may appear as text; the lists are in `src/formula-notation.testing.ts`.
4. Run everything in [Before you push](../../CLAUDE.md#before-you-push).

## Tests that guard the structure

| Test | Guards |
|---|---|
| `experiments/layout.test.ts` | Section order, collapsed Mathematics and Meaning, share links |
| `experiments/meaning.test.ts` | The four kinds of statement |
| `experiments/number-output.test.ts` | Share links read back in every language; TeX keeps English digits |
| `formula-notation.test.ts` | No word in a TeX formula except the listed unit symbols, abbreviations and operator names |
| `conventions.test.ts` | No inline translations, no `toFixed` in template text, randomness only from the seeded generator, a result kind on every page |
| `i18n/*` | Key parity, catalogue and prediction translations, terms as in the glossaries, strict runtime audit (formulas included) |
| `scripts/audit-localization.mjs` | No English text written into a template |
| `scripts/browser-smoke.mjs` | Real-browser checks and axe (WCAG 2.1 AA) in both themes and at phone and desktop widths |
