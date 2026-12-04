# Curriculum roadmap

> Status: **agreed** (December 2026), merged by the product owner in [quantum-mechanics#1](https://github.com/bowo-prasetyo/quantum-mechanics/pull/1). Change it in a pull request of its own.

## Purpose

This document turns the eight-module curriculum map in the [product vision](PRODUCT_VISION.md) into an order of work, and sets the decision rules every experiment must pass before it is built. It is a direction-setting roadmap, not a release-date commitment: horizons describe sequence, not calendar dates.

The coverage table below is updated as experiments ship.

## Coverage principles

These are Physica's, unchanged:

- A topic is **covered** only when an implemented experiment lets learners predict and see evidence for it.
- A topic is **partially covered** when an experiment establishes a foundation but does not teach the broader subject.
- A topic is **planned** when it needs a dedicated learning experience, not merely a mention in a list.
- Practice alone is not coverage, and a link to Physica or Glass Qubit is not coverage.
- The three levels investigate the same phenomenon; levels are never a substitute for a missing topic.

## Coverage today

| Module | Experiments | Covered | Planned next |
|---|---|---|---|
| 1 · Breakdown of classical physics | Photoelectric effect; Blackbody radiation | Threshold and K_max = hf − φ in Einstein's model; the slope h/e compared with Millikan's 1916 measurements on sodium. No named metals or measured work functions. The blackbody spectrum against the classical prediction that diverges at short wavelengths; Wien's peak b/T; σT⁴; a mode's average energy with steps of hf; visible light at room temperature. Exact model only: no measured spectra yet | — |
| 2 · Wave–particle duality | Double slit | Single-particle interference and which-path information; λ = h/p tested against Davisson and Germer's published electron diffraction; interference of C₆₀ molecules from Arndt and colleagues' published measurements | — |
| 3 · The wave function | Wave-packet evolution | Free evolution and spreading of a packet | — |
| 4 · Quantum systems and energy | Particle in a box; Quantum tunnelling; Harmonic oscillator | Quantised energy, stationary states, superpositions in an infinite well; with finite walls, lower energies, a finite number of bound states (always at least one) and probability inside the walls; transmission through a rectangular barrier below and above its height, its steep dependence on width and height, and resonance above the barrier; the oscillator's equally spaced levels, its zero-point energy, their scaling with stiffness, a coherent state's classical swing, and probability beyond the turning points | — |
| 5 · Measurement and uncertainty | Measurement and uncertainty | Different results from identically prepared particles; the trade-off between position and momentum spreads, with no measurement of position; the expectation value against single results; σ_x σ_p ≥ ħ/2 as a bound, not an equality; bands in momentum from two packets. Sequential measurements are covered by the Stern–Gerlach experiment (Module 6) | — |
| 6 · Angular momentum and spin | Stern–Gerlach experiment | Two outcomes along every axis, against the classical smear; repeated and perpendicular measurements; erasure of an earlier result (z, x, z); P(up) = cos²(θ/2) at 60°; reversed magnet and the half angle | — |
| 7 · Composite systems (narrowed) | Bell test | Perfect anticorrelation at equal angles, which answers fixed in advance can also explain; the CHSH score above 2 for entangled pairs, built from many pairs, against the local bound; no signalling, each side alone at ½; a local hidden-direction model and the learner's own answer cards at or below 2; Hensen and colleagues' published loophole-free measurement, S = 2.42 ± 0.20 | — |
| 8 · Atoms and applications | — | — | Under *Later* |

## P0 — Foundation

Before any experiment, in this order:

1. **These four documents agreed:** the product vision, this roadmap, the [scientific validation policy](../science/SCIENTIFIC_VALIDATION.md) and the three-app [family document](FAMILY.md), with matching family changes merged in Physica and Glass Qubit.
2. **The project skeleton,** copied once from Physica and then independent: Vue 3, TypeScript and Vite; the single curriculum catalogue; the shared experiment page layout and prediction cards; the three languages (English, Bahasa Indonesia, Japanese) with completeness tests; the localisation audits; the conventions, layout and number-output tests; the house rules (`CLAUDE.md`) adapted to this thread; static deployment to GitHub Pages. Copying is a one-time start, not a shared dependency.
3. **The engine's foundations, with their validation tests:**
   - complex numbers, vectors and small dense matrices (state vectors, inner products, Hermitian and unitary checks);
   - a seeded pseudo-random generator and sampling from a discrete or continuous distribution, with convergence tests against the Born probabilities;
   - one-dimensional grids, normalisation and expectation values.
4. **Prediction rules for statistical evidence** (vision principle 12) built into the shared prediction cards: a prediction declares the evidence that decides it, and its explanation unlocks only when a run has reached it.
5. **The four-kinds marking for *Meaning*** (vision principle 6) in the experiment copy format, with its test.

P0 adds no experiment. Its test is that a placeholder experiment page can be built from the catalogue, in all three languages, with a seeded statistical prediction that unlocks correctly.

*Built:* the template experiment (`src/experiments/template/`, development and CI only) is that placeholder; its test is `TemplateView.test.ts`. See the [architecture](../engineering/ARCHITECTURE.md).

## P1 — The first learning journey: four experiments

The first release has four complete experiments rather than fourteen incomplete ones. Each ships with predictions that unlock only after the decisive run, all three levels, a *Meaning* section with the four kinds of statement marked, shareable setups, and screen-reader descriptions.

### Build order: by validation risk, not catalogue order

The learning path follows the catalogue (photoelectric effect first). The build order follows risk: the experiments with exact models come first, so the engine and the page structure are proven before the hardest numerical work and before the work that depends on sourcing real data.

| Build | Experiment | Module | Model | Why in this position |
|---|---|---|---|---|
| 1 | **Double slit** (flagship) | 2 | Exact far-field (Fraunhofer) intensity for two slits of finite width; detections sampled from it with a seeded generator | Exact model, and the experiment that sets the app's identity: individual events building a distribution (principle 11) and the first statistical prediction (principle 12) |
| 2 | **Particle in a box** | 4 | Exact stationary states and energies of an infinite well; exact time evolution of superpositions | Exact model; introduces stationary states and quantised energy; becomes a benchmark for the solver in build 3 |
| 3 | **Wave-packet evolution** (flagship) | 3 | Numerical: the 1D time-dependent Schrödinger equation by Crank–Nicolson | The largest engineering risk in P1. The solver is validated against the exact spreading of a free Gaussian packet and against build 2's exact box states **before** any experiment relies on it. It then serves tunnelling and the harmonic oscillator in *Next* |
| 4 | **Photoelectric effect** | 1 | Einstein's relation K_max = hf − φ, compared with published measurements | Simple model, but its evidence is real data: Millikan's stopping-voltage measurements and sourced work functions, each with its source and uncertainty recorded before use |

### What each experiment's prediction is designed to confront

| Experiment | First prediction | Common misconception it confronts |
|---|---|---|
| Double slit | If electrons arrive one at a time, will a striped pattern still emerge after many detections? | Interference needs many particles interacting with each other; or each particle goes through one slit, so the pattern is the sum of two single-slit patterns |
| Particle in a box | If the box becomes half as wide, what happens to the ground-state energy? | Energy depends only on the particle, not on its confinement; or it halves rather than quadruples |
| Wave-packet evolution | A free particle's packet is released. Does its width stay the same as it moves? | A quantum particle is a small ball with a definite position that merely moves |
| Photoelectric effect | Dim violet light and bright red light shine on the same metal. Which ejects electrons? | Brighter light always delivers more energy to each electron |

*Built:* all four, in that order. The photoelectric page compares the model's slope h/e with Millikan's published slopes and shows his six sodium points read from his Fig. 6; its work function stays an adjustable model parameter, because measured work functions depend on the surface and none has been checked against a source (see the [scientific validation policy](../science/SCIENTIFIC_VALIDATION.md#sources-for-empirical-values)). The [architecture](../engineering/ARCHITECTURE.md#the-p1-experiments) lists the pages and their predictions.

## Next — ranked

Ranked by Physica's four weights, in order: the thread's structure (what later modules build on comes first); a misconception a prediction can confront; improving an existing experiment before adding one; validation cost. Work from the top. Each item passes the decision rules before development, and its outcomes are ratified in the vision first.

| Rank | Gap | Module | Why here | Likely form |
|---|---|---|---|---|
| 1 | Quantum tunnelling (*built*) | 4 | Reuses the validated solver directly; exact rectangular-barrier transmission is available as a benchmark; strong misconception (a particle below the barrier height can never be found beyond it) | New experiment on the 1D solver |
| 2 | Stern–Gerlach and spin measurement (*built*) | 6 (and 5) | The cleanest entry to measurement: two outcomes, exact cos²(θ/2) probabilities, sequential devices. Modules 5 and 7 build on it. Clearly different from Glass Qubit's Bloch-sphere lessons, because the question is about a physical apparatus and its outcomes | New experiment; exact two-level model with sampling |
| 3 | Measurement, expectation values and uncertainty (*built*) | 5 | Turns the Born rule from a postulate stated in Modules 2–3 into something tested; uncertainty is the most misunderstood idea in the subject (it is not instrument clumsiness) | Probably an extension of Wave-packet evolution (position and momentum distributions of the same state) before a new experiment. Built as the Module 5 page instead, on the same Gaussian states, because measuring single results needs its own controls and evidence |
| 4 | Harmonic oscillator (*built*) | 4 | Reuses the solver; exact eigenstates and coherent states as benchmarks; links quantised energy to a system learners know classically | New experiment, or an extension of Particle in a box with a different potential. Built as a new experiment, with exact curves on the page and the solver benchmarked against them |
| 5 | Blackbody radiation (*built*) | 1 | Historically first, but a harder phenomenon to make predictable and testable in a run than the photoelectric effect; needs a careful classical comparison that diverges | New experiment. Built as one, with the classical curve shown beside Planck's and leaving the plot at short wavelengths, and a graph of a mode's average energy at Intermediate |
| 6 | Finite well (*built*) and matter-wave evidence (Davisson–Germer and large-molecule interference *built*) | 4, 2 | Each extends an existing experiment; matter-wave evidence needs sourced data | Extensions, not new experiments. The finite well is built as finite walls on the Particle in a box page; Davisson and Germer's measurements and the C₆₀ interference of Arndt and colleagues as two published-measurement panels on the Double slit page. The C₆₀ pattern is printed only as a graph, so the page describes it and calculates the wavelength and peak positions from the printed numbers |
| 7 | Bell test (*built*) | 7 (and 6) | The last module on the thread (the vision keeps Module 7 on it only as far as the Bell test); builds directly on the Stern–Gerlach page's spin measurements and cos² probabilities; strong misconceptions (the correlations come from properties fixed when the pair is made; or one measurement sends a signal to the other); its published comparison needs a sourced loophole-free result | New experiment: pairs of spins measured at two chosen angles, sampled with a seeded generator, with the CHSH value built from the runs; a local hidden-variable model the learner can tune against the CHSH bound; a published-measurement panel once its source (Hensen et al. 2015) is checked against the original. It links to Glass Qubit's Bell-pair and correlation lessons for the circuit view; general composite-system formalism (reduced states, partial trace, many-qubit density matrices) stays with Glass Qubit. Built as a new experiment with three sources (entangled pairs, a hidden-direction model, and answer cards the learner writes) and a published-measurement panel from the authors' preprint; the counts for each combination are printed only in a figure, so the page quotes only the printed totals |

## Later — on the map, not planned

Kept visible so they are not forgotten; each is costly to model or validate, or depends on everything above.

- **Hydrogen atom and orbitals (Module 8).** Needs three-dimensional visualisation and a careful choice of what learners can predict and test.
- **Identical particles, the exclusion principle and quantum statistics (Module 8).**
- **Mixed states and density matrices beyond the Bell test,** as general descriptions of ensembles.

## P4 — Educational maturity

As in Physica, and only once there are experiments to support: concept, graph, synthesis and numerical practice; unscored chapter reviews; a teacher guide with a lesson outline per experiment; an anonymous assessment pilot. Each needs its own design document (learning-effectiveness metrics, assessment pilot plan) when it is ranked, not before.

## Building ahead of evidence

Quantum Mechanics starts, as Physica did, without learners to observe. Building comes before measuring, with Physica's conditions:

1. **Build only on the thread,** from the top of *Next*, past the decision rules.
2. **Keep everything measurable:** every experiment ships with predictions that unlock after the decisive run, so it can enter a pilot without rework.
3. **Claim nothing unmeasured.** Documents describe what exists and what it is designed to do, never that it works.
4. **Measure at the first chance:** the first facilitated session with real learners reorders *Next*.

## Roadmap decision rules

Before approving a new experiment, answer:

1. Which specific learning outcome does it support?
2. What misconception or unanswered learner question does it address?
3. What will the learner predict, vary, observe and explain? For a statistical experiment, what evidence decides the prediction, and how many events does it take?
4. Which statements in its *Meaning* are observations, predictions, postulates and interpretations?
5. What assumptions and limits must be made explicit, and is its model exact, numerical, sampled, or a comparison with published data?
6. Does it duplicate a Glass Qubit lesson or a Physica experiment? If the idea is shared, is the question asked here genuinely about physical behaviour rather than computation or classical motion?
7. How will we tell whether learners understood it, including on a new example?
8. Does it improve the sequence, or merely add another simulation?

Prefer improving an existing experiment or filling a prerequisite gap over adding a visually impressive but disconnected topic. Do not set delivery dates or numeric adoption targets until usage and learning baselines exist.
