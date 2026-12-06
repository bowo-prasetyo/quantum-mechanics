import { describe, expect, it } from 'vitest'
import { INSTRUMENTS, glassQubitLessonUrl, sisterAppUrl } from './family'

describe('sister app links', () => {
  it('opens Glass Qubit in the learner’s language and Physica plainly, since Physica reads no language parameter', () => {
    expect(sisterAppUrl('glassQubit', 'ja')).toBe('https://bowo-prasetyo.github.io/quantum-lab/?lang=ja')
    expect(sisterAppUrl('physica', 'ja')).toBe('https://bowo-prasetyo.github.io/physics-lab/')
  })
})

describe('content bridges to Glass Qubit lessons', () => {
  it('opens the lesson in the learner’s language, with the language before the lesson’s hash address', () => {
    expect(glassQubitLessonUrl('bloch-sphere', 'id')).toBe('https://bowo-prasetyo.github.io/quantum-lab/?lang=id#/lessons/bloch-sphere')
    expect(glassQubitLessonUrl('correlation-vs-entanglement', 'en')).toBe('https://bowo-prasetyo.github.io/quantum-lab/?lang=en#/lessons/correlation-vs-entanglement')
  })
})

describe('the link to Instruments', () => {
  it('is a plain link to the page of all the apps, with no tracking or language parameters', () => {
    const url = new URL(INSTRUMENTS.url)
    expect(url.href).toBe('https://bowo-prasetyo.github.io/projects/')
    expect(url.search).toBe('')
    expect(url.hash).toBe('')
  })
})
