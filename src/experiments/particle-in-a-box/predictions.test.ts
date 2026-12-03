import { describe, expect, it } from 'vitest'
import { DEFAULT_HEIGHT, DEFAULT_WIDTH, WIDTH, cycleTime, type BoxStateChoice, type BoxView } from './model'
import { PREDICTIONS, SETTINGS } from './predictions'

const prediction = (id: string) => PREDICTIONS.find((p) => p.id === id)!
const view = (width: number, state: BoxStateChoice, played = 0): BoxView => ({ width, state, played, walls: 'infinite', height: DEFAULT_HEIGHT, intermediate: false })
const finite = (width: number, height: number, state: BoxStateChoice = 1, intermediate = false): BoxView => ({ width, state, played: 0, walls: 'finite', height, intermediate })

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
    expect(PREDICTIONS.filter((p) => p.minLevel === 'beginner')).toHaveLength(3)
    expect(prediction('swing').minLevel).toBe('intermediate')
    expect(prediction('nodes').minLevel).toBe('advanced')
    expect(prediction('lower').minLevel).toBe('beginner')
    expect(prediction('outside').minLevel).toBe('intermediate')
    expect(prediction('count').minLevel).toBe('intermediate')
    expect(prediction('shallow').minLevel).toBe('advanced')
  })

  it('name a correct option that exists, with credible wrong options', () => {
    for (const p of PREDICTIONS) {
      expect(p.options.map((o) => o.id), p.id).toContain(p.correct)
      expect(p.options.length, p.id).toBeGreaterThanOrEqual(3)
    }
  })

  it('count only looks with infinitely high walls for the predictions about them', () => {
    expect(prediction('width').evidence([finite(1, 2), finite(0.5, 2)])).toEqual({ kind: 'none' })
    expect(prediction('nodes').evidence([finite(1, 10, 4)])).toEqual({ kind: 'none' })
    expect(prediction('stationary').evidence([{ ...finite(1, 2), played: 100 }])).toEqual({ kind: 'none' })
    expect(prediction('width').hint?.([view(1, 1), finite(1, 2)])).toBe('Set the walls to infinitely high to test this prediction.')
    expect(prediction('width').hint?.([finite(1, 2), view(1, 1)])).toMatch(/^Now set the width to 0.5 nm/)
  })

  it('decide the lower-walls prediction after the ground state is seen with both kinds of wall', () => {
    const lower = prediction('lower')
    expect(lower.evidence([finite(1, 2)])).toEqual({ kind: 'none' })
    expect(lower.evidence([view(1, 1), finite(1, 2.5)])).toEqual({ kind: 'none' })
    expect(lower.evidence([view(1, 1), finite(1, 2)])).toEqual({ kind: 'decided' })
    expect(lower.hint?.([view(1, 1), view(1, 2)])).toBe('Choose finite walls to test this prediction.')
    expect(lower.hint?.([view(1, 1), finite(1, 3)])).toMatch(/^With finite walls, set the width to 1.0 nm/)
    expect(lower.hint?.([finite(1, 2), finite(1, 2, 2)])).toBe('Now compare with infinitely high walls at the same width.')
  })

  it('decide the intermediate and advanced finite-wall predictions at the setups they ask for', () => {
    expect(prediction('outside').evidence([finite(1, 2)])).toEqual({ kind: 'none' })
    expect(prediction('outside').evidence([finite(1, 2, 2, true)])).toEqual({ kind: 'none' })
    expect(prediction('outside').evidence([finite(1, 2, 1, true)])).toEqual({ kind: 'decided' })
    expect(prediction('count').evidence([finite(1, 2.5)])).toEqual({ kind: 'none' })
    expect(prediction('count').evidence([finite(1, 2, 2)])).toEqual({ kind: 'decided' })
    expect(prediction('count').hint?.([view(1, 1), finite(1, 5)])).toBe('With finite walls, set the width to 1.0 nm and the wall height to 2 eV.')
    expect(prediction('shallow').evidence([finite(0.2, 2)])).toEqual({ kind: 'none' })
    expect(prediction('shallow').evidence([finite(0.2, 0.5)])).toEqual({ kind: 'decided' })
    expect(prediction('shallow').hint?.([view(1, 1), view(0.2, 1)])).toBe('Choose finite walls to test this prediction.')
  })

  it('decide nothing as the page opens, at any level', () => {
    for (const intermediate of [false, true]) {
      const opening: BoxView = { ...view(DEFAULT_WIDTH, 1), intermediate }
      for (const p of PREDICTIONS) expect(p.evidence([opening]), p.id).toEqual({ kind: 'none' })
    }
  })
})
