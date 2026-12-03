import { describe, expect, it } from 'vitest'
import { WIDTH, cycleTime, type BoxStateChoice, type BoxView } from './model'
import { PREDICTIONS, SETTINGS } from './predictions'

const prediction = (id: string) => PREDICTIONS.find((p) => p.id === id)!
const view = (width: number, state: BoxStateChoice, played = 0): BoxView => ({ width, state, played })

describe('particle-in-a-box predictions', () => {
  it('ask for widths on the slider’s steps', () => {
    for (const w of [SETTINGS.wide, SETTINGS.narrow]) expect(Math.abs(Math.round((w - WIDTH.min) / WIDTH.step) * WIDTH.step + WIDTH.min - w)).toBeLessThan(1e-9)
  })

  it('decide the width prediction only after the ground state is seen at both widths', () => {
    const width = prediction('width')
    expect(width.evidence([view(1, 1)])).toEqual({ kind: 'none' })
    expect(width.evidence([view(1, 2), view(0.5, 2)])).toEqual({ kind: 'none' })
    expect(width.evidence([view(1, 1), view(0.7, 1), view(0.5, 1)])).toEqual({ kind: 'decided' })
    expect(width.hint?.([view(1, 2)])).toMatch(/^Choose n = 1/)
    expect(width.hint?.([view(0.7, 1)])).toMatch(/^Set the width to 1.0 nm/)
    expect(width.hint?.([view(1, 1)])).toMatch(/^Now set the width to 0.5 nm/)
  })

  it('decide the time predictions only after one full cycle of the setup they ask for', () => {
    const stationary = prediction('stationary')
    const T1 = cycleTime(1, 1)
    expect(stationary.evidence([view(1, 1, 0.9 * T1)])).toEqual({ kind: 'none' })
    expect(stationary.evidence([view(1, 2, 10 * T1)])).toEqual({ kind: 'none' })
    expect(stationary.evidence([view(1, 1, T1)])).toEqual({ kind: 'decided' })
    const swing = prediction('swing')
    const T = cycleTime('mix', 0.8)
    expect(swing.evidence([view(0.8, 'mix', 0.5 * T)])).toEqual({ kind: 'none' })
    expect(swing.evidence([view(0.8, 'mix', T)])).toEqual({ kind: 'decided' })
    expect(swing.hint?.([view(1, 1, 3)])).toMatch(/^Choose the superposition/)
  })

  it('decide the nodes prediction when n = 4 is shown', () => {
    expect(prediction('nodes').evidence([view(1, 3)])).toEqual({ kind: 'none' })
    expect(prediction('nodes').evidence([view(1, 4)])).toEqual({ kind: 'decided' })
  })

  it('show the intermediate and advanced predictions only from their level', () => {
    expect(PREDICTIONS.filter((p) => p.minLevel === 'beginner')).toHaveLength(2)
    expect(prediction('swing').minLevel).toBe('intermediate')
    expect(prediction('nodes').minLevel).toBe('advanced')
  })

  it('name a correct option that exists, with credible wrong options', () => {
    for (const p of PREDICTIONS) {
      expect(p.options.map((o) => o.id), p.id).toContain(p.correct)
      expect(p.options.length, p.id).toBeGreaterThanOrEqual(3)
    }
  })
})
