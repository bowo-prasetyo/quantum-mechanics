import { describe, expect, it } from 'vitest'
import { INSTRUMENTS, glassQubitLessonUrl, instrumentsUrl, sisterAppUrl } from './family'
import { SUPPORTED_LOCALES } from '@/i18n/locales'

describe('sister app links', () => {
  it('opens each sister app in the learner’s language', () => {
    expect(sisterAppUrl('glassQubit', 'ja')).toBe('https://bowo-prasetyo.github.io/quantum-lab/?lang=ja')
    expect(sisterAppUrl('physica', 'ja')).toBe('https://bowo-prasetyo.github.io/physics-lab/?lang=ja')
  })
})

describe('content bridges to Glass Qubit lessons', () => {
  it('opens the lesson in the learner’s language, with the language before the lesson’s hash address', () => {
    expect(glassQubitLessonUrl('bloch-sphere', 'id')).toBe('https://bowo-prasetyo.github.io/quantum-lab/?lang=id#/lessons/bloch-sphere')
    expect(glassQubitLessonUrl('correlation-vs-entanglement', 'en')).toBe('https://bowo-prasetyo.github.io/quantum-lab/?lang=en#/lessons/correlation-vs-entanglement')
  })
})

describe('the link to Instruments', () => {
  it('opens the page of all the apps in the learner’s language', () => {
    expect(instrumentsUrl('en')).toBe('https://bowo-prasetyo.github.io/projects/')
    expect(instrumentsUrl('id')).toBe('https://bowo-prasetyo.github.io/projects/id/')
    expect(instrumentsUrl('ja')).toBe('https://bowo-prasetyo.github.io/projects/ja/')
  })

  it('is a plain link, with no tracking or query parameters, in every language', () => {
    for (const locale of SUPPORTED_LOCALES) {
      const url = new URL(instrumentsUrl(locale))
      expect(url.origin + url.pathname).toBe(url.href)
      expect(url.href.startsWith(INSTRUMENTS.url)).toBe(true)
    }
  })
})
