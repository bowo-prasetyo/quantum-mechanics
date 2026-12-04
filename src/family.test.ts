import { describe, expect, it } from 'vitest'
import { glassQubitLessonUrl, sisterAppUrl } from './family'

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
