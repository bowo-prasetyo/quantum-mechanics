import { describe, expect, it } from 'vitest'
import { sisterAppUrl } from './family'

describe('sister app links', () => {
  it('opens Glass Qubit in the learner’s language and Physica plainly, since Physica reads no language parameter', () => {
    expect(sisterAppUrl('glassQubit', 'ja')).toBe('https://bowo-prasetyo.github.io/quantum-lab/?lang=ja')
    expect(sisterAppUrl('physica', 'ja')).toBe('https://bowo-prasetyo.github.io/physics-lab/')
  })
})
