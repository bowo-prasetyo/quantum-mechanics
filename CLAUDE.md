# Quantica: house rules

Quantica is an interactive learning app for the foundations of quantum physics (Vue 3, TypeScript, Vite) on one thread: from the failures of classical physics to the quantum description. Read [the product vision](docs/product/PRODUCT_VISION.md) before adding a feature and [the roadmap](docs/product/CURRICULUM_ROADMAP.md) before choosing one. [The architecture](docs/engineering/ARCHITECTURE.md) says where code goes and how to add an experiment. The rules below are the ones changes most often break; most are enforced by tests.

## Before you push

Run what CI runs:

```bash
npm test
```

```bash
npm run audit:localization && npm run audit:localization:runtime
```

```bash
npm run build
```

CI also runs the browser smoke test, with axe accessibility checks, against a build that includes the template experiment:

```bash
VITE_TEMPLATE=1 npm run build && npm run test:browser
```

(Start `npm run preview -- --port 4173` first.) If you change `src/modules.ts`, regenerate the README catalogue with `npm run docs:catalogue`.

Fill in the pull-request template (`.github/pull_request_template.md`): its product check is the roadmap's decision rules, answered before review. The *PR checklist* workflow checks the "Testing" section: tick a box only when you did it yourself; if you could not, leave it unticked with `Not done: <reason>` on that line, so the product owner sees it before merging. A ticked box that says it was not done ("not run locally", "not checked") fails.

## Product rules

- **One thread.** New work must close a gap in the thread and pass the roadmap's decision rules. Quantum computing belongs to Glass Qubit, space, time and motion to Physica ([family document](docs/product/FAMILY.md)).
- **Predict, then evidence.** Every experiment uses the shared prediction cards (`src/experiments/prediction.ts`, `PredictionCard.vue`). An explanation unlocks only after the run that tests it.
- **Statistical evidence decides statistical predictions.** Quantum outcomes are random. A prediction about frequencies or distributions declares how many events decide it (`decidedAfter`, usually with `eventsToDistinguish` from the engine), and its card says the sample is still too small until then. Never unlock on one lucky run, and never call a learner right or wrong before the evidence decides. Document why the number is enough beside it.
- **Model values wait for the evidence.** Where the *Experiment* section shows a simulated sample, a model value beside it that bears on a prediction (an expected curve or distribution, a model probability, spread or score) stays hidden while that prediction is open at the learner's level, and says it will appear once the evidence decides. Where no open prediction tests the setup, it shows as usual, so a higher level still adds. Each page's tests check it is hidden before the evidence decides and shown after. *Mathematics* is reference: it explains the results, may state them, stays open, and its heading asks the learner to open it after the run.
- **One page layout.** Every experiment page has the same sections in the same order; `src/experiments/layout.test.ts` checks it. Copy the template, `src/experiments/template/`.
- **Four kinds of Meaning.** Every statement in *Meaning* is marked observation, prediction, postulate or interpretation (`src/experiments/meaning.ts`, `MeaningStatements.vue`). No interpretation is written as settled fact; `meaning.test.ts` checks it.
- **Say what kind of result it is.** Every experiment view shows `ResultKind`: published measurement, exact model, numerical model or simulated sample. A simulation is never presented as a measurement.
- **Levels add, never hide.** Beginner, Intermediate and Advanced are mathematical depth. A higher level adds questions and mathematics; no topic is hidden at a lower one.
- **Honest coverage.** A topic counts as covered only when an experiment lets learners predict and see evidence for it.
- **Claim nothing unmeasured.** Docs describe what exists and what it is designed to do, never that it improves learning.
- **The template is for authors.** It is built only in development, in tests and in CI's browser job (`VITE_TEMPLATE=1`), never into the deployed site, and is not part of the catalogue.

## Where things live

| Thing | Single source | Notes |
|---|---|---|
| Modules and experiments | `src/modules.ts` | Home page, translations, titles and README are checked against it |
| Physics | `src/physics/` | Framework-free TypeScript, no imports from outside (`architecture.test.ts`). Follow [the scientific validation policy](docs/science/SCIENTIFIC_VALIDATION.md): exact solutions first, numerical methods validated against them, the quantum safeguards tested, a source for every empirical value |
| Randomness | `createRandom(seed)` in `src/physics/random.ts` | Every random outcome comes from a seeded generator, so a run can be replayed and shared. `Math.random` appears only in `freshSeed` (`conventions.test.ts`) |
| Interface text | `src/i18n/messages.ts` | Same keys in `en`, `id` and `ja`; use `t('key')` |
| An experiment page's text | that experiment's `copy.ts` dictionary, with a completeness test | Prediction text goes in `src/i18n/experiment-content.ts`; Meaning statements in the experiment's `meaning.ts`, translated through its `copy.ts` |
| Catalogue translations | `src/i18n/home-catalog.ts` | Keyed by module number and experiment id |

## Translation

- Never write `locale === 'en' ? … : …` or `{ en: …, id: …, ja: … }` in a component. `src/conventions.test.ts` fails on new ones.
- Both localisation audits are strict: any English left in a template, or in a rendered page in Indonesian or Japanese, fails.
- **Numbers come in three kinds.** Text a learner reads follows the language: `fixed()`, `significant()` or `formatNumber()` from `@/i18n/formatters`. Link parameters are data: `queryNumber()` from `@/composables/useQuerySync`, never a display formatter. TeX keeps English digits: `texNumber()`. `src/experiments/number-output.test.ts` checks share links and maths in every language.
- Accessible labels (`aria-label`, `title`, `alt`) must be fully translated. Build them from a translated template with slots, never by joining translations with English words. The runtime audit fails on these.

## Changing these rules

This file records product decisions. Change it in a pull request of its own, or with the product owner's explicit sign-off in the pull request description, never as a side effect of a feature. If a feature seems to need a new rule or structure, propose the rule first.

## Privacy

No accounts, tracking or analytics. Nothing about a learner is ever sent anywhere. The browser stores only the chosen language, theme and level (`qm-locale`, `qm-theme`, `qm.level`). Predictions and runs live in page memory and are gone when the page closes.
