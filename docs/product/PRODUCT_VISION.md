# Product vision, principles, audiences and learning outcomes

> Status: **agreed** (December 2026), merged by the product owner in [quantum-mechanics#1](https://github.com/bowo-prasetyo/quantum-mechanics/pull/1). Its principles are ratified decisions; change them in a pull request of their own.

## Product vision

**Quantica helps learners understand the quantum world by investigating what nature does, predicting what an experiment will show, and discovering the mathematical structure behind the evidence.**

It teaches the physical theory itself: how quantum systems behave, what experiments reveal, how the formalism describes them, and where physical interpretation must stay careful. It is an interactive learning environment, not a general-purpose quantum simulator, not a quantum-computing course and not a digital textbook with animations.

Its defining experience is the same guided cycle of inquiry as its sister app Physica:

1. **Phenomenon:** encounter something observable, such as single electrons arriving at a screen.
2. **Predict:** commit to an expectation before seeing the explanation.
3. **Experiment:** vary meaningful parameters, run, repeat and collect statistics.
4. **Mathematics:** explain the observation with the formalism appropriate to the level: amplitudes, wave functions, operators, matrices, differential equations.
5. **Meaning:** say what the evidence establishes, what the model assumes, which postulates it uses, and which interpretations remain open.

> **The name.** "Quantica" was chosen by the product owner in December 2026, replacing the working name "Quantum Mechanics", which named a subject: hard to search for, and unlike its sisters' brand names (Physica, Glass Qubit). It pairs with Physica as one Latin-sounding word, and reads the same in English, Bahasa Indonesia and Japanese (クアンティカ). The repository keeps the name `quantum-mechanics`.

## What Quantica is about: one thread

The thread is **from the failure of classical predictions to the quantum description of a physical system**: what is observed, how a quantum state predicts it, and what measurement gives. A learner should discover why classical ideas fail before meeting a wave function, and meet the Schrödinger equation as the answer to a question the evidence has raised.

The curriculum map has eight modules. The map is a direction, not a commitment to build all of it; the [roadmap](CURRICULUM_ROADMAP.md) decides what is built, in which order.

| Module | Role in the thread | On the thread now? |
|---|---|---|
| 1 · The breakdown of classical physics | Observations classical physics cannot explain: blackbody radiation, the photoelectric effect, line spectra | Yes |
| 2 · Wave–particle duality | Single detection events that build an interference pattern; matter waves; which-path information | Yes |
| 3 · The wave function | A state that predicts probabilities: amplitude, phase, superposition, normalisation, the Schrödinger equation | Yes |
| 4 · Quantum systems and energy | What the Schrödinger equation implies: bound states, quantised energies, tunnelling | Yes |
| 5 · Measurement and uncertainty | The Born rule, observables, expectation values, uncertainty, sequential measurement | Yes |
| 6 · Angular momentum and spin | Quantised outcomes with no classical counterpart: Stern–Gerlach, spin along different axes | Yes |
| 7 · Composite systems and entanglement | Narrowed to the physics argument: correlations that no local hidden-variable model can produce, tested by a Bell inequality | Partly (see below) |
| 8 · Atoms and applications | The theory explaining real matter: hydrogen, orbitals, quantum numbers, identical particles | Later |

Consequences for product decisions:

- **One thread, held narrowly.** The thread is about understanding a quantum system from evidence. Modules 1 to 6 are on it. Module 7 is on it only as far as the Bell test; the general formalism of composite systems (tensor products as a toolkit, reduced states, density matrices of many qubits) is taught by Glass Qubit, and Quantica links to it instead of repeating it. Module 8 is the thread's natural end, but each of its topics is costly to model and validate, so it waits until Modules 1 to 6 exist.
- **Quantum computing is a sister app's subject.** How quantum properties are used to compute is taught by Glass Qubit. Quantica never teaches gates, circuits or algorithms, and never counts a Glass Qubit lesson towards its own coverage. See [the family document](FAMILY.md).
- **Space, time and motion is a sister app's subject.** Physica teaches classical mechanics, relativity and cosmology. Where an experiment needs a classical idea (momentum, energy, a wave), it states it as a prerequisite and may link to Physica; it does not teach it again.
- **One learning path, built from the catalogue.** The learning path walks the thread chapter by chapter: its chapters are the modules and its steps are the experiments, in catalogue order. A single curriculum catalogue in the code is the source for navigation, the learning path, translations and the README; nothing keeps a second list.
- **Practice follows the method,** as in Physica: practice for a step unlocks only after the learner has tested a prediction in that experiment, asks for transfer rather than recall, and is never scored. Its types, budget and rules are set in the roadmap when practice is first built (P4); until then, every experiment still ships with its predictions.
- **Progress stays with the learner.** Progress is session-only by default. The learner may opt in to remembering it in this browser on this device, with a visible *Forget progress on this device* control whenever remembering is on and a note about shared devices. No accounts, tracking or analytics; nothing about a learner is ever sent anywhere. This is the family's shared privacy principle, not a new decision.

## Product principles

Principles 1 to 10 are Physica's, adapted where quantum mechanics needs it. Principles 11 to 13 are new, because quantum mechanics raises problems that classical physics does not.

### 1. Phenomena before formalism

Begin with something learners can investigate. Introduce a wave function, an operator or an equation when it helps explain what has been observed, not as a barrier to engaging with the phenomenon.

### 2. Prediction before explanation

Every experiment asks for a prediction before the relevant explanation, and the explanation unlocks only after the run that tests it. A correct guess alone is not evidence of understanding.

### 3. Experimentation must change understanding

Controls expose meaningful physical relationships: slit separation, box width, barrier height, measurement axis. Every important interaction helps answer a question, test a prediction, compare cases or reveal a model's limits.

### 4. One phenomenon, increasing mathematical depth

Beginner, Intermediate and Advanced are mathematical depth, not audiences, and **levels add, never hide**: every level investigates the same experiment, and a higher level adds mathematics, questions and problems. No experiment, view or topic is hidden at a lower level. (This follows Physica, not Glass Qubit's reveal-as-you-progress views; the family document records the difference.)

| Level | Treatment |
|---|---|
| Beginner | Visual reasoning, counting and probability, simple algebra, wave functions read qualitatively from their graphs |
| Intermediate | Complex numbers, normalisation, operators and 2×2 matrices, boundary conditions |
| Advanced | Differential equations, eigenvalue problems, Hilbert spaces, tensor products, density matrices |

**Phase at Beginner.** Beginner has no complex numbers, but phase cannot be left out: interference depends on it. At Beginner, phase is met through what it does (a fringe pattern shifts when one path is delayed) and drawn as a rotating arrow whose direction can be read without complex arithmetic. Intermediate names the arrow as a complex amplitude; Advanced writes it as e^{iφ}. Every experiment that depends on phase must state how it is shown at Beginner.

### 5. Make the model and its assumptions visible

State idealisations (infinite walls, a point detector, no decoherence), approximations (far-field diffraction, a finite grid) and domains of validity. Do not present a model result as a universal statement.

### 6. Separate evidence, theory, postulate and interpretation

This principle matters more here than in any other physics subject. Every *Meaning* section distinguishes four kinds of statement:

| Kind | What it is | Example (double slit) |
|---|---|---|
| **Observation** | What the experiment shows, or what was measured in a real laboratory | Single detections at random positions build up a striped distribution |
| **Prediction** | What the mathematical model calculates | The distribution follows \|ψ₁ + ψ₂\|² |
| **Postulate** | An assumption of the theory, not derived from it | The probability of detection is \|ψ\|² (the Born rule) |
| **Interpretation** | A view of what is "really" happening, which the experiment does not settle | Whether the wave function is physical or only knowledge; what happens between emission and detection |

The app never implies that an interpretation is experimentally settled, and never implies that a well-tested prediction is doubtful because its interpretation is debated. In each experiment's text these four kinds are marked, so a test can check that every *Meaning* section has at least an observation and a prediction, and that no interpretation is written as settled fact.

### 7. Scientific correctness is a product requirement

Equations, units, numerical methods, visualisations, labels and explanations must agree. Prefer exact solutions; validate numerical methods against them; document known limitations. The [scientific validation policy](../science/SCIENTIFIC_VALIDATION.md) sets the rules.

### 8. Accessibility without concealing the physics

Keyboard use, screen-reader descriptions of every visual result, WCAG AA contrast, and **never colour alone** to carry meaning. This applies with particular force to phase: the common phase-as-hue colour wheel may be used only together with a second encoding (real and imaginary curves, or phase arrows) that carries the same information.

### 9. The physics engine is independent of its presentation

A framework-free TypeScript engine with no imports from the interface, browser APIs or rendering. This keeps the science testable.

### 10. A coherent learning journey, not a feature collection

New experiments strengthen a module, connect ideas across modules, or address a learner need. Nothing is added because it is visually impressive or technically interesting.

### 11. Individual events and statistical patterns, together

Quantum experiments produce single random outcomes whose statistics follow the theory. Wherever an experiment is statistical, the learner sees both: each detection as it happens, and the distribution it builds, with the model's prediction available to compare. The difference between one measurement and a probability distribution should be something learners watch happen, not something they are told.

### 12. Statistical evidence has its own rules

A prediction about a random process is tested by statistics, so:

- **A prediction counts as tested only when the run has resolved it.** Each statistical prediction states the evidence that decides it (for example, enough detections that the fringes are distinguishable from the no-interference pattern), and its explanation unlocks only when the run has reached that point.
- **Feedback separates a wrong prediction from a small sample.** When the evidence is not yet decisive, the app says so and invites more runs; it never declares a learner wrong on noise.
- **Sampling variation is shown, not hidden.** Measured frequencies are drawn with their expected spread around the predicted probabilities.
- **The model's answer waits for the evidence too.** Beside a simulated sample, a model value that bears on an open prediction, such as an expected curve or a model probability, would answer it before the run does. It stays hidden until the evidence decides that prediction, and appears as soon as it does. Where no open prediction tests the setup, model values show as usual. The *Mathematics* section explains the results and may state them; it stays open, as reference, and asks to be read after the run.
- **Runs are reproducible.** Every random run uses a seeded generator; a shared link carries the seed and replays the same events exactly; the tests use fixed seeds.

### 13. A simulation is never presented as a measurement

Every result is labelled as what it is: an exact model, a numerical model, a simulated sample from a model, or a published laboratory measurement with its source. Simulated detections are never described as data, and published data are never altered to fit a model.

## Target audiences

The same audience as the whole family: curious beginners and the teachers who work with them.

- **High-school learners** who have met waves, energy and some probability. Beginner is their default entry point; it is not an age restriction.
- **Undergraduate learners** meeting quantum mechanics formally, who want the formalism tied to physical evidence. Intermediate and Advanced serve them.
- **Self-learners** curious about what quantum mechanics really says, including those who have met popular accounts of it.
- **Teachers and tutors,** a supporting audience: lesson outlines and an anonymous assessment pilot come later (roadmap P4). No rosters, accounts or grading.

Where an experiment needs prerequisites (complex numbers, a classical wave, kinetic energy), it states them rather than relying on the level label.

## Learning outcomes by module

The outcomes below are curriculum-level targets, not a claim that anything is built. Modules 1 to 4 have the outcomes the first release (roadmap P1) is designed against, with Module 1's outcome 5 met by the blackbody radiation experiment and Module 4's outcome 6 by the harmonic oscillator experiment. Module 5 has the outcomes its measurement and uncertainty experiment is designed against, with outcome 4 met by the Stern–Gerlach experiment, and Module 6 has the outcomes the Stern–Gerlach experiment is designed against. Module 7 has the outcomes its Bell test experiment is designed against. Module 8 has provisional outcomes, to be ratified when the roadmap ranks its experiments.

### Module 1 — The breakdown of classical physics

1. Explain why the classical model of light predicts that any frequency of light, made bright enough, should eject electrons from a metal, and describe the observation that contradicts it.
2. Use E = hf and K_max = hf − φ to predict the maximum kinetic energy of photoelectrons, and identify the threshold frequency.
3. Distinguish what changes with light intensity (the number of electrons) from what changes with frequency (their maximum energy).
4. Describe how Millikan's measurements of stopping voltage against frequency give Planck's constant from a slope, and what that measurement assumed.
5. Explain how the classical prediction for thermal radiation diverges at high frequency and how quantised energy exchange removes the divergence.

### Module 2 — Wave–particle duality

1. Predict and explain the pattern formed when particles pass one at a time through two slits, distinguishing individual detection events from the distribution they build.
2. Compare the patterns predicted for classical particles, for waves, and for quantum particles, and identify which the evidence supports.
3. Relate fringe spacing to wavelength, slit separation and screen distance, and use λ = h/p to predict how the pattern changes with a particle's momentum.
4. Explain why the pattern disappears when which-path information is available, without claiming that the experiment settles what happens between source and screen.

### Module 3 — The wave function

1. Interpret |ψ(x)|² as a probability density and use it to estimate the probability of finding a particle in a region.
2. Explain normalisation and why it is required for a probability interpretation.
3. Explain how relative phase changes the probability density of a superposition, even though a global phase does not.
4. Describe how a free wave packet moves and spreads, and relate the spreading rate to the initial width and the particle's mass.
5. (Advanced) Write the time-dependent Schrödinger equation for a particle in one dimension and explain why it preserves total probability.

### Module 4 — Quantum systems and energy

1. Explain why a particle confined to a region can have only certain energies, and identify the boundary conditions that cause it.
2. Use E_n ∝ n²/L² to predict how the allowed energies change with the quantum number and the width of a box.
3. Describe the shape of the first few stationary states, including the number of nodes, and explain why a stationary state's probability density does not change in time.
4. Explain why a superposition of two stationary states is not stationary, and relate the period of its motion to the energy difference.
5. Predict how the probability of transmission through a barrier depends on the particle's energy and on the barrier's height and width, including transmission at energies below the barrier height and reflection at energies above it.
6. Explain the equal spacing of the oscillator's energy levels and the non-zero ground-state energy.

### Module 5 — Measurement and uncertainty

1. Use the Born rule to predict the probabilities of measurement outcomes, and compare them with the frequencies of outcomes over many identically prepared systems.
2. Calculate an expectation value and distinguish it from the result of a single measurement.
3. Explain the uncertainty relation σ_x σ_p ≥ ħ/2 as a statement about the spreads of measurement results for many identically prepared systems, not about disturbance by clumsy instruments.
4. Predict the results of sequential measurements of the same and of different observables.

### Module 6 — Angular momentum and spin

1. Describe the Stern–Gerlach result and explain why it contradicts a classical continuum of orientations.
2. Predict the probabilities of spin outcomes along an axis at angle θ to the preparation axis, P = cos²(θ/2), and compare them with the frequencies of outcomes over many atoms.
3. Explain why a measurement along a perpendicular axis destroys the information from an earlier measurement.

### Module 7 — Composite systems and entanglement (narrowed)

1. Distinguish correlations that could be explained by properties fixed in advance from correlations that cannot, using a Bell (CHSH) inequality.
2. Compare the CHSH bound for local hidden-variable models (2) with the quantum prediction (up to 2√2), with the value built from many pairs, and with a published loophole-free measurement.
3. State what a Bell test rules out and what it does not, including that it does not allow faster-than-light signalling.

### Module 8 — Atoms and applications (later)

Outcomes to be written when the roadmap ranks an atomic experiment.

## How to use these outcomes

- Use outcomes to decide what belongs in a module and what an experiment must help learners understand.
- Label outcomes **covered**, **partially covered** or **planned**. An outcome is covered only when an experiment lets learners predict and see evidence for it; practice alone is not coverage, and a link to a sister app is not coverage.
- Evaluate learning through explanations, transfer to a new case and the ability to justify a prediction, not interaction counts or a correct guess.
- **Claim nothing unmeasured.** Documents describe what exists and what it is designed to do, never that it improves learning, until learners have been observed using it.

## Related documents

- [Curriculum roadmap](CURRICULUM_ROADMAP.md): what is built next, and the decision rules every experiment must pass.
- [Scientific validation policy](../science/SCIENTIFIC_VALIDATION.md): what the engine must satisfy, and how models and sources are checked.
- [Sister apps](FAMILY.md): what Quantica shares with Physica and Glass Qubit, and where it differs on purpose.
