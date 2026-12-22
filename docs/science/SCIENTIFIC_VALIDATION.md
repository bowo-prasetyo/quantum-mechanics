# Scientific validation policy

> Status: **agreed** (December 2026), merged by the product owner in [quantum-mechanics#1](https://github.com/bowo-prasetyo/quantum-mechanics/pull/1). It was written before any engine code, so that the first code is written against it.

This document sets what the quantum-mechanics engine must satisfy and how its models, numbers and sources are checked. A passing test suite is evidence that the implementation agrees with specified equations, limits and independent benchmarks under declared assumptions. It is not a substitute for expert review or experimental validation, and it does not establish that an idealised model describes a real system.

## Scope of the engine

The engine is framework-free TypeScript: no imports from the interface, browser APIs or rendering, enforced by an architecture test. It grows only as experiments need it. The subsystems planned for the first release (roadmap P0 and P1) are:

| Subsystem | Responsibility | First needed by |
|---|---|---|
| Complex linear algebra | Complex numbers, state vectors, inner products, small dense matrices, Hermitian and unitary checks | All |
| Sampling | A seeded pseudo-random generator; sampling outcomes from discrete and continuous distributions | Double slit |
| Diffraction | Far-field two-slit intensity with finite slit width; incoherent (which-path) sums | Double slit |
| Grids | One-dimensional grids, normalisation, expectation values, probability in a region | Particle in a box |
| Bound states | Exact infinite-well states, energies and time evolution of superpositions; the finite square well's states and energies, from the roots of its matching conditions | Particle in a box |
| Wave propagation | The 1D time-dependent Schrödinger equation by Crank–Nicolson; boundary handling | Wave-packet evolution |
| Photoemission | K_max = hf − φ, stopping voltage, threshold frequency | Photoelectric effect |

Later subsystems (spin and rotations, potentials beyond the box, composite systems, density matrices) are added under this same policy when the roadmap ranks the experiments that need them.

## Validation layers

1. **Domain and units.** Reject inputs outside a model's stated domain (a negative width, a non-normalisable state, a frequency of zero) instead of returning NaN, infinity or a plausible-looking number. Every public function documents its units and sign conventions.
2. **Analytical limits and exact solutions.** Test exact special cases, and compare every numerical method with an exact solution wherever one exists.
3. **Independent benchmarks.** Compare against textbook values, published measurements or a separate method, not only against another function sharing the same formula.
4. **Quantum invariants.** Check the safeguards below on representative and boundary inputs.
5. **Statistical consistency.** Check that sampled frequencies converge to the model's probabilities.
6. **Pedagogical claims.** A topic is not covered because a formula or question mentions it; the experiment must let learners predict and observe evidence. Every learner-facing claim about the physics matches what the code does.

## The quantum safeguards

These hold for every model in the engine. Each has a test before the first experiment uses the subsystem.

| # | Safeguard | Requirement | Default tolerance |
|---|---|---|---|
| 1 | **Probability normalisation** | Outcome probabilities are non-negative and sum to one; a density integrates to one over its domain | 1 × 10⁻¹² for closed forms; for a grid, the stated quadrature error |
| 2 | **State normalisation** | Physical states are normalised; functions that build states normalise them or reject inputs that cannot be | 1 × 10⁻¹² |
| 3 | **Hermitian observables** | Every observable is Hermitian; its eigenvalues are real and its eigenvectors orthonormal | 1 × 10⁻¹² (relative, in the matrix norm) |
| 4 | **Born-rule consistency** | Sampled frequencies converge to the Born probabilities, tested with fixed seeds and a statistical bound (a chi-squared or binomial test at a stated significance), so tests are deterministic and not flaky | Stated per test |
| 5 | **Unitary evolution** | Closed-system evolution preserves the norm and inner products; a discrete propagator is unitary to rounding error | Norm drift below 1 × 10⁻¹⁰ over a full run |
| 6 | **Numerical accuracy** | Numerical solutions agree with exact solutions where available, and show their expected order of convergence when the grid and time step are refined | Stated per benchmark |
| 7 | **Boundary conditions** | Wave functions (and, where the potential is finite, their derivatives) satisfy the conditions of each potential; the effect of the simulation's own boundaries is measured and bounded | Stated per potential |
| 8 | **Reproducibility** | Every stochastic result is produced by a named, seeded generator; the same seed gives the same events on every platform; a shared link carries the seed | Exact |

Tolerances are defaults. A test that needs a looser one states why next to the test.

### Probability budget with absorbing boundaries

If a simulation absorbs probability at the edge of its grid (to imitate an infinite domain), evolution in the grid is deliberately not unitary. Then the engine tracks the absorbed probability, and the test is that the probability in the grid plus the probability absorbed stays equal to one within tolerance 5. The interface says that probability left the region shown; it never silently loses it.

## Benchmarks planned for the first release

| Experiment | Exact results and limits to test against |
|---|---|
| Double slit | Intensity ∝ cos²(π d sin θ / λ) · sinc²(π a sin θ / λ); one slit closed gives the single-slit pattern; the fringe spacing approaches λL/d at small angles; slit width going to zero gives pure cos² fringes; full which-path information gives the incoherent sum of the two single-slit patterns; the sampled histogram converges to the normalised intensity on the finite screen |
| Particle in a box | E_n = n²h²/(8mL²); states orthonormal; n − 1 interior nodes; a stationary state's density constant in time; a two-state superposition oscillating with period h/(E₂ − E₁); ⟨x⟩ = L/2 for every stationary state. With finite walls: ψ and ψ′ continuous at the walls; ⌈2z₀/π⌉ bound states, at least one; energies matching the eigenvalues of the discretised Hamiltonian, an independent method, and approaching the infinite well's as the walls rise; the probability beyond the walls and ⟨1|ξ|2⟩ against grid integration |
| Wave-packet evolution | A free Gaussian packet's width σ(t) = σ₀ √(1 + (ħt / 2mσ₀²)²) and centre moving at p₀/m; box eigenstates stationary under the solver; the solver's energies of the discretised box approaching the exact E_n as the grid is refined; second-order convergence in the time step and the grid spacing; norm conserved (safeguard 5); reflection from the grid's own boundaries bounded and reported |
| Stern–Gerlach | Two outcomes along every axis; P(up along θ₂), for a spin prepared up along θ₁, = cos²((θ₂ − θ₁)/2); repeated measurement along the same axis gives the same result; z, then x, then z gives ½; opposite directions in space are orthogonal states; a 2π rotation gives −1 |
| Bell test | The singlet's joint probabilities P(x, y) = (1 − xy cos(a − b))/4 from the Born rule; E(a, b) = ⟨σa ⊗ σb⟩ = −cos(a − b); each side's marginal ½ at every angle (no signalling); |S| ≤ 2√2 on a grid of angles, with equality at 0°, 90°, 45°, 135°; every deterministic answer card gives |S| = 2; the hidden-direction model gives E = −1 + 2θ/π and |S| ≤ 2; sampled frequencies converge to the exact ones |
| Harmonic oscillator | Eₙ = (n + ½)ħω with ω = √(k/m); orthonormal Hermite-function states with n nodes; ⟨V⟩ = Eₙ/2; a coherent state equal to its expansion in eigenstates, swinging as ⟨x⟩ = A cos ωt without spreading; the ground state beyond its turning points with probability erfc(1); the Crank–Nicolson solver keeping eigenstates stationary and returning a coherent state after one period |
| Measurement and uncertainty | For one Gaussian packet σ_k = 1/(2σ) and σ_x σ_p = ħ/2; for every state σ_x σ_p ≥ ħ/2; the momentum density equals the squared Fourier transform of the position amplitude; two packets at ±a give |φ(k)|² ∝ |G(k)|²(1 + cos 2ka), with zeros at ka = π/2 + nπ; sampled histograms converge to the Born-rule densities |
| Blackbody radiation | Planck's law equal to the number of modes, 8π/λ⁴, times the average energy hf/(e^(hf/kT) − 1) of a mode with steps hf, and the Rayleigh–Jeans law equal to the same modes times kT; the two agreeing at long wavelengths; the peak at b/T; π ∫ B_λ dλ = σT⁴; b, σ and c₂ reproducing CODATA from the exact h, c and k |
| Photoelectric effect | K_max = hf − φ; zero emission below threshold f₀ = φ/h; stopping voltage V_s = (hf − φ)/e; the slope of V_s against f equal to h/e; independence of K_max from intensity in the model |

When the solver is reused (tunnelling, harmonic oscillator), its new benchmarks are added first: the exact rectangular-barrier transmission T = [1 + V₀² sinh²(κa) / (4E(V₀ − E))]⁻¹ for E < V₀, averaged over the packet's momentum distribution for comparison with a packet run; the oscillator's E_n = (n + ½)ħω and the periodic return of a coherent state.

### Tunnelling (built)

`src/physics/barrier.ts` gives the exact plane-wave transmission below, at and above the barrier's height, written with sinh(x)/x and sin(y)/y so that it stays accurate as E passes V₀, and its average over a Gaussian packet's wave numbers, |φ(k)|² ∝ exp(−2σ²(k − k₀)²), with components moving away (k ≤ 0) counted as not transmitted. `barrier.test.ts` checks it against an independent fourth-order Runge–Kutta integration of the time-independent equation (agreement to 10⁻⁸ below, at and above the barrier), continuity at E = V₀, the limits (no barrier, no energy, the thick-barrier e^(−2κa)), the resonance T = 1 at qa = π, and the packet average approaching the plane wave for a wide packet.

The page evolves a packet of spread 2 nm on a grid from −60 to 60 nm with Δx = 0.01 nm and Δt = 0.01 fs. Domain rule: at least 30 grid points per wavelength at k₀ + 4σₖ, checked at the highest energy (about 64 at 3 eV). Each slider width is a whole number of cells. A run ends when less than 10⁻⁴ of the probability is left within 8 nm of the barrier, and stops early, saying so, if more than 10⁻⁴ comes within 2 nm of the grid's edges.

**Measured over every setting.** All 880 combinations the sliders allow (11 energies, 8 non-zero heights, 10 widths) were run to completion and compared with the exact packet average. None reached the grid's edges or the step limit (the most steps was 8550, about 2.4 s in Node). R + T differs from one by at most 3 × 10⁻⁶. The solver's transmitted probability is within 2 % of the exact average at every setting: within 1 % at 864 of them, and within 0.5 % at 794.

The largest differences, up to 1.75 %, are where the energy is close to the barrier's height and the barrier is wide (2.75 eV against 3 eV and 1 nm). There the transmission changes fastest with energy, and on the grid a wave of wave number k carries less energy than in continuous space, by a fraction of about (kΔx)²/12. The first version used Δx = 0.02 nm. A sweep then found differences up to 6.8 %, more than the 4.3 % that a few selected settings had suggested. Halving Δx reduced them about fourfold, as the (kΔx)² scaling predicts.

`tunnelling/model.test.ts` requires 1 % at every setting a prediction uses, and 2 % at the worst case and the sliders' extremes:

| Setting (E, V₀, a) | Exact packet average | Solver difference |
|---|---|---|
| 1 eV, 2 eV, 0.3 nm | 0.1702 | −0.00 % |
| 1 eV, 2 eV, 0.6 nm | 8.955 × 10⁻³ | −0.01 % |
| 1 eV, 4 eV, 0.3 nm | 1.47 × 10⁻² | +0.26 % |
| 3 eV, 2 eV, 0.3 nm | 0.7489 | −0.13 % |
| 3 eV, 2 eV, 0.6 nm | 0.9741 | −0.03 % |
| 2.75 eV, 3 eV, 1 nm (the worst) | 1.76 × 10⁻² | −1.75 % |
| 3 eV, 4 eV, 1 nm | 1.50 × 10⁻⁴ | −1.09 % |
| 0.5 eV, 4 eV, 1 nm (the smallest T) | 8.70 × 10⁻⁹ | +0.90 % |

The page's Mathematics and *Meaning* promise 2 % at every setting. The explanations' quoted numbers (17 %, about 19 times less for twice the width, about 12 times less for twice the height, 75 % and 97 %, resonance at a ≈ 0.61 nm) are checked against the exact formula.

### Stern–Gerlach (built)

`src/physics/spin.ts` gives the states up and down along an axis at θ from z, the spin component σθ = cos θ σz + sin θ σx (in units of ħ/2), the rotation exp(−iασy/2), and the closed form cos²((θ₂ − θ₁)/2). `spin.test.ts` checks:

- that the states are an orthonormal basis of eigenstates of a Hermitian σθ, with eigenvalues ±1 and σθ² = I;
- that the Born probability from `measurement.ts` equals the closed form and (1 + cos(θ₂ − θ₁))/2 at every pair of the slider's angles, and that ⟨σθ⟩ equals P(up) − P(down);
- that opposite directions in space give orthogonal states;
- that the rotation is unitary, turns up along θ into up along θ + α, gives −I after a full turn and I after two, and that this global phase changes no probability;
- that measuring along z, then x, then z gives ½;
- that an equal mixture of up and down along z gives ½ along every axis, the unpolarised beam.

The page (`stern-gerlach/model.ts`) draws every atom's path from the Born probabilities with the seeded generator. The oven's atoms enter as up or down along z with probability ½ each. A χ² test of up, down and blocked counts (4000 atoms, three seeds, every angle on the slider, all three setups) checks the sampled frequencies against the exact ones at z = 3.719. Outcomes the model forbids, such as down at 0° or up at 180°, never occur.

Each prediction is decided by the fewest atoms on the screen from which the observed fraction of up lands nearest the true option's fraction in at least 95 % of samples, whichever option is true, at that number and every larger one, by the exact binomial distribution (`eventsToTellApart` in `src/physics/statistics.ts`), and never fewer than 20. The wrong options that are not fractions (a smear, a middle spot, one spot half way) are ruled out by where atoms land, and 20 atoms make a run of one outcome from a coin toss unmistakable (2 × 0.5²⁰ ≈ 2 × 10⁻⁶). The exact chance that a sample of exactly that many atoms is decided correctly is:

| Prediction | Atoms | Correct (exact) |
|---|---|---|
| Two spots (one magnet) | 20 | 100 % |
| Repeat along z | 49 | 100 % |
| Perpendicular, 90° | 20 | 97.9 % |
| Erasure, z then x then z | 49 | 95.7 % |
| 60°, three quarters against a half | 49 | 97.7 % |
| Reversed, 180° | 20 | 100 % |

`predictions.test.ts` requires at least 95 %, with each option in turn as the truth, at each number and every number up to three times it, and checks that 1000 seeded samples agree with the exact chance to within four standard errors.

Until December 2026 the numbers came from a normal approximation, n ≥ (1.96 (σ₁ + σ₂)/|p₁ − p₂|)², the count at which two 95 % intervals stop overlapping. That does not guarantee 95 % correct decisions where a probability is near 0 or 1: for ½ against "all up" it asks for 4 atoms, which decide correctly only 11 times in 16 (69 %), and the page relied on its floor of 20. It also asked for more than needed elsewhere (54 instead of 49). `statistics.test.ts` records the 69 %. The exact rule that replaced it first took only the correct option as true (`eventsToDecide`), so its number depended on the answer: for an answer that is a certainty it asked for one atom, and only the floor of 20 kept the page from deciding there. At 20 atoms, three quarters up would have passed for "all up" in 9 % of samples. No empirical value is used. The *Meaning* section describes the 1922 experiment only qualitatively (a beam of silver atoms split in two). Gerlach and Stern's paper stays under candidate sources until its values are used.

### Harmonic oscillator (built)

`src/physics/oscillator.ts` gives, in units of x₀ = √(ħ/mω) and ħω, the energies (n + ½), the states ψₙ by the stable Hermite-function recurrence, the turning points √(2n + 1), the probability beyond them (Simpson's rule), the equal superposition of two levels, and the coherent state released from rest at ξ_A. `oscillator.test.ts` checks:

- orthonormality of ψ₀ to ψ₈ by grid integration, to 10⁻¹⁰;
- the eigenvalue equation −½ψ″ + ½ξ²ψ = (n + ½)ψ by finite differences, at five points for each level;
- n nodes in level n, even and odd parity, the spread √(n + ½), and the virial balance ⟨V⟩ = Eₙ/2;
- the ground state's probability beyond its turning points against erfc(1) = 0.157299… (tabulated value), and every level's against grid integration;
- the superposition of n = 0 and 1: normalised, ⟨ξ⟩ = cos θ/√2 from the density, and periodic in 2π;
- the coherent state's density against the sum of 40 eigenstates with cₙ = e^(−|α|²/2) αⁿ/√n!, to 10⁻¹⁰, and its mean energy |α|² + ½.

**Benchmarks for the solver.** As the validation policy requires when the solver meets a new potential, the Crank–Nicolson solver (ħ = m = ω = 1, Δξ = 0.02, 2000 steps per period) keeps ψ₀ and ψ₃ stationary for a full period, with the norm conserved to 10⁻⁸ and the density within 10⁻³. It moves a coherent state with ξ_A = 2 to −2 in half a period and back in a full one, with spread √½ to 10⁻³ and density within 2 × 10⁻³ of the exact one. The page does not run the solver: every curve and number on it is the exact closed form.

The page (`harmonic-oscillator/model.ts`) is for an electron, with ħ²/m from the exact SI constants and the CODATA 2018 electron mass. A stiffness from 0.25 to 4 eV/nm² gives ħω from 0.138 to 0.552 eV. `model.test.ts` checks the unit conversions (k = 1 eV/nm² gives ħω ≈ 0.276 eV and a period of about 15 fs). It also checks that every state's density is normalised, with all but 10⁻⁴ inside the ±4 nm shown, at every stiffness and three times, and that the swinging states return after one period. The predictions are deterministic, decided by one look at the setup (`observedWhen`), as on the particle-in-a-box page; the numbers their explanations quote (0.276 and 0.552 eV, 16 %) are checked against the model. No empirical value is used; the *Meaning* section describes molecular vibration spectra only qualitatively.

### Finite well (built)

`src/physics/finite-well.ts` gives the finite square well, V = 0 for |x| < a and V₀ beyond, in units of the half-width a and ħ²/(2ma²), with the well's strength z₀ = a√(2mV₀)/ħ. State n has its z = ka in ((n − 1)π/2, nπ/2), exists only if z₀ is greater than (n − 1)π/2, and solves z sin z = √(z₀² − z²) cos z (even states) or z cos z = −√(z₀² − z²) sin z (odd states), the matching conditions written without the poles of tan z. Each root is found by bisection to machine precision, so the states, energies, the probability beyond the walls and ⟨1|ξ|2⟩ (in closed form) are exact solutions of the model. `finite-well.test.ts` checks:

- the number of bound states, ⌈2z₀/π⌉, at least one however shallow the well;
- ψ and ψ′ continuous at the wall, for six strengths from z₀ = 0.3 to 20;
- −ψ″ + Vψ = z²ψ by finite differences inside the well and beyond the walls;
- orthonormality by grid integration, to 10⁻⁶, alternating parity and n − 1 nodes;
- the energies against the eigenvalues of the discretised Hamiltonian, found by Sturm-sequence bisection, to 10⁻⁴: an independent method that uses neither the matching conditions nor the roots;
- every energy below the infinite well's (nπ/2)², and approaching it as z₀ grows, with the gap (nπ/2)/(z₀ + 1) at z₀ = 1000;
- the probability beyond the walls and ⟨1|ξ|2⟩ against grid integration, to 10⁻⁶, with ⟨1|ξ|2⟩ → 32/(9π²), the infinite well's, as z₀ → ∞.

**Benchmarks for the solver.** As the validation policy requires when the solver meets a new potential, the Crank–Nicolson solver keeps the two lowest states of a well with z₀ = 3.62 stationary for a full period of the ground state, with the norm conserved to 10⁻⁸ and the density within 5 × 10⁻³. The page does not run the solver.

The page (`particle-in-a-box/model.ts`) is for an electron, with ħ²/(2m) = 0.0381 eV nm² from the exact SI constants and the CODATA 2018 electron mass, and a wall height from 0.5 to 10 eV. The states are signed to match the infinite box's, so switching the walls never flips the picture. `model.test.ts` checks that every state and the superposition are normalised in nm with their tails, that ⟨x⟩ agrees with the density and the swing has period h/(E₂ − E₁), and the numbers the explanations quote: 0.229, 0.887 and 1.81 eV with three bound states at 1.0 nm and 2 eV; 2.6, 12 and 43 % inside the walls; 0.444 eV and 79 % for the shallow well of 0.2 nm and 0.5 eV. The predictions about infinitely high walls count only looks with infinite walls, since their explanations quote that model's numbers. No empirical value is used.

### Blackbody radiation (built)

`src/physics/blackbody.ts` gives, in SI units from the exact constants h, c and k: Planck's spectral radiance B_λ, the classical Rayleigh–Jeans radiance 2ckT/λ⁴, the average energy x/(e^x − 1) of a mode in units of kT (x = hf/kT), Wien's peak b/T, the Stefan–Boltzmann exitance σT⁴, and the fraction of the power below a wavelength. `blackbody.test.ts` checks:

- c₂ = hc/k, b and σ against their CODATA 2018 values (which follow exactly from h, c and k), to 10⁻⁹; x_peak = 4.965114231744… as the root of x = 5(1 − e^(−x));
- the peak at b/T at five temperatures, by comparison with neighbouring wavelengths and a zero derivative;
- π ∫ B_λ dλ = σT⁴ by Simpson's rule on a logarithmic grid, to 10⁻⁶, and P(2T) = 16 P(T);
- both laws as modes times average energy, to 10⁻¹²; their agreement to 10⁻⁴ where hf = 10⁻⁴ kT; the classical law (e^x − 1)/x times Planck's at the peak, more than 10⁹ times at a fifth of it, and growing as 1/λ⁴;
- the average energy against the direct Boltzmann sum over steps, to 10⁻¹⁰, tending to kT as hf → 0;
- the fraction below λ against direct integration, to 10⁻⁶, on both sides of x = 2 where the method changes; 25.0 % below the peak (a known property of Planck's law); monotone from 0 to 1;
- full relative precision for tiny fractions: visible light at 300 K against the series' leading term, to 10⁻⁶.

The page (`blackbody/model.ts`) uses nm, K, kW/m² and W m⁻² sr⁻¹ nm⁻¹. Visible light is taken as 380 to 750 nm, a convention stated on the page, since the eye's limits are gradual. `model.test.ts` checks the unit conversions (966 nm and 4590 kW/m² at 3000 K), that every peak at 300 to 10 000 K lies on the plotted 100 nm to 100 μm, that the curves stay on the fixed logarithmic axis, and that the classical curve leaves the top of the plot at every temperature. The predictions are deterministic, decided by one look at the setup (`observedWhen`); the numbers their explanations quote (966 and 483 nm, 287 and 4590 kW/m², about 29 times, 9.6 kT and 0.00066 kT, 10⁻²³) are checked against the model. No empirical value is used. The *Meaning* section describes the cavity measurements around 1900 only qualitatively; their papers stay under candidate sources until a value from them is shown.

### Measurement and uncertainty (built)

`src/physics/position-momentum.ts` gives, in closed form, the position and momentum densities and the exact spreads of one Gaussian packet or of an equal superposition of two at ±a, at the moment they are prepared. With E = exp(−a²/2σ²) the packets' overlap: σ_x² = σ² + a²/(1 + E) and σ_k² = (1 + E(1 − a²/σ²))/(4σ²(1 + E)). Momentum in eV/c uses ħc from the exact SI constants (197.327 eV nm). `position-momentum.test.ts` checks:

- that both densities are normalised, with zero mean and the closed-form spreads, by grid integration to 10⁻⁹, for seven widths and five separations;
- that the momentum density equals the squared numerical Fourier transform of the position amplitude, to 10⁻¹⁰, for four states at six wave numbers;
- that one packet gives σ_k = 1/(2σ) and σ_x σ_k = ½ exactly, and that no state goes below ½;
- that two packets have momentum zeros at ka = π/2 + nπ and twice one packet's density at k = 0.

The page (`measurement-uncertainty/model.ts`) draws each result from the Born-rule density, by inverse transform on 4001 points, with the seeded generator; each particle gives one result, for position or for momentum. Results lie within ±10 nm and ±800 eV/c, which hold all but less than 10⁻³ of the probability at every setting (`model.test.ts`). A χ² test of the 50-bin histograms (4000 results, bins pooled to at least five expected, three seeds, every width, both states, both quantities) checks the sampled results against the exact bin probabilities at z = 3.719, and sample spreads of 20 000 results approach the exact ones.

Predictions about how widely results spread (narrow against wide packet; two packets against one) compare the ratio of two sample spreads with the ratio each option claims, and need 30 results in each sample. Predictions about where results land compare the fractions in a few regions with each option's, and need the number of results after which a sample is most likely under the true option in at least 95 % of samples, whichever option is true (`eventsToTellDistributionsApart`, a proven bound described under the double slit below), and at least 30. The reason for 30 is beside it in `predictions.ts`: a sample spread from 30 Gaussian results is typically within 13 % of the exact one, so the factors of four and six between options are unmistakable, and 30 results rule out the options no fraction describes. In 1000 seeded samples of exactly that many results, the most likely option was the correct one in:

| Prediction | Results | Correct |
|---|---|---|
| Repeated position measurements (one packet, 1 nm) | 30 | 100 % |
| Momentum spread, 0.5 nm against 2 nm | 30 in each | 100 % |
| Expectation value of two packets | 30 | 100 % |
| Momentum spread, two packets against one | 30 in each | 100 % |
| Bands in momentum (two packets) | 57 | 99.1 % |

`predictions.test.ts` requires at least 95 % for each. No empirical value is used; the *Meaning* section describes slit diffraction only qualitatively.

### Double slit: deciding the pattern predictions (built)

The page draws each detection from the exact far-field pattern with the seeded generator and bins the screen into 100 bins. A pattern prediction is decided once a sample from the true pattern p would be more likely under p than under every wrong pattern q, Σ_b N_b ln(p_b/q_b) > 0, in at least 95 % of samples. The number of detections that guarantees it comes from the Chernoff bound at s = ½: a sample of N events is at least as likely under q as under p with probability at most BC(p, q)^N, where BC = Σ_b √(p_b q_b) is the Bhattacharyya coefficient. `eventsToDecideDistributions` returns the smallest N with Σ_q BC(p, q)^N ≤ 0.05. The bound holds exactly for every N, however sparse the bins, and falls as N grows, so the decision stays correct in at least 95 % of samples at every larger number too. `statistics.test.ts` checks it against the exact multinomial sum for three outcomes.

Over every setting of the sliders (50 to 800 eV, 150 to 600 nm, 512 cases), the bound asks for 28 to 74 detections. The page never decides before 100, so that the stripes, or their absence, are plain to see in the histogram; at 100 detections, the worst of the 512 cases was decided correctly in 99.7 % of 1000 seeded samples. The spacing prediction at 800 eV, against both wrong spacings, also needs 100. `double-slit/predictions.test.ts` requires at least 95 % in 1000 seeded samples at the bound's own number and at the page's, at twelve settings and for the spacing prediction.

Until December 2026 the page used a χ² test instead: the number of detections after which about 95 % of samples from p would reject q at the 5 % level, by normal approximations to the χ² distribution, multiplied by a margin of 1.25. With most of the 100 bins expecting one or two detections, both approximations fail. At the numbers it named (125 to 268), only 91.6 % of 1000 seeded samples rejected the incoherent pattern at 800 eV and 240 nm (11 of 72 cases checked fell below 95 %), and the test rejected even the true pattern in 10 to 19 % of samples, not 5 %. The product owner found the shortfall while reviewing the family paper.

### Davisson and Germer's measurements (built)

The double-slit page shows, in its own panel labelled as a published measurement, the electron beams that C. Davisson and L. H. Germer measured from a nickel crystal (Physical Review 30, 705 (1927)), compared with λ = h/p. The values are transcribed in `src/experiments/double-slit/published.ts` with their pages, from a copy of the original paper supplied by the product owner, and are listed under *Verified* below.

- **What is compared.** Table II (p. 725) gives sixteen "plane grating" beams: the voltage V and the colatitude θ at which each was strongest, and V^½ sin θ. These beams come mostly from the top layer of atoms near grazing (p. 724), so they obey the grating formula d sin θ = λ at normal incidence, with rows d₁ = √3·s/2 = 2.15 Å apart in the {100} and {111} azimuths and d₂ = s/2 = 1.24 Å in the {110} azimuths, from the atom spacing s = 2.48 Å (pp. 724, 726). The page plots d sin θ against h/p from each voltage, computed with the engine's `electronWavelength` and today's exact constants.
- **Result.** 15 of the 16 wavelengths lie within 3 % of h/p; the farthest, in a {111} azimuth at 65° and 35.0 V, is 6 % short. The 54 volt beam (pp. 716–717) gives 2.15 Å × sin 50° = 1.65 Å against h/p = 1.67 Å.
- **Checks** (`published.test.ts`): every printed V^½ sin θ is reproduced from its V and θ to within 0.01 (the angles are printed to whole degrees); d₁ and d₂ follow from s; the authors' expected constants 5.70 and 9.88 follow from λ = (150/V)^½; today's h/p is within 0.15 % of their (150/V)^½; and the numbers the prediction's explanation quotes (15 of 16 within 3 %, 6 %, 1.12 to 2.14 Å, 1.65 and 1.67 Å) are computed from the transcribed values.
- **What is not shown, and why.** The space lattice beams of Table I come from several layers, and most lie off the grating lines by corrections "ranging from zero to about four degrees" (p. 730), which the authors provisionally put down to their apparatus while discussing a refractive index; they are described on the page but not plotted. Table I's wavelength column is calculated from (150/V)^½, not measured, and the page says so. The angles are as printed, after the authors' correction for a tilt of the crystal (p. 718).
- **The prediction** is decided when the learner shows the measurements (`observedWhen`), as with Millikan's; the simulation's predictions read only runs of electrons.

### Interference of C₆₀ molecules (built)

The double-slit page shows, in a second panel labelled as a published measurement, the interference of C₆₀ molecules reported by M. Arndt, O. Nairz, J. Vos-Andreae, C. Keller, G. van der Zouw and A. Zeilinger (Nature 401, 680 (1999)). The values are transcribed in `src/experiments/double-slit/c60.ts` with their pages, from a copy of the original paper supplied by the product owner, and are listed under *Verified* below.

- **Printed numbers only.** The measured pattern is printed only as a graph (Fig. 2, p. 681). The page describes it in the authors' words (a central peak, first-order peaks on each side, well-developed minima between them; a single narrow peak without the grating) and reads no value from it. Everything the page quotes as a number is printed in the text.
- **What is calculated.** From the printed most probable speed, 220 m/s, and the whole mass of a ¹²C₆₀ molecule, 720 u, the engine's new `deBroglieWavelength` gives λ = h/(Mv) = 2.519 pm (printed: 2.5 pm). The first-order angle is λ/d = 25.19 µrad for the 100 nm grating (printed: about 25 µrad), and the first-order peaks lie 31.49 µm either side of the straight-through beam, 1.25 m behind the grating. A drawing shows where the first-order peaks fall for the speeds at which the authors' fit f(v) = v³ exp(−(v − v₀)²/vₘ²), v₀ = 166 m/s, vₘ = 92 m/s, is above half its maximum (156 to 293 m/s): from 23.7 to 44.3 µm. The page says the drawing is calculated, not measured.
- **Checks** (`c60.test.ts`): h/(Mv) reproduces the printed 2.5 pm, and λ/d the printed 25 µrad. The fit's peak, (v₀ + √(v₀² + 6vₘ²))/2 = 222.9 m/s, is within 2 % of the printed 220 m/s. Its width at half maximum, 61 %, is within 2 points of the printed 60 %. The printed ratio of almost 400 between diameter and wavelength implies a molecule about 1 nm across. The thermal photons' 7–19 µm are more than 50 times the slit spacing. Every number the page and the explanations quote is computed from the transcribed values.
- **Mass.** The page uses 720 u, the mass of ¹²C₆₀, which the authors use in λ = h/Mv. About half the molecules contain one or two ¹³C atoms (p. 681); a natural-abundance mean mass is about 0.1 % higher, which changes no quoted digit.
- **The predictions** (Beginner: what was recorded; Intermediate: the wavelength against the molecule and the slits) are decided when the learner shows the measurements (`observedWhen`): the published values are fixed, not random, so one look decides them. The simulation's predictions read only runs of electrons, and neither published data set decides the other's predictions.

### Bell test (built)

`src/physics/bell.ts` builds the singlet as a two-spin ket from the tensor product of `spin.ts`'s states and takes its joint probabilities from `bornProbabilities`, so the page's correlations come from the Born rule rather than from the closed form. `bell.test.ts` checks:

- the joint probabilities against (1 − xy cos(a − b))/4 at every pair of the slider's angles, and the correlation against ⟨σa ⊗ σb⟩ computed independently with a Kronecker product;
- no signalling: each side's probability of up is ½ at every angle, whatever the other side's;
- Tsirelson's bound: |S| ≤ 2√2 on a grid of angles, reached at 0°, 90°, 45° and 135°;
- the hidden-direction model (a shared random direction λ, Alice's answer sign(cos(a − λ)), Bob's the opposite) against numerical integration over λ, E = −1 + 2θ/π, and |S| ≤ 2 on the grid;
- that all 16 deterministic answer cards give |S| = 2 exactly;
- that sampled outcomes converge to the exact joint probabilities.

The page (`bell-test/model.ts`) picks each side's setting at random for every pair, as in a real Bell test, and draws the outcomes from the singlet, the hidden-direction model or the learner's answer card. The card source flips both answers together at random for each pair, so each side alone sees a fair coin while the products, and so the correlations, are unchanged.

The two predictions about S wait for the fewest pairs n in every combination of settings from which the measured |S| lands nearest the true option in at least 95 % of samples, whichever option is true, at n and every larger number (`pairsToTellScoresApart` in `src/physics/bell.ts`). At the best angles the four correlations are equal in size for both sources, |E| = s/4, so each pair raises the score with probability p = (1 + s/4)/2 and the number K that do is binomial(4n, p), with S = (2K − 4n)/n: the chance is an exact sum. The options the source does not produce are given equal correlations too, the way of sharing a score that has the largest variance, Σ(1 − E²)/n. `bell.test.ts` checks the sum against a direct one over four separate counts. The single-side prediction needs the observed fraction to land nearest the true one of ½, 0.85 and 0.15 (`eventsToTellApart`). "Always opposite" at equal angles is decided after 20 pairs, which rule out a coin (0.5²⁰ ≈ 10⁻⁶); the card prediction after two different cards measured with every combination, since a card's |S| is exactly 2, not a statistic. The exact chance that a sample of that many pairs lands nearer the correct option than every wrong one is:

| Prediction | Pairs | Correct |
|---|---|---|
| S for entangled pairs, 2√2 against 2 and 4 | 49 per combination | 97.2 % |
| S for the hidden direction, 2 against 2√2 and 0 | 49 per combination | 96.1 % |
| Alice alone at 0° with Bob at 45°, ½ against 0.85 and 0.15 | 33 | 96.5 % |

`predictions.test.ts` requires at least 95 % exactly at each number and up to three times it, and checks that seeded samples (1000 for S, 400 for Alice alone) agree with the exact chance to within four standard errors.

The limit |S| ≤ 2 binds a local model's expected score, not each sample. The hidden direction's expected |S| at the best angles is exactly 2, so a sample of 49 pairs per combination exceeds 2 in 47 % of runs; the page says that it does so by chance, and the same test checks the share.

Until December 2026 the counts for S came from a normal approximation with a margin of 1.25 (40 and 60 pairs). They met the 95 % for the correct option (95.8 % and 97.1 % exactly), but the approximation had already failed elsewhere on the site.

### The loophole-free Bell test (built)

The Bell test page shows, in its own panel labelled as a published measurement, the loophole-free test of B. Hensen et al. (Nature 526, 682 (2015)). The values are transcribed in `src/experiments/bell-test/published.ts` with their pages, from the authors' preprint (arXiv:1508.05949v1), supplied by the product owner, and are listed under *Verified* below.

- **Printed numbers only.** The counts for each combination of settings are printed only in a figure (Fig. 4a), so the page uses none of them. Everything it quotes is printed in the text.
- **Checks** (`published.test.ts`): the authors' I = 8(k/n − ½) with k = 196 of n = 245 gives 2.4, within one standard deviation of the printed S = 2.42; 1280 m / c reproduces the printed 4.27 µs; for 245 trials near S = 2.42, √(Σ(1 − E²)/n) reproduces the printed 0.20; S lies 2.1 standard deviations above 2, below 2√2 and within one standard deviation of the 2.30 expected from the state; the one-sided Gaussian tail beyond 2.1 σ agrees with the conventional analysis's p = 0.019 to the printed digits. The prediction's explanation quotes only these values, and a test checks that it does.
- **Sign convention.** The paper writes S with the minus sign on a different term; |S| and the bound are the same, and the page states its own convention.
- **What the page says about loopholes.** The event-ready signal and the counting of every heralded trial (pp. 2–3), and the space-like separation of each side's setting choice and readout (p. 3), are described in words. The simulation has no losses or delays, and the page says so.
- **The prediction** (Beginner) is decided when the learner shows the measurement (`observedWhen`); the simulation's predictions read only runs of pairs.

## Numerical methods

### Crank–Nicolson for the time-dependent Schrödinger equation

The planned scheme is (1 + iHΔt/2ħ) ψⁿ⁺¹ = (1 − iHΔt/2ħ) ψⁿ, with H discretised by second-order finite differences, solved as a tridiagonal system. For a Hermitian discrete H, this propagator is unitary, so the norm is preserved to rounding error, and it is stable for any time step. Stability is not accuracy: a large time step stays stable while getting the phase wrong. The tests therefore check:

- **accuracy** against the exact free Gaussian and exact box evolution, at the grid and time step the experiment actually uses;
- **convergence order** (second order in Δt and Δx) by refinement;
- **dispersion**: the experiment's grid resolves the shortest wavelength present, which is stated as a domain rule (for example, a minimum number of grid points per wavelength at the packet's highest significant momentum);
- **boundary effects**, measured and bounded as in safeguard 7.

Other methods (split-operator with FFT, eigenfunction expansion) may be used where better suited, under the same tests. Each experiment states which method produced its curve.

### Sampling

The generator is a small, documented, seedable algorithm implemented in the engine (not `Math.random`, which cannot be seeded), so results are identical across browsers. Sampling from a continuous density uses a documented method (for example, inverse transform on a tabulated cumulative distribution), with the tabulation error included in the convergence test.

## Kinds of result, and how they are labelled

Every result shown to learners is one of four kinds, and its label says which:

| Kind | Example | What the app communicates |
|---|---|---|
| **Published measurement** | Millikan's stopping voltages; Davisson and Germer's electron beams; Arndt and colleagues' C₆₀ interference; Hensen and colleagues' loophole-free Bell test; single-electron double-slit images | A real laboratory result, with its source and uncertainty |
| **Exact model** | Particle-in-a-box energies | An exact prediction under stated ideal assumptions |
| **Numerical model** | Wave-packet evolution | An approximate solution, with its method and limitations |
| **Simulated sample** | Detections on the double-slit screen | Random outcomes drawn from a model, with their sampling spread |

A simulated sample is never called data or a measurement. Published data are never altered to fit a model; if a data set is binned or reduced, the reduction is documented.

## Units and constants

- **Display units** are those learners meet in the literature for each topic: eV for energies, nm for wavelengths and widths, fs or ps for times, Hz or THz for frequencies. Every displayed number carries its unit.
- **The engine's public functions** document their units. Numerical solvers may work in dimensionless units internally; the conversion is a tested function, not repeated arithmetic.
- **Constants** come from the SI definitions and CODATA recommended values, with the version recorded where the constant is defined. The constants fixed exactly by the SI since 2019 are: h = 6.62607015 × 10⁻³⁴ J s, e = 1.602176634 × 10⁻¹⁹ C, c = 299 792 458 m/s and k_B = 1.380649 × 10⁻²³ J/K; ħ = h/2π follows. Measured constants are added with their CODATA version and uncertainty when first used. In use: the electron mass, m_e = 9.1093837015(28) × 10⁻³¹ kg, and the atomic mass constant, m_u = 1.66053906660(50) × 10⁻²⁷ kg (both CODATA 2018), in `constants.ts`.

## Sources for empirical values

Every empirical value shown to learners (a work function, a measured stopping voltage, a historical result) has a source recorded next to the constant or in the table below, with its version or date and its uncertainty. Work functions depend on the surface and its preparation; the source and the conditions are stated, and the app does not present a single value as universal.

Candidate sources for the first release and the *Next* list are listed here so they can be checked early. A value moves into the "verified" table only after it has been checked against the original.

| Topic | Candidate source |
|---|---|
| Photoelectric determination of h | R. A. Millikan, "A direct photoelectric determination of Planck's h", Physical Review 7, 355 (1916) |
| Single-electron double-slit build-up | A. Tonomura et al., American Journal of Physics 57, 117 (1989); R. Bach et al., New Journal of Physics 15, 033018 (2013) |
| Electron double-slit interference | C. Jönsson, Zeitschrift für Physik 161, 454 (1961) |
| Single-photon interference | P. Grangier, G. Roger and A. Aspect, Europhysics Letters 1, 173 (1986) |
| Blackbody spectra and Planck's law | M. Planck, Annalen der Physik 4, 553 (1901); H. Rubens and F. Kurlbaum, Annalen der Physik 4, 649 (1901) |
| Spin quantisation of silver atoms | W. Gerlach and O. Stern, Zeitschrift für Physik 9, 349 (1922) |
| Bell inequality violation with time-varying analysers | A. Aspect, J. Dalibard and G. Roger, Physical Review Letters 49, 1804 (1982) |
| Physical constants | CODATA recommended values (version recorded at first use) |

The photoelectric page's work function stays an adjustable model parameter, not a named metal: no measured work function has been checked against a source.

### Verified

Values in use, with the page they were read from and how they were checked. They are defined, with the same pages, in the file named.

| Value | Source and page | Check | In |
|---|---|---|---|
| Slope of V against f from Fig. 6: 4.124 × 10⁻¹⁵ V s, uncertainty about 0.5 % | Millikan 1916, p. 374 | Read from a scan of the original. `published.test.ts`: it and Table II's printed mean give the adopted 4.128 | `src/experiments/photoelectric/published.ts` |
| Table II: nine slopes, 3.98 to 4.24 × 10⁻¹⁵ V s, each 1–4 %; printed mean 4.131 | Millikan 1916, p. 375 | Transcribed from the scan; the nine values reproduce the printed mean (`published.test.ts`), and the product owner confirmed the printed mean against the scan | same |
| Adopted slope 4.128 × 10⁻¹⁵ V s; h = 6.569 × 10⁻²⁷ erg s with e = 4.774 × 10⁻¹⁰ esu | Millikan 1916, pp. 374–375 | Read from the scan; h = e × slope / 300 reproduces his h to the printed digits (`published.test.ts`) | same |
| Six sodium points: potential at which the photocurrent stops, −2.05 to +0.52 V, at 546.1, 433.9, 404.7, 365.0, 312.6 and 253.5 nm | Millikan 1916, Fig. 6, p. 373; wavelengths from Table I, p. 372 | **Read from the graph, not printed as numbers.** The product owner confirmed the six readings against the scan. The page was scanned at 400 dpi; each circle's centre was located against the neighbouring grid lines (1/30 V apart, 0.5 × 10¹³ Hz apart) to about ±0.01 V. The readings' frequencies agree with c/λ to 0.2 %, and a line through them has a slope 1.3 % below the printed 4.124 (`published.test.ts` requires within 2 %). The printed circles lie up to 0.03 V from Millikan's drawn line, although his text says 0.01 V, so the page takes the slope from the printed numbers and uses these points only to show it | same |

| Atom spacing s = 2.48 Å in a {111} plane of nickel; row spacings d₁ = √3·s/2 = 2.15 Å (as printed) and d₂ = s/2 | Davisson and Germer 1927, pp. 724, 726 | Read from the copy of the paper supplied by the product owner; `published.test.ts` checks d₁ from s | `src/experiments/double-slit/published.ts` |
| Table II: sixteen plane grating beams, V from 32.0 to 112.5 V at colatitudes 60° to 85°, with V^½ sin θ printed | Davisson and Germer 1927, p. 725 | Transcribed from the copy; every printed V^½ sin θ is reproduced from its V and θ to within 0.01 (`published.test.ts`) | same |
| The 54 volt beam at colatitude 50° in a {111} azimuth; Table I's 1.67 Å for it, computed from (150/V)^½ | Davisson and Germer 1927, pp. 716–717, 722, 724 | Read from the copy; (150/54)^½ reproduces the printed 1.67 Å (`published.test.ts`) | same |
| Space lattice beams off the grating lines by corrections of zero to about 4° | Davisson and Germer 1927, p. 730 | Read from the copy; quoted on the page, not plotted | same |
| Most probable speed 220 m/s and de Broglie wavelength 2.5 pm; speeds 60 % wide at half maximum; the fit f(v) = v³ exp(−(v − v₀)²/vₘ²), v₀ = 166 m/s, vₘ = 92 m/s | Arndt et al. 1999, p. 680 | Read from the copy of the paper supplied by the product owner; h/(Mv) at 720 u gives 2.519 pm, and the fit peaks at 222.9 m/s and is 61 % wide (`c60.test.ts`) | `src/experiments/double-slit/c60.ts` |
| Grating period 100 nm (slits nominally 50 nm); 1.25 m from grating to detector; a typical first-order angle of 25 µrad; oven at 900 to 1,000 K | Arndt et al. 1999, p. 680 | Read from the copy; λ/d reproduces the 25 µrad (`c60.test.ts`) | same |
| Best-fit mean open slit 38 nm against the manufacturer's 55 ± 5 nm; on average 2–3 infrared photons of 7–19 µm per molecule in flight | Arndt et al. 1999, p. 681 | Read from the copy; quoted on the page | same |
| Wavelength smaller than the molecule's diameter by "a factor of almost 400" | Arndt et al. 1999, p. 682 | Read from the copy; quoted on the page | same |
| The measured pattern (Fig. 2a) and the beam without the grating (Fig. 2b) | Arndt et al. 1999, p. 681 | **Described, not read:** the page gives the authors' description and no value from the figure | same |
| S = 2.42 ± 0.20 (conventional analysis); 245 trials in 220 hours; p = 0.039 (complete analysis) and 0.019 (conventional) | Hensen et al. 2015, preprint arXiv:1508.05949v1, pp. 1, 6 | Read from the preprint supplied by the product owner; the standard deviation is reproduced from S and n, and p = 0.019 from the Gaussian tail (`published.test.ts`) | `src/experiments/bell-test/published.ts` |
| k = 196 trials meeting the CHSH winning condition, I = 8(k/n − ½) | Hensen et al. 2015, preprint, Fig. 4 caption, p. 6 | Read from the preprint; gives I = 2.4 (`published.test.ts`) | same |
| Laboratories 1280 m apart; events space-like separated within 4.27 µs | Hensen et al. 2015, preprint, p. 3 | Read from the preprint; 1280 m / c reproduces 4.27 µs (`published.test.ts`) | same |
| State fidelity 0.92 ± 0.03; expected S = 2.30 ± 0.07 | Hensen et al. 2015, preprint, p. 5 | Read from the preprint; the measured S lies within one standard deviation of it (`published.test.ts`) | same |
| Counts for each combination of settings (Fig. 4a) | Hensen et al. 2015, preprint, p. 6 | **Not used:** printed only in a figure | same |

Millikan's potentials include the contact potential between the sodium and his copper collector (p. 372), so their offset is not a work function and the page compares only the slope.

## Change checklist

When adding or changing a model, add or update tests for:

- valid and invalid input domains, including boundary values;
- units and sign conventions;
- at least one exact solution, analytical limit or independent benchmark;
- the quantum safeguards that apply (normalisation, Hermiticity, unitarity, Born-rule consistency, boundary conditions, reproducibility);
- numerical convergence or error bounds when a solver, quadrature or fit is involved;
- the assumptions and limitations shown to learners, and the kind of result each view shows;
- a source, version and uncertainty for every empirical value.

## Model boundaries to keep visible

- **Double slit:** far field, monochromatic source, ideal slits and screen, no decoherence unless the which-path control adds it; the classical-particle option is a stated model (the incoherent sum of single-slit patterns), not a prediction of a specific classical theory. Davisson and Germer's beams are compared only with the grating formula for the top layer of atoms at normal incidence; scattering from deeper layers, the electrons' wavelength inside the metal and the width of the beams are outside the comparison. For C₆₀, the page calculates only the wavelength, the first-order angle and where the first-order peaks fall for the measured speeds; the shape of the measured pattern, the grating's van der Waals interaction and the molecules' internal states are described, not modelled.
- **Particle in a box:** one dimension, non-relativistic, no spin; walls either infinitely high or a sharp step of finite height. Real confining potentials are finite and have no sharp edges, and in a real material the electron's effective mass differs from its mass in vacuum.
- **Wave-packet evolution:** one dimension, non-relativistic, no spin; a finite grid and time step; effects of the grid's boundaries are reported.
- **Harmonic oscillator:** one dimension, an exactly quadratic potential, non-relativistic, no spin; real bonds are quadratic only for small stretches.
- **Measurement and uncertainty:** one dimension; each state is measured the instant it is prepared, so it does not evolve; the measurements are perfect, so all of the spread comes from the state; results are drawn inside the ranges shown.
- **Blackbody radiation:** an ideal blackbody in thermal equilibrium (emissivity 1 at every wavelength); real surfaces emit less at some wavelengths, and the visible band's edges are a convention.
- **Photoelectric effect:** ideal surface with a single work function; contact potentials, thermal emission and the spread of electron energies inside the metal are outside the model and are named in *Meaning*.
- **Interpretation:** no model in the engine decides between interpretations of quantum mechanics, and nothing in the app says that one does.
