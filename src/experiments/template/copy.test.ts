import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { TEMPLATE_STRINGS, localizeTemplateText } from './copy'
import { MEANING } from './meaning'
import { PREDICTIONS } from './predictions'

/** Every string the page passes through tx() or txf(), every hint the predictions can give, and every Meaning statement. */
function pageStrings(): string[] {
  const view = readFileSync(join(__dirname, 'TemplateView.vue'), 'utf8')
  const predictions = readFileSync(join(__dirname, 'predictions.ts'), 'utf8')
  return [
    ...[...view.matchAll(/\btxf?\('((?:[^'\\]|\\.)*)'/g)].map((m) => m[1]!),
    ...[...predictions.matchAll(/\? '([^']*)' : null/g)].map((m) => m[1]!),
    ...MEANING.map((statement) => statement.text),
  ]
}

const placeholders = (text: string) => [...text.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort()

describe('template experiment translations', () => {
  it('translates every string on the page into Indonesian and Japanese, with no stale entries', () => {
    const strings = new Set(pageStrings())
    expect(strings.size).toBeGreaterThan(40)
    expect([...strings].filter((s) => !TEMPLATE_STRINGS.includes(s))).toEqual([])
    expect(TEMPLATE_STRINGS.filter((s) => !strings.has(s))).toEqual([])
    for (const s of strings) {
      expect(localizeTemplateText(s, 'id'), s).not.toBe(s)
      expect(localizeTemplateText(s, 'ja'), s).not.toBe(s)
    }
  })

  it('keeps the same placeholders in every language', () => {
    for (const s of TEMPLATE_STRINGS) {
      expect(placeholders(localizeTemplateText(s, 'id')), s).toEqual(placeholders(s))
      expect(placeholders(localizeTemplateText(s, 'ja')), s).toEqual(placeholders(s))
    }
  })

  it('gives a hint for every near miss the predictions recognise', () => {
    for (const p of PREDICTIONS) expect(p.hint, p.id).toBeTypeOf('function')
  })

  it('leaves English unchanged', () => {
    expect(localizeTemplateText('Ups', 'en')).toBe('Ups')
  })
})
