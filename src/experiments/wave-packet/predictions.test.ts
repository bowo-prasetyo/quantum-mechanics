import { describe, expect, it } from 'vitest'
import { DURATION, ENERGY, WIDTH, exactWidth, runOf, startEvolution, type PacketRun } from './model'
import { CLEAR_GROWTH, PREDICTIONS, SETTINGS } from './predictions'

const prediction = (id: string) => PREDICTIONS.find((p) => p.id === id)!
const run = (energy: number, width: number, duration = DURATION, growth = exactWidth(width, DURATION) / width): PacketRun => ({
  energy, width, duration, startMean: 0, endMean: 0, endSpread: width * growth,
})
const onStep = (value: number, range: { min: number; step: number }) => Math.abs(Math.round((value - range.min) / range.step) * range.step + range.min - value) < 1e-9

describe('wave-packet predictions', () => {
  it('ask for settings on the sliders’ steps', () => {
    for (const w of [SETTINGS.clearGrowth, SETTINGS.narrow, SETTINGS.wide]) expect(onStep(w, WIDTH)).toBe(true)
    expect(onStep(SETTINGS.speedEnergy, ENERGY)).toBe(true)
  })

  it('call growth clear from 1.0 nm down, and not above, at the full duration', () => {
    expect(exactWidth(SETTINGS.clearGrowth, DURATION) / SETTINGS.clearGrowth).toBeGreaterThanOrEqual(CLEAR_GROWTH)
    expect(exactWidth(SETTINGS.clearGrowth + WIDTH.step, DURATION) / (SETTINGS.clearGrowth + WIDTH.step)).toBeLessThan(CLEAR_GROWTH)
  })

  it('decide only on complete runs at the setting they ask for', () => {
    const width = prediction('width')
    expect(width.evidence([run(1, 0.5, DURATION / 2)])).toEqual({ kind: 'none' })
    expect(width.evidence([run(1, 1.5)])).toEqual({ kind: 'none' })
    expect(width.hint?.([run(1, 1.5)])).toMatch(/^Start with a narrower packet/)
    expect(width.evidence([run(1, 0.8)])).toEqual({ kind: 'decided' })
    const narrow = prediction('narrow')
    expect(narrow.evidence([run(1, 0.5)])).toEqual({ kind: 'none' })
    expect(narrow.hint?.([run(1, 0.5)])).toBe('Now release a packet 1.5 nm wide.')
    expect(narrow.evidence([run(1, 0.5), run(3, 1.5)])).toEqual({ kind: 'decided' })
    expect(prediction('speed').evidence([run(1, 0.5)])).toEqual({ kind: 'none' })
    expect(prediction('speed').evidence([run(2, 0.9)])).toEqual({ kind: 'decided' })
  })

  it('agree with real runs of the solver: the narrow packet grows several times more than the wide one', () => {
    const finish = (energy: number, width: number) => {
      const evolution = startEvolution(energy, width)
      while (evolution.advance(1000));
      return runOf(evolution)
    }
    const narrow = finish(1, SETTINGS.narrow)
    const wide = finish(1, SETTINGS.wide)
    expect(narrow.endSpread / narrow.width).toBeGreaterThan(3)
    expect(wide.endSpread / wide.width).toBeLessThan(1.1)
    expect(prediction('narrow').evidence([narrow, wide])).toEqual({ kind: 'decided' })
  })

  it('name a correct option that exists, with credible wrong options', () => {
    for (const p of PREDICTIONS) {
      expect(p.options.map((o) => o.id), p.id).toContain(p.correct)
      expect(p.options.length, p.id).toBeGreaterThanOrEqual(3)
    }
  })
})
