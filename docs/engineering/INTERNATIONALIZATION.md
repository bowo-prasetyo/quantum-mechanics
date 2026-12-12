# Internationalization

Quantica speaks English, Bahasa Indonesia and Japanese. Every word a learner reads or hears is translated, accessible labels included ([family document](../product/FAMILY.md), principle 6). English is the source language: every other text is a translation of an English one. This guide says where text lives, how a page is translated, which rules the tests enforce, and how to keep terms consistent. The house rules in [CLAUDE.md](../../CLAUDE.md) take precedence over it.

**Status.** All three languages are complete: the tests fail on any text left untranslated. The Indonesian and Japanese translations have not yet been reviewed by physics-literate speakers of each language. The glossaries record the terms the translations use today, which a reviewer may change.

## Where text lives

| Text | Source | Translated by |
|---|---|---|
| The interface: header, home page, prediction cards, section headings, kinds of result and of Meaning | `src/i18n/messages.ts`, by key | `t('key')`, and `format(locale, key, values)` for a message with `{placeholders}` |
| The catalogue: module titles and roles, experiment titles and summaries | `src/modules.ts` (English) | `src/i18n/home-catalog.ts`, keyed by module number and experiment id |
| An experiment page's text, its Meaning statements included | the page's `.vue` file and `meaning.ts` (English) | the page's `copy.ts`: a `CopyDictionary` keyed by the English, with `[Indonesian, Japanese]` |
| Prediction cards: question, task, options, explanation | the page's `predictions.ts` (English) | `src/i18n/experiment-content.ts`, by experiment and prediction id |

Never write `locale === 'en' ? … : …` or `{ en: …, id: …, ja: … }` in a component; `src/conventions.test.ts` fails on new ones. A text that is not in one of these sources cannot be translated or checked.

A page's localizer (`createLocalizer` in `src/experiments/copy.ts`) returns the English for any text missing from its dictionary, so a missing entry shows English rather than nothing. The tests below make sure that never ships.

## Choosing the language

When Quantica opens, it uses the first of (`initialLocale` in `src/i18n/locales.ts`; the start-up script in `index.html` follows the same order before the first paint):

1. the language the address names: `/en/`, `/id/` or `/ja/` after `/quantum-mechanics/`, as in `https://bowo-prasetyo.github.io/quantum-mechanics/id/spin/stern-gerlach/` (or `?lang=id` in an old address);
2. the learner's earlier choice in the language menu, stored in the browser as `qm-locale`;
3. the browser's preferred languages, in order (`detectLocale`): any `id-…` is Indonesian, any `ja-…` Japanese, any `en-…` English;
4. English.

Choosing a language in the menu changes every page at once, sets `<html lang>`, the title and the page description, and saves the choice. An address that names a language moves to the chosen one (`/ja/…` becomes `/id/…`); a default address stays as it is and follows the saved choice on the next visit. A language in the address is not saved. Nothing else about the learner is stored (CLAUDE.md, *Privacy*).

**An address per language** ([family document](../product/FAMILY.md), principle 6). Every page has an address in each language and a default one, and the build writes each address as a page of its own in its language, so a search engine finds every experiment in every language: [docs/engineering/ADDRESSES.md](ADDRESSES.md) explains the design. Each page's title and description follow its language (`src/documentHead.ts`); its head names its own address and its address in every language (`hreflang`), and the build writes `sitemap.xml`. Links to Physica and Glass Qubit carry the learner's language with `?lang=` (`src/family.ts`), which all three apps read.

## Writing translatable text

- **Whole sentences.** Put a whole sentence in one text, with `{placeholders}` for values. Never build a sentence from pieces in code: the word order differs between languages. Placeholders must match between the English and each translation (`locales.test.ts` and each page's copy test check it).
- **Accessible labels** (`aria-label`, `title`, `alt`, `aria-valuetext`) are translated like any other text. Build them from a translated template with slots, never by joining translations with English words such as "against" or "versus". The runtime audit fails on these.
- **Names of controls in sentences.** When a sentence names a button or a setting, use the same words as the control, so the learner can find it.

## Numbers

Numbers come in three kinds (CLAUDE.md):

- **Text a learner reads** follows the language: `fixed()`, `significant()` or `formatNumber()` from `@/i18n/formatters`. Indonesian writes a decimal comma (2,8); English and Japanese a point (2.8). Never `toFixed` in template text (`conventions.test.ts`).
- **Link parameters** are data: `queryNumber()` from `@/composables/useQuerySync`, never a display formatter, so a shared link opens the same setup in every language.
- **TeX** keeps English digits: `texNumber()`.

`src/experiments/number-output.test.ts` checks share links and maths in every language.

## Formulas

A formula reads the same in every language ([family document](../product/FAMILY.md), principle 6): it holds symbols, and translated text beside it says what each symbol means. A word in a formula becomes a symbol, or moves into that text. Unit symbols (nm, eV, statV), the few operator names (sinc, erfc, Re) and abbreviations allowed in formulas are listed in `src/formula-notation.testing.ts`; `src/formula-notation.test.ts` fails on any other word in a TeX text command. Add to the lists only what Indonesian and Japanese texts also write unchanged.

## What is not translated

- The name **Quantica**, the names of people (Japanese may write them in katakana, as each page does), and the titles of cited papers.
- Formulas, symbols and units (see above), and notation such as ⟨x⟩ and σ_x.
- Routes, link parameters and seeds, so a shared link works in every language.

## Terms

Each language has a glossary: [Indonesian](glossary-id.md) and [Japanese](glossary-ja.md). It lists the rendering of each physics and interface term, and the language's style. The glossaries are the single source for terms: `src/i18n/glossary.test.ts` reads their checked tables and fails when a translation renders a term differently. It also checks two points of Japanese style: a space between a numeral and Japanese text, and 予想 (not 予測) for the learner's own prediction in the prediction cards.

The test reads every text a learner sees, gathered by `translationCorpus()` in `src/i18n/translation-corpus.testing.ts`: the interface messages, the catalogue, each experiment's page text and its prediction cards. When an experiment is added, add its copy and predictions there; the test fails until the corpus holds every experiment in the catalogue.

To change a term, change it in the glossary; the test then lists every text that still uses the old one. To add a term, add a row and run the test: it fails if the term is not used anywhere, or if some text renders it differently. A word with more than one sense (*well*, *spread*) goes in the glossary's last table, which is not checked.

The sister apps share many terms, and use the same rendering for each: [Glass Qubit's glossaries](https://github.com/bowo-prasetyo/quantum-lab/tree/main/docs) agree with Quantica's where both list a term (*probabilitas* and *nilai harapan* in Indonesian, for example). When a term changes in one app, change it in the others.

## Tests and audits

| Check | What it fails on |
|---|---|
| `src/i18n/locales.test.ts` | A message missing in a language, or with different placeholders |
| `src/i18n/home-catalog.test.ts` | A module or experiment without a translation, or a stale one |
| `src/i18n/experiment-content.test.ts` | A prediction card text without a translation, or a stale one |
| each experiment's `copy.test.ts` | A text on the page (its `.vue`, `predictions.ts` and Meaning) missing from its `copy.ts`, a stale entry, different placeholders |
| `src/i18n/glossary.test.ts` | A term rendered differently from the glossary; Japanese style |
| `src/formula-notation.test.ts` | A word in a formula |
| `src/experiments/number-output.test.ts` | A share link or TeX number written with a language's digits |
| `src/conventions.test.ts` | Inline translations, `toFixed` in template text, English joined into an accessible label |
| `npm run audit:localization` | English text left in a template or a static attribute (`scripts/audit-localization.mjs`) |
| `npm run audit:localization:runtime` | Any English on a page rendered in Indonesian or Japanese, formulas included; English glue words in a translated label; an unnamed control; a wrong document language. It renders every page, at Advanced and with shared links that open other states, and writes a report to `artifacts/` |

## Adding text

1. Write the English where it belongs (table above).
2. Add the Indonesian and Japanese beside it, using the glossaries' terms.
3. Run `npm test` and both audits. The completeness tests name anything missing; the glossary test names any term rendered differently.

Adding an experiment: see [the architecture](ARCHITECTURE.md), *Adding an experiment*, and add its copy and predictions to `translation-corpus.testing.ts`.

## Adding a language

A fourth language touches the types that hold two translations, so it is a larger change than adding text:

1. Add the code to `SUPPORTED_LOCALES` and `LOCALE_OPTIONS` (`src/i18n/locales.ts`), to `detectLocale`, and to the start-up script in `index.html`. Its addresses, `hreflang` links and sitemap entries follow from `SUPPORTED_LOCALES`.
2. Add its messages to `messages.ts`, and its catalogue to `home-catalog.ts`.
3. Widen `CopyDictionary` (`src/experiments/copy.ts`) and the prediction translations (`experiment-content.ts`) to hold it, and translate every page.
4. Add its number format (its tag in `intlLocales`, `src/i18n/formatters.ts`), and a glossary with the checked tables.
5. Add it to the languages the runtime audit checks for English and to the corpus, and do the same in the sister apps: the family shares its languages (principle 6).

## Review

The translations still need a review by a physics-literate speaker of each language. A reviewer can read a whole page in a language by choosing it in the menu, compare it with the English, and record any change of term in the glossary. The tests check consistency and completeness, not whether a translation is right.
