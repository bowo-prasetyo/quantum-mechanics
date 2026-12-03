import { describe, expect, it } from 'vitest'
import { format, messages, translate } from './messages'
import { SUPPORTED_LOCALES } from './locales'

const placeholders = (text: string) => [...text.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort()

describe('interface messages', () => {
  const english = messages.en
  const keys = Object.keys(english).sort()

  it('has the same keys in every language', () => {
    for (const locale of SUPPORTED_LOCALES) expect(Object.keys(messages[locale]).sort(), locale).toEqual(keys)
  })

  it('translates every message, with the same placeholders', () => {
    for (const locale of ['id', 'ja'] as const) {
      for (const key of keys) {
        const text = messages[locale][key as keyof typeof english]
        expect(text.trim(), `${locale} ${key}`).not.toBe('')
        expect(text, `${locale} ${key}`).not.toBe(english[key as keyof typeof english])
        expect(placeholders(text), `${locale} ${key}`).toEqual(placeholders(english[key as keyof typeof english]))
      }
    }
  })

  it('fills placeholders', () => {
    expect(format('en', 'home.experimentsCount', { count: 3 })).toBe('3 experiments available')
    expect(translate('id', 'app.level.beginner')).toBe('Pemula')
  })
})
