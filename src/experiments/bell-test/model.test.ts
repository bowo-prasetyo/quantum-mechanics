import { describe, expect, it } from 'vitest'
import { createRandom } from '@/physics'
import {
  BEST_ANGLES, DEFAULT_CARD, cardFromText, cardToText, measuredCorrelation, measuredS, modelCorrelations, modelS, sameSetup, sendPairs, spreadOfS, tally,
} from './model'

describe('the Bell test page’s model', () => {
  it('replays the same pairs from the same seed', () => {
    const one = sendPairs('entangled', BEST_ANGLES, DEFAULT_CARD, 200, createRandom(21))
    const two = sendPairs('entangled', BEST_ANGLES, DEFAULT_CARD, 200, createRandom(21))
    expect(two).toEqual(one)
    expect(() => sendPairs('entangled', BEST_ANGLES, DEFAULT_CARD, 0, createRandom(1))).toThrow(RangeError)
  })

  it('picks each side’s setting at random, about half the time each', () => {
    const run = sendPairs('direction', BEST_ANGLES, DEFAULT_CARD, 4000, createRandom(2))
    for (const t of tally(run.pairs)) expect(Math.abs(t.pairs / 4000 - 0.25)).toBeLessThan(0.03)
  })

  it('gives the model’s S: −2√2 for the singlet at its best angles, −2 for the hidden direction, ±2 for every card', () => {
    expect(modelS('entangled', BEST_ANGLES, DEFAULT_CARD)).toBeCloseTo(-2 * Math.SQRT2, 12)
    expect(modelS('direction', BEST_ANGLES, DEFAULT_CARD)).toBeCloseTo(-2, 12)
    expect(Math.abs(modelS('cards', BEST_ANGLES, DEFAULT_CARD))).toBe(2)
    expect(modelCorrelations('entangled', { alice: [0, 0], bob: [0, 0] }, DEFAULT_CARD)).toEqual([-1, -1, -1, -1])
  })

  it('measures correlations and S from tallies, and S approaches the model as pairs accumulate', () => {
    expect(measuredCorrelation({ pairs: 0, same: 0 })).toBeNull()
    expect(measuredCorrelation({ pairs: 10, same: 3 })).toBeCloseTo(-0.4, 12)
    const run = sendPairs('entangled', BEST_ANGLES, DEFAULT_CARD, 40000, createRandom(8))
    const tallies = tally(run.pairs)
    const s = measuredS(tallies)!
    const spread = spreadOfS(modelCorrelations('entangled', BEST_ANGLES, DEFAULT_CARD), tallies)!
    // σ_S = √(Σ(1 − E²)/n) ≈ √(2/10000) = 0.014; allow four.
    expect(spread).toBeCloseTo(Math.sqrt(2 / 10000), 3)
    expect(Math.abs(s - -2 * Math.SQRT2)).toBeLessThan(4 * spread)
    expect(measuredS([{ pairs: 1, same: 0 }, { pairs: 0, same: 0 }, { pairs: 1, same: 0 }, { pairs: 1, same: 0 }])).toBeNull()
  })

  it('writes a card into a link and reads it back, and rejects anything else', () => {
    expect(cardToText(DEFAULT_CARD)).toBe('uudd')
    expect(cardFromText('udud')).toEqual({ alice: [1, -1], bob: [1, -1] })
    for (const bad of ['', 'uuuuu', 'abcd', 4]) expect(cardFromText(bad)).toBeNull()
  })

  it('treats runs as the same setup only with the same source and angles, and the same card for cards', () => {
    const base = { source: 'entangled' as const, angles: BEST_ANGLES, card: DEFAULT_CARD }
    expect(sameSetup(base, { ...base, card: { alice: [-1, -1], bob: [1, 1] } })).toBe(true)
    expect(sameSetup({ ...base, source: 'cards' }, { ...base, source: 'cards', card: { alice: [-1, -1], bob: [1, 1] } })).toBe(false)
    expect(sameSetup(base, { ...base, angles: { alice: [0, 90], bob: [45, 120] } })).toBe(false)
    expect(sameSetup(base, { ...base, source: 'direction' })).toBe(false)
  })
})
