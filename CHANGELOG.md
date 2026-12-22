# Changelog

## 1.5.0 (2026-12-22)

### Cards decide whichever option is true, and observations say where they were made

A peer review of the paper about these rules found four faults.

- **The number of events no longer depends on the answer.** `eventsToDecide` took the correct option as true. If that was a certainty it asked for one event, which a coin toss imitates half the time, and only a page's floor hid it: with 20 atoms, three quarters up would have passed for "all up" in 9 % of samples. Cards now use `eventsToTellApart` and `eventsToTellDistributionsApart`, which take each option in turn as the truth.
  - **Stern–Gerlach:** the repeated measurement needs 49 atoms instead of 20, and the 60° magnet 49 instead of 41, the number the page already showed at Advanced. Cards with the same options now need the same number.
  - **Double slit, measurement and uncertainty, and Alice alone:** no number changes.
- **The Bell scores are decided by exact sums.** They still used the normal approximation, with a margin, that version 1.1.0 removed elsewhere. `pairsToTellScoresApart` sums the exact distribution of |S|: 49 pairs per combination for both cards, instead of 40 and 60.
- **The Bell test no longer says that a local model's score never exceeds 2.** The limit binds the expected score. A sample from the hidden-direction model exceeds 2 by chance almost half the time, and the page now says so. Its interpretation statement also said, in effect, that giving up results that exist before measurement is a way out of the limit; random local results obey it too. It now says what else must go, and names the many-worlds view.
- **Observations have two headings,** *in the model* and *in the laboratory*, so that a simulated score no longer shares one with a measurement. There are still four kinds of statement; each observation now carries a `source`.
- **Stern–Gerlach, *Meaning*:** says that whether a measurement changed something physical or only our description is open, and that the postulate about the state afterwards does not answer it.
- **Measurement and uncertainty, Advanced mathematics:** still described the χ² test that version 1.1.0 replaced. It now gives the bound the cards use.

## 1.4.0 (2026-12-22)

### The prediction card no longer calls the model's answer "the evidence"

- **After a statistical prediction was decided, the card said "The evidence matches your prediction" or "differs from" it, then "The evidence shows:" and the correct option.** The comparison was with the model's correct option, not with the learner's own sample, and a sample of the required size points to the correct option in at least 95 % of samples, not in all. In the rare sample that pointed elsewhere, the card told the learner that their evidence showed something it did not. The product owner found this while reviewing the family paper. In all three languages:
  - The verdict now reads "Your prediction matches the answer" or "differs from the answer", and the correct option is labelled "The answer:".
  - When a random sample decided the prediction, the card adds: "A random sample decided this. Samples of this size point to the answer at least 19 times in 20, so if yours pointed elsewhere, collect another sample." Deterministic predictions, published data and the Bell test's answer cards, which give the same result every time, show no such note.
  - `decidedAfter`, `decidedWhenAll` and `decidedByAny` mark their decision `random`, and `decidedAfter` takes `{ random: false }` for a count of deterministic trials. A test checks both.

## 1.3.0 (2026-12-22)

### Interpretation statements say which interpretations agree

- **Four interpretation statements claimed agreement more widely than they showed.** The product owner found this while reviewing the family paper. The Bell test said "They all agree on every probability on this page" of three positions, one of which, questioning the free choice of settings, leads to models beyond quantum mechanics that need not make the same predictions. The double slit said "Every standard interpretation predicts the same pattern" without saying which interpretations count. In all three languages:
  - **Bell test:** the two interpretations that keep the predictions of quantum mechanics agree on every probability, and in neither can the correlations carry a message. Models that question the free choice of settings go beyond quantum mechanics as usually stated, and need not make the same predictions.
  - **Double slit:** interpretations that reproduce the predictions of quantum mechanics, as the three named do, predict the same pattern.
  - **Measurement and uncertainty, and Stern–Gerlach:** "All of them" and "They all agree" now say "Both" and "Interpretations of both kinds", so each claim covers the views the statement names.
  - **Template:** Bell tests rule out local properties fixed in advance "if the settings are chosen independently of them", the assumption the Bell test page now states.

## 1.2.0 (2026-12-22)

### The Bell bound's assumptions, and the Stern–Gerlach minimum defined

- **The Bell test now states the assumptions behind |S| ≤ 2.** The Meaning prediction said that any model in which each particle carries answers fixed before the measurement gives |S| ≤ 2. Fixed answers are not what the bound needs, and not enough: it holds for any local model, one in which each side's result depends only on its own setting and on what the pair carries from the source, with the settings chosen independently of what the pair carries; random local results obey it too. The statement, the page's focus line, the answer-card explanation and the Advanced mathematics (the mixture of answer cards must not depend on the settings) now say so, in all three languages. The product owner found this while reviewing the family paper.
- **The Stern–Gerlach minimum of 20 atoms now has its terms defined.** `SPOT_REGION` (4 × `SPOT_SPREAD`, fixed from the model, not the data) marks the two spot regions, and the comment says what a classical smear is: a deflection uniform between −1 and 1, blurred by the beam's spread, as for a moment pointing in a random direction. A new test computes both chances: 20 smear atoms all land in the regions with chance about 0.28²⁰ ≈ 9 × 10⁻¹² (the comment said "below 0.3²⁰ ≈ 10⁻¹⁰"), and under the model all 20 land there, with both spots occupied, in 99.87 % of runs.

## 1.1.0 (2026-12-21)

### Statistical predictions decided by the exact binomial distribution

- **A statistical prediction now waits for the fewest events from which a sample decides it correctly in at least 95 % of samples, at that number and every larger one, computed exactly from the binomial distribution** (`eventsToDecide` and `decisionAccuracy` in `src/physics/statistics.ts`). Before, the count came from a normal approximation: the number at which two 95 % intervals stop overlapping. That approximation does not deliver 95 % where a probability is near 0 or 1: for ½ against "all up" it asked for 4 events, which decide correctly only 69 % of the time. Pages were saved by their floors and margins, but the rule itself overstated what it guaranteed. The product owner found this while reviewing the family paper.
  - **Stern–Gerlach:** erasure (z, x, z) now needs 49 atoms instead of 54, and the 60° magnet 41 instead of 54; the others stay at the floor of 20. The exact chances of a correct decision are 97.9 %, 95.7 % and 96.7 % for the three that are not certain.
  - **Bell test:** Alice alone needs 33 pairs instead of 39, from the exact rule instead of a normal approximation with a 1.25 margin.
  - **Template:** 76 and 48 events instead of 89 and 51.
  - **Advanced mathematics:** the Stern–Gerlach page and the template now state the exact rule, in all three languages, in place of the 1.96 formula.
  - **Tests:** each page checks the exact chance is at least 95 % at its number and every number up to three times it, and that seeded samples agree with the exact chance; the engine's tests record the 69 % of the old rule. `eventsToDistinguish(p₁, p₂)` keeps its name and now gives the exact count, whichever probability is true.

### Pattern predictions decided by a proven bound

- **The double slit and the measurement page now decide a prediction about a whole distribution once a sample is more likely under the correct distribution than under every wrong one in at least 95 % of samples, with the number of events from a proven bound** (`eventsToDecideDistributions`, `bhattacharyyaCoefficient` and `logLikelihoodRatio` in `src/physics/statistics.ts`). The chance of a wrong decision after N events is at most Σ_q (Σ_b √(p_b q_b))^N, the Chernoff bound, which holds however sparse the bins. Before, the count came from normal approximations to a χ² test, with a 1.25 margin on the double slit. With most of the 100 bins expecting one or two detections, those approximations fail: at 800 eV the stripes prediction was decided correctly in only 91.6 to 94 % of seeded samples, and the χ² test rejected even the true pattern in 10 to 19 % of them. The product owner found this too.
  - **Double slit:** the bound asks for 28 to 74 detections across the sliders; every pattern prediction now needs the floor of 100, kept so the stripes are plain to see (before: 125 to 268). At 100, the worst setting is decided correctly in 99.7 % of 1000 seeded samples. The 1.25 margin is gone.
  - **Measurement and uncertainty:** the bands in momentum need 57 results instead of 74 (99.1 % correct in 1000 seeded samples).
  - **Advanced mathematics:** the double-slit page states the likelihood rule and its bound, in all three languages, in place of the χ² test.
  - **Tests:** the engine checks the bound against the exact multinomial sum; the double slit checks, with 1000 seeded samples at twelve settings, at least 95 % at the bound's own number and at the page's (before: at least 85 % with 40).

## 1.0.0 (2026-12-21)

### Citation

- **`CITATION.cff` describes the app for citation:** its title, a short abstract, its author, licence, source and live site. GitHub shows it as "Cite this repository", and Zenodo uses it to archive each GitHub Release with a DOI.

### Model values wait for the evidence (pages)

- **On the four pages with a simulated sample, a model value that bears on an open prediction now waits for the evidence,** as the new house rule asks. It shows "—" with a note that it appears once the evidence decides; where no open prediction tests the setup it shows as before.
  - **Stern–Gerlach:** the model probability of up, its expected spread and the atoms needed to tell it from ½, for the apparatus a prediction asks about.
  - **Bell test:** the model correlations and score, and the largest score quantum mechanics allows, while the score prediction, or the prediction about the current source, is open.
  - **Double slit:** the model's expected pattern, the electron wavelength and the stripe spacing, and the detections needed to tell stripes from a smooth band.
  - **Measurement uncertainty:** the model's distribution and the model spreads and their product, for a state a prediction asks about.
- **The Mathematics heading now reads "Explore the mathematics, after your run",** in all three languages. Mathematics explains the results and may state them; it stays open as reference (the product owner's choice).
- `openPredictions` and `modelMayShow` in `src/experiments/prediction.ts` are the shared rule; each page's tests check a value is hidden before the evidence decides and shown after.

### Model values wait for the evidence (rule)

- **A new house rule and an addition to product principle 12:** beside a simulated sample, a model value that bears on an open prediction (an expected curve or distribution, a model probability, spread or score) stays hidden until the evidence decides that prediction. Until now the explanation waited for the evidence, but from Intermediate up four pages could show the model's answer beside the sample: Stern–Gerlach, Bell test, double slit and measurement uncertainty. Found while comparing Quantica with QuVis for the family paper. *Mathematics*, which explains the results and may state them, stays open as reference, and its heading will ask learners to open it after the run (the product owner's choice). This entry changes the rule only; the pages follow in a separate pull request.

### README status brought up to date

- **The README's *Status* section said no experiment was built,** left over from the foundation stage, while its catalogue lists ten. It now points to the catalogue, which is generated from `src/modules.ts`, so it does not need a count of its own.

### Instruments in the learner's language

- **The footer's link to Instruments opens it in the learner's language,** now that the page has an Indonesian and a Japanese version: `…/projects/id/` and `…/projects/ja/`, and `…/projects/` in English. It still carries no tracking or query parameters. The [family document](docs/product/FAMILY.md) says so, with the same text as in Physica and Glass Qubit. `src/family.test.ts` checks the address in every language.

### Every page findable, in every language

- **Every page has an address of its own in each language, and the build writes each one as a page** (the product owner's request, December 2026: step 2 of making the translations findable). The Stern–Gerlach experiment in Japanese is `…/quantum-mechanics/ja/spin/stern-gerlach/`; `…/spin/stern-gerlach/` follows the learner's language. Until now a search engine saw one page per language, the start page; now it sees the home page and all ten experiments in English, Indonesian and Japanese (44 pages), each with its own title and description from the catalogue, its own address (`canonical`) and its address in every language (`hreflang`). The build writes them with `sitemap.xml` and a `404.html` (`scripts/prerender.mjs`, `src/prerender.ts`); the app mounts over the written page in the learner's language. [docs/engineering/ADDRESSES.md](docs/engineering/ADDRESSES.md) explains the design.
- **Old links still work.** Addresses with `#/` and `?lang=` (shared setups, bookmarks, links from Physica and Glass Qubit) become their new form when the page opens.
- **Choosing a language** on an address that names one moves the address to the chosen language; a default address stays as it is. The choice is saved, as before.
- **The build now knows where Quantica is published,** `/quantum-mechanics/`, so one build no longer works from any folder: to publish elsewhere, build with `BASE_PATH` (ADDRESSES.md says how). `npm run preview` serves at `http://127.0.0.1:4173/quantum-mechanics/`; CI and the browser smoke test use it, and the smoke test also opens a language's address, a default address and two old links.
- **The family document** (principle 6) says how the apps give each language an address, with the same text in Physica and Glass Qubit. The README's catalogue links to the new addresses.

### An address per language

- **Each language has its own address, for search engines and links** (agreed: the product owner's decision, December 2026; principle 6 of [the family document](docs/product/FAMILY.md) gains the rule, with the same text in Physica and Glass Qubit). `?lang=en`, `?lang=id` or `?lang=ja` opens Quantica in that language, before the saved choice and the browser's languages, as Glass Qubit already did; choosing a language in the menu removes it, so the choice sticks. `index.html` lists the three addresses and the default (`hreflang` links), `public/sitemap.xml` lists them for search engines, and the page description follows the language. The footer's link to Physica now carries the learner's language, as the links to Glass Qubit did. `src/i18n/language-address.test.ts` keeps the addresses, the start-up script and the app in step; [the internationalization guide](docs/engineering/INTERNATIONALIZATION.md) explains it. Until now a search engine saw only the English start page. Experiment pages are still not separately findable; that needs a change of address, which is a decision of its own.

### Instruments

- **The footer links to Instruments,** the page that lists all the product owner's apps: "Instruments, all apps by Bowo Prasetyo", after the sister apps, with a small dial (Instruments' mark) in the text colour, in English, Indonesian and Japanese. The link is plain, with no tracking or language parameters, since the page is in English only. The [family document](docs/product/FAMILY.md) records it under *How they connect*, with the same text as in Physica and Glass Qubit. `src/family.test.ts` checks the address.

### Indonesian: the same terms as Glass Qubit

- **Probability is *probabilitas*, and an expectation value *nilai harapan*,** as in Glass Qubit (the product owner's decision, December 2026). Quantica wrote *peluang* (about 100 texts) and *nilai harap* (8). *Probability density* becomes *rapat probabilitas*. The [Indonesian glossary](docs/engineering/glossary-id.md) records the new terms, so the glossary test fails on the old ones, and [the guide](docs/engineering/INTERNATIONALIZATION.md) asks that a term changed in one app be changed in the others.

### Translation guide and glossaries

- **[docs/engineering/INTERNATIONALIZATION.md](docs/engineering/INTERNATIONALIZATION.md)** says where every text lives, how the language is chosen, how to write translatable text, numbers and formulas, what is not translated, which tests and audits check what, and how to add text or a language. The translations still await review by physics-literate speakers; the guide says so.
- **Glossaries for [Indonesian](docs/engineering/glossary-id.md) and [Japanese](docs/engineering/glossary-ja.md)** record the terms the translations use, about 70 each, and each language's style. They were drawn from the translations themselves, where nearly every term was already used the same way throughout.
- **`src/i18n/glossary.test.ts`** reads the glossaries' checked tables and every text a learner sees (`translationCorpus()` in `src/i18n/translation-corpus.testing.ts`: messages, catalogue, page text and prediction cards). It fails when a translation renders a term differently, when a Japanese numeral touches Japanese text without a space, and when the corpus misses an experiment in the catalogue.
- **Terms made consistent**, where the analysis found two renderings:
  - *Prediction* (Indonesian): the interface said *prediksi*, the pages *ramalan*; now *prediksi* everywhere (about 50 texts).
  - *Prediction* (Japanese): the learner's own prediction is 予想 everywhere, as the pages already said; the interface said 予測 (the Predict section, the cards, the home page). A model's or theory's prediction stays 予測, and Bell test's five 予言 become 予測.
  - *Published measurement*: Indonesian *pengukuran terbitan* (3 headings) becomes *pengukuran yang dipublikasikan*, as in the kind of result; Japanese 公表された becomes 発表された, as on the pages.
  - *Sample* (Japanese): サンプル (4 texts) becomes 標本, as in *Simulated sample*.
  - Japanese spacing: seven numerals on the home page and in the catalogue gain the space the pages use (1 個ずつ); one particle-in-a-box option names the electron (電子), which it had left out.

### Formulas: symbols, not words

- The family rule is applied. Fourteen English words in seven formulas become symbols defined in translated text beside them, or move into that text:
  - **Double slit:** *P*<sub>which-path</sub> becomes *P*′, "the probability P′(x) has no cross term". In de Broglie's 1927 wavelength, *V*/volt becomes *V*/(1 V).
  - **Particle in a box:** *(even states)* and *(odd states)* move into the sentence before the two matching conditions, and *eV at L = …* becomes *eV (L = …)*.
  - **Tunnelling:** *T*<sub>packet</sub> becomes *T̄*, named in the text as the averaged *T*.
  - **Wave packet:** *nm for σ₀ = …* becomes *nm (σ₀ = …)*.
  - **Blackbody:** *B*<sub>λ</sub><sup>classical</sup> becomes *B̃*<sub>λ</sub>, named in the text with the Rayleigh–Jeans law, and *as hf ≪ kT* becomes *(hf ≪ kT)*.
  - **Photoelectric:** Millikan's *statvolt* is written with its unit symbol, statV.
- `src/formula-notation.test.ts` reads every TeX formula and fails on any word that is not a unit symbol (nm, eV, fs, erg, esu, statV…), an abbreviation or an operator name (sinc, erfc, Re). The lists are in `src/formula-notation.testing.ts`.
- The runtime localization audit now reads formulas too. It skipped them before, so a word in a formula never failed it. Unit symbols and operator names from the same lists pass.

### Formulas hold symbols, not words

- Principle 6 of the [family document](docs/product/FAMILY.md), *The same languages*, gains a rule for all three apps (agreed: the product owner's decision, December 2026): a formula reads the same in every language, so a word in it becomes a symbol defined in translated text beside the formula, or moves into that text; standard abbreviations such as GR, max and min may stay, and each app's tests fail on any other word in a formula. The same text is added in Physica and Glass Qubit. Documents only: Quantica's few English formula words (*classical*, *packet*, *eV at*, *nm for*, *volt*) and the audit that checks formulas change in a later pull request.

### Links to Glass Qubit lessons

- **Stern–Gerlach:** *Meaning* gains *Beyond this module: the spin as a qubit*: a spin ½ is a two-level system, and its cos²(θ/2) rule is a qubit's probability of 0 on the Bloch sphere. It links to Glass Qubit's lesson *Reading the Bloch sphere*. The last prediction's explanation no longer names that lesson, so the page points to it once.
- **Bell test:** *Meaning* gains *Beyond this module: entangled pairs as qubits*: the singlet is one of the Bell states, and Quantica leaves the general treatment of two-particle systems to Glass Qubit. It links to the lessons *Bell pair* and *Correlation is not entanglement*. The *Next* card no longer links to Glass Qubit's start page.
- Each link opens the lesson itself, in the learner's language (`glassQubitLessonUrl` in `src/family.ts`), in English, Indonesian and Japanese. Glass Qubit's two lessons link back to these experiments. The [family document](docs/product/FAMILY.md) lists every bridge, with the same text in Physica and Glass Qubit.

### Amber marks the newest detection

- **Double slit and Stern–Gerlach:** the newest detection on the screen is drawn in Detection amber, larger than the rest and ringed, so the single event that just happened is easy to find among the pattern it joins. A legend entry names it (*Newest detection*, *Newest atom*), and the screen's accessible description says where it landed: its position in millimetres, or which spot. In Indonesian and Japanese too.
- So that amber stays the only warm colour on these screens, Stern–Gerlach's lower-spot atoms change from the warning colour (yellow in the dark theme) to a new `--teal` token.
- [Brand identity](docs/brand/BRAND_IDENTITY.md) gains *Amber in the experiments*: at most one amber point per experiment, the shared `.newest-detection` and `.newest-ring` classes, and how it avoids relying on colour alone.
- The family document's *Brand family* paragraph records Quantica's symbol, Detection amber and palette, which were "proposed" until now. The same text is updated in Physica and Glass Qubit.

### Logo, favicon and colour theme

- **The Quantica symbol:** a Q drawn as a detector screen seen face-on. Inside it, single detections build interference fringes, and one amber point marks the latest detection: the family's shared "thing to watch". It replaces the provisional wave-and-dot favicon in the browser tab and the top bar. The favicon is a simplified form for 16–32 px. A home-screen icon for phones and tablets is new.
- **Logo files:** horizontal and stacked logos for light and dark backgrounds, a 512 px symbol and a GitHub social preview card, in `docs/brand/`. The README opens with the stacked logo.
- **Colour theme:** the palette is named and set: Deep Indigo `#24204F`, Indigo `#3F3FA3`, Violet `#6B3FA0`, Lavender `#B4B6FF`, Mist `#EEEEFF` and Detection amber `#FFC44D`. The app's accent, primary and postulate colours now come from these brand tokens. Their values are unchanged, so every page looks as before apart from the new symbol. New tokens: `--brand-lavender`, `--brand-mist` and `--brand-amber-ink`. `--brand-amber` changes from Physica's `#FFC857` to Quantica's own amber (no page used it yet).
- [Brand identity](docs/brand/BRAND_IDENTITY.md) records the concept, palette, contrast ratios, theme tokens and usage rules. `scripts/brand/make-brand.py` and `make-png.mjs` regenerate every file. `src/brand.test.ts` checks that the palette agrees in the generator, the CSS and the document, that the symbol uses amber exactly once, and that every listed file exists.

### The name: Quantica

- The app is named **Quantica**, replacing the working name *Quantum Mechanics*: in the top bar, footer, browser-tab titles, the home link's accessible label in every language, the README and the product documents. The repository and the site's address keep the name `quantum-mechanics`. The family document says so in all three sister apps.

### Bell test

- **Bell test** (Module 7), at `/entanglement/bell-test`: a source sends pairs of spin-½ particles to Alice and Bob, who each measure theirs at one of two angles, chosen at random for every pair, on four sliders. Three sources: entangled pairs in the singlet, a local model in which each pair shares a hidden direction, and answer cards the learner writes. Every outcome comes from a seeded generator, so a shared link replays the sample. The page labels it a simulated sample.
- A table gives each combination's pairs, same results, correlation E and Alice's fraction of up. Readouts give the score S and its size, the local limit 2 and each side's fraction of up. A plot shows the correlation against the angle between the analysers, with the quantum curve −cos(a − b), the hidden-direction line and the measured points. The latest pairs are listed. Intermediate adds the model's E and S and the expected spread of S; Advanced adds 2√2 and the pairs that decide the score.
- A panel labelled as a published measurement shows the loophole-free test of Hensen and colleagues (2015): S = 2.42 ± 0.20 from 245 trials, the 1.3 km separation, the p-values and the S expected from the state, on a line beside 2 and 2√2. Values are printed numbers from the authors' preprint; the counts for each combination appear only in a figure and are not used. A shared link can open with it shown (`data=hensen`).
- Predictions: always opposite at equal angles, S for entangled pairs at the best angles, and Hensen and colleagues' S (Beginner); each side alone, and S for the hidden-direction model (Intermediate); whether any answer card can exceed 2 (Advanced). The predictions about S wait for 40 or 60 pairs in every combination, as the validation policy documents.
- Mathematics: correlations and the score (Beginner); the singlet, its probabilities, no signalling and the spread of S (Intermediate); the CHSH proof, Tsirelson's bound and the decision rule (Advanced). *Meaning* keeps every interpretation of the violation open.
- Engine: `bell.ts`, the singlet as a tensor product of spin states, with its correlations, the hidden-direction model, answer cards and the CHSH score.
- The Stern–Gerlach page now leads on to it, and it links to Glass Qubit for entangled pairs as a quantum circuit.

### Interference of C₆₀ molecules

- **Published measurements on the double slit** (Module 2), at `/duality/double-slit`: a second panel shows the 1999 experiment by Arndt and colleagues, who sent C₆₀ molecules through a grating with slits 100 nm apart. Readouts give the printed speed and set-up, and λ = h/(Mv) = 2.52 pm for the whole molecule (printed: 2.5 pm), the first-order angle and where the first-order peaks land. A drawing, labelled as calculated, shows how the measured spread of speeds spreads those peaks. The measured pattern is printed only as a graph, so the page describes it in the authors' words and reads no value from it. Notes explain why the molecules' thermal photons leave the pattern intact. A shared link can open with the panel shown (`data=c60`, or `data=davisson-germer,c60` for both).
- Predictions: what was recorded (Beginner), and how the wavelength compares with the molecule and the slits (Intermediate). Both are decided when the measurements are shown.
- Mathematics adds a whole molecule's wavelength at Intermediate, and how a spread of speeds blurs the side peaks at Advanced. *Meaning* adds an observation from the measurements.
- Engine: the atomic mass constant (CODATA 2018) and `deBroglieWavelength(mass, speed)`.

### Davisson and Germer's electron diffraction

- **Published measurements on the double slit** (Module 2), at `/duality/double-slit`: a panel shows Davisson and Germer's 1927 electron beams from a nickel crystal. Each beam's wavelength from its angle, d sin θ, is plotted against h/p from its voltage: 15 of the 16 beams of their Table II lie within 3 %, and the 54-volt beam gives 1.65 Å against 1.67 Å. A table lists every beam as printed, and notes say what is not plotted and that Table I's wavelengths are calculated, not measured. A shared link can open with the panel shown (`data=davisson-germer`).
- Prediction (Intermediate): how the measured wavelengths compare with λ = h/p. It is decided when the measurements are shown.
- Mathematics adds the grating rule for a crystal at Intermediate, and de Broglie's wavelength as Davisson and Germer wrote it at Advanced. *Meaning* adds an observation from their measurements.
- Fixed two section headings in `SCIENTIFIC_VALIDATION.md` (Finite well and Blackbody radiation) that the finite-well change had broken.

### Finite well

- **Finite walls on the particle in a box** (Module 4), at `/systems/particle-in-a-box`: a *Walls* switch between infinitely high and a finite height, with a slider from 0.5 to 10 eV. With finite walls the plot shows half a width into each wall, the wave function reaching into the walls and decaying there, and only the bound states. Readouts add how many states are bound and, at Intermediate, the probability inside the walls. Infinitely high walls stay the default, so existing links open as before. Every curve is exact, and the page still labels it an exact model.
- Predictions:
  - Beginner: lowering the walls to 2 eV lowers the lowest energy, from 0.376 to 0.229 eV at 1.0 nm.
  - Intermediate: the electron is found inside the walls 2.6 % of the time; walls 2 eV high hold three states.
  - Advanced: a well 0.2 nm wide with walls 0.5 eV high still holds one state.

  Each is decided by one look at the setup that tests it. The earlier predictions, about infinitely high walls, count only looks with infinite walls.
- Engine: `finite-well.ts`, the bound states of the finite square well from the roots of its matching conditions, checked against the eigenvalues of the discretised Hamiltonian, and the Crank–Nicolson solver benchmarked on it.
- Mathematics adds the matching conditions at Intermediate and the count of bound states at Advanced, and *Meaning* adds the model's prediction for finite walls.

### Blackbody radiation

- **Blackbody radiation** (Module 1), at `/classical/blackbody`: the spectrum of an ideal blackbody from 300 to 10 000 K, on a logarithmic wavelength axis from 100 nm to 100 μm with the visible band marked. The vertical axis is relative to the peak or a fixed logarithmic scale. A switch shows the classical (Rayleigh–Jeans) prediction beside Planck's law. Intermediate adds a graph of the average energy of one standing wave, kT classically and hf/(e^(hf/kT) − 1) with steps of hf; Advanced adds the fraction of the power that is visible. Every curve is exact, and the page labels it an exact model.
- Predictions:
  - Beginner: doubling the temperature halves the peak wavelength; the classical prediction rises without limit at short wavelengths.
  - Intermediate: doubling the temperature multiplies the total power by 16; a short-wavelength mode holds far less than kT.
  - Advanced: an object at room temperature emits about 10⁻²³ of its power as visible light.

  Each is decided by one look at the setup that tests it.
- Engine: `blackbody.ts`, Planck's and the Rayleigh–Jeans laws, a mode's average energy, Wien's peak, σT⁴ and the fraction of the power below a wavelength, all from the exact SI constants.
- The photoelectric page now leads on to it, and the Stern–Gerlach page points to matter-wave evidence and the finite well as next on the roadmap.

### Harmonic oscillator

- **Harmonic oscillator** (Module 4), at `/systems/harmonic-oscillator`: an electron held by a spring-like force, V = ½kx², with a slider for the stiffness. The learner chooses a state, n = 0 to 5, the superposition of n = 0 and 1, or a coherent state, and plays time. The page draws the well, its levels and the state's density at its energy, and plots ⟨x⟩ over time. Every curve is exact, and the page labels it an exact model.
- Predictions:
  - Beginner: equally spaced levels; the lowest energy ½ħω, not zero; four times the stiffness doubles the step.
  - Intermediate: a coherent state swings like a mass on a spring and keeps its shape.
  - Advanced: the ground state is found beyond its classical turning points about 16 % of the time.

  Each is decided by one look at the setup that tests it.
- Engine: `oscillator.ts`, exact energies, Hermite-function states and the coherent state. The Crank–Nicolson solver is benchmarked against them for this potential.
- The tunnelling page now leads on to it, and the Stern–Gerlach page points to blackbody radiation as next on the roadmap.

### Measurement and uncertainty

- **Measurement and uncertainty** (Module 5), at `/measurement/uncertainty`: many particles are prepared in one state, one Gaussian packet or two at ±3 nm with a width from 0.5 to 2 nm, and each is measured once, for its position or for its momentum. Each result is drawn from the Born-rule density by a seeded generator, so a shared link replays the sample. Two histograms show the results, with their averages and spreads. Intermediate adds s_x s_p against ħ/2; Advanced adds the exact spreads. The page labels the results a simulated sample.
- Predictions:
  - Beginner: identically prepared particles give different results; a narrower packet gives wider momentum results, though no particle's position was measured; the expectation value of two packets, where almost no result lands.
  - Intermediate: two packets keep one packet's momentum spread, so σ_x σ_p is about six times ħ/2.
  - Advanced: bands in the momentum results of two packets.

  Each needs 30 results in each sample it uses (74 for the bands). Seeded simulation shows each is decided correctly in at least 99.6 % of samples.
- Engine: `position-momentum.ts`, closed-form position and momentum densities of one or two Gaussian packets, validated against grid integration and a numerical Fourier transform.
- The Stern–Gerlach page now points to the harmonic oscillator as next on the roadmap.

### Stern–Gerlach experiment

- **Stern–Gerlach experiment** (Module 6), at `/spin/stern-gerlach`: silver atoms from an oven go through one, two or three magnets, with blocks on the lower beams and the turned magnet's angle on a slider. Each atom's path is drawn from the Born probabilities by a seeded generator, so a shared link replays the sample. The page labels it a simulated sample.
- Predictions:
  - Beginner: two spots, not a smear; the same answer along the same axis; half and half at 90°; a measurement along x erasing the answer along z.
  - Intermediate: three quarters at 60°, not a coin toss.
  - Advanced: the reversed magnet and the half angle.

  Each is decided by enough atoms to tell the correct fraction from the nearest wrong one (20 or 54). Seeded simulation shows each is decided correctly in at least 96 % of samples.
- Engine: `spin.ts`, spin ½ along an axis, validated against the Born rule, the eigenvalue equation and the rotation's −1 after a full turn.

### Quantum tunnelling: barrier height, and accuracy at every setting

- A new beginner prediction asks what happens when the barrier is made twice as high, from 2 eV to 4 eV, with 1 eV against 0.3 nm. Transmission falls about twelvefold. The page now has a prediction for each of energy, width and height.
- The page's grid is twice as fine (0.01 nm). A run of every one of the 880 slider settings showed the first grid differing from the exact result by up to 6.8 % near E = V₀, although the page promised 1 % wherever T was above 10⁻³. Now every setting is within 2 %, and the page says so.

### Quantum tunnelling

- **Quantum tunnelling** (Module 4), at `/systems/tunnelling`: an electron's wave packet meets a rectangular barrier, with sliders for the energy, the barrier's height and its width. The Crank–Nicolson solver evolves it until it has left the barrier, and the page shows how much was transmitted and reflected, labelled as a numerical model, beside the exact transmission at Intermediate and the exact packet average at Advanced.
- Predictions: a particle below the barrier's height, and doubling the width (beginner); a particle above it (intermediate); resonance above the barrier (advanced). Each is decided by a complete run at its setting.
- Engine: `barrier.ts`, the exact rectangular-barrier transmission and its average over a packet, validated against an independent integration. The solver agrees with it within 0.5 % at every prediction setting and within 4.3 % at the sliders' extremes.
- The particle-in-a-box page now leads on to it.

### Photoelectric effect: Millikan's measurements

- The photoelectric page shows Millikan's 1916 measurements on sodium, labelled as a published measurement: the slope he adopted, 4.128 × 10⁻¹⁵ V s, against today's exact h/e (0.19 % apart), his six points read from his Fig. 6 with a line of slope h/e through them, and at Advanced the nine slopes of his Table II. A new intermediate prediction asks how his points compare with the model before they are shown; the data appear only when asked for, or from a shared link that shows them.
- The Mathematics section at Advanced explains why his h came out 0.9 % low while his slope agrees within 0.2 %.
- The values, their pages and how they were checked are recorded in the scientific validation policy.

### P1: the first four experiments

- **Photoelectric effect** (Module 1): wavelength, brightness and an abstract work function; Einstein's exact model. Predictions on colour against brightness and on the slope h/e. At first it used no published measurements, because the sources could not be checked from the build environment.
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
