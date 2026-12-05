import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { experimentPages } from '@/modules'
import { CORPUS_EXPERIMENTS, translationCorpus, type Translation } from './translation-corpus.testing'

/**
 * The glossaries (docs/engineering/glossary-id.md and glossary-ja.md) are the
 * single source for Quantica's terms. This test reads their checked tables
 * and fails when a translation renders a term differently: whenever an
 * English text holds a term, or its plural, the translation must hold one of
 * the term's renderings. The guide is docs/engineering/INTERNATIONALIZATION.md.
 */
const DOCS = resolve(__dirname, '../../docs/engineering')
const CHECKED_SECTIONS = ['Physics', 'Experiments and the interface']

interface Term {
  readonly english: readonly string[]
  readonly renderings: readonly string[]
}

/** The rows of the glossary's tables, by section heading. */
function glossary(language: 'id' | 'ja'): Map<string, Term[]> {
  const sections = new Map<string, Term[]>()
  let rows: Term[] = []
  for (const line of readFileSync(resolve(DOCS, `glossary-${language}.md`), 'utf8').split('\n')) {
    const heading = /^## (.+)$/.exec(line)
    if (heading) sections.set(heading[1]!, (rows = []))
    const cells = /^\|(.+)\|$/.exec(line)?.[1]!.split('|').map((cell) => cell.trim())
    if (!cells || cells[0] === 'English' || /^-+$/.test(cells[0]!)) continue
    const split = (cell: string) => cell.split('/').map((part) => part.trim()).filter(Boolean)
    rows.push({ english: split(cells[0]!), renderings: split(cells[1]!) })
  }
  return sections
}

const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
const pattern = (words: readonly string[]) => new RegExp(`\\b(?:${words.map(escape).join('|')})(?:s|es)?\\b`, 'gi')

/** English as the test reads it: no {placeholders}, no “cited titles”. */
const readable = (text: string) => text.replace(/\{\w+\}/g, ' ').replace(/“[^”]*”/g, ' ')

/** Texts whose English holds the term outside any longer checked term that contains it. */
function textsWith(term: Term, terms: readonly Term[], corpus: readonly Translation[]): Translation[] {
  const longer = terms
    .filter((other) => other !== term && other.english.some((long) => term.english.some((short) => long !== short && pattern([short]).test(long))))
    .flatMap((other) => other.english)
  return corpus.filter((text) => {
    const english = longer.length ? readable(text.en).replace(pattern(longer), ' ') : readable(text.en)
    return pattern(term.english).test(english)
  })
}

const corpus = translationCorpus()

describe('translation corpus', () => {
  it('holds every experiment in the catalogue', () => {
    expect([...CORPUS_EXPERIMENTS].sort()).toEqual(experimentPages(false).map((page) => page.id).sort())
  })

  it('holds the interface, the catalogue and every page', () => {
    // About 1,200 texts today; far fewer would mean a source went missing.
    expect(corpus.length).toBeGreaterThan(1000)
  })
})

for (const language of ['id', 'ja'] as const) {
  describe(`glossary-${language}.md`, () => {
    const sections = glossary(language)
    const checked = CHECKED_SECTIONS.flatMap((name) => sections.get(name) ?? [])
    const all = [...sections.values()].flat()

    it('has the checked tables', () => {
      for (const name of CHECKED_SECTIONS) expect(sections.get(name)?.length, name).toBeGreaterThan(10)
    })

    it('lists each term once', () => {
      const english = all.flatMap((term) => term.english.map((word) => word.toLowerCase()))
      expect(english.filter((word, i) => english.indexOf(word) !== i)).toEqual([])
    })

    it('checks only terms the app uses', () => {
      expect(checked.filter((term) => textsWith(term, all, corpus).length === 0).map((term) => term.english.join(' / '))).toEqual([])
    })

    it('is followed by every translation', () => {
      const differ = checked.flatMap((term) =>
        textsWith(term, all, corpus)
          .filter((text) => !term.renderings.some((rendering) => text[language].toLowerCase().includes(rendering.toLowerCase())))
          .map((text) => `${term.english.join(' / ')} → ${term.renderings.join(' / ')} (${text.source}): ${text[language]}`),
      )
      expect(differ).toEqual([])
    })
  })
}

describe('Japanese style', () => {
  const JAPANESE = '[\\p{Script=Han}\\p{Script=Hiragana}\\p{Script=Katakana}]'

  it('separates a numeral from Japanese text with a space', () => {
    const touching = new RegExp(`${JAPANESE}\\d|\\d${JAPANESE}`, 'u')
    expect(corpus.filter((text) => touching.test(text.ja)).map((text) => `${text.source}: ${text.ja}`)).toEqual([])
  })

  it('calls the learner’s prediction 予想', () => {
    expect(corpus.filter((text) => text.source.startsWith('messages app.prediction.') && text.ja.includes('予測')).map((text) => text.source)).toEqual([])
  })
})
