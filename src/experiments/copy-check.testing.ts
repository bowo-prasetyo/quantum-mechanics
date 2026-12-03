import { readFileSync } from 'node:fs'
import { expect } from 'vitest'
import type { Locale } from '@/i18n/locales'
import type { MeaningStatement } from './meaning'

/**
 * Every string a page passes through tx() or txf(), every hint its predictions
 * can give (`? '…' : null` or `return '…'`), and every Meaning statement.
 * Used by each experiment's copy.test.ts.
 */
export function pageStrings(viewPath: string, predictionsPath: string, meaning: readonly MeaningStatement[]): string[] {
  const view = readFileSync(viewPath, 'utf8')
  const predictions = readFileSync(predictionsPath, 'utf8')
  return [
    ...[...view.matchAll(/\btxf?\('((?:[^'\\]|\\.)*)'/g)].map((m) => m[1]!),
    ...[...predictions.matchAll(/\? '([^']*)' : null/g)].map((m) => m[1]!),
    ...[...predictions.matchAll(/\breturn '([^']*)'/g)].map((m) => m[1]!),
    ...meaning.map((statement) => statement.text),
  ]
}

const placeholders = (text: string) => [...text.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort()

/** Checks a page's dictionary: complete, with no stale entries, translated, with the same placeholders. */
export function expectCompleteCopy(strings: readonly string[], dictionary: readonly string[], localize: (value: string, locale: Locale) => string): void {
  const used = new Set(strings)
  expect([...used].filter((s) => !dictionary.includes(s)), 'missing translations').toEqual([])
  expect(dictionary.filter((s) => !used.has(s)), 'stale translations').toEqual([])
  for (const s of used) {
    for (const locale of ['id', 'ja'] as const) {
      expect(localize(s, locale), `${locale}: ${s}`).not.toBe(s)
      expect(placeholders(localize(s, locale)), `${locale} placeholders: ${s}`).toEqual(placeholders(s))
    }
  }
  expect(localize(strings[0]!, 'en')).toBe(strings[0])
}
