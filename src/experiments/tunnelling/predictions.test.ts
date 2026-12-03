import { describe, expect, it } from 'vitest'
import { BARRIER_WIDTH, ENERGY, HEIGHT, type BarrierRun } from './model'
import { PREDICTIONS, SETTINGS } from './predictions'

const prediction = (id: string) => PREDICTIONS.find((p) => p.id === id)!
const run = (energy: number, height: number, width: number, transmitted: number, complete = true): BarrierRun => ({
  energy, height, width, complete, transmitted, reflected: 1 - transmitted,
})
const onStep = (value: number, range: { min: number; step: number }) => Math.abs(Math.round((value - range.min) / range.step) * range.step + range.min - value) < 1e-9

describe('tunnelling predictions', () => {
  it('ask for settings on the sliders’ steps', () => {
    for (const s of [SETTINGS.below, SETTINGS.higher, SETTINGS.above]) {
      expect(onStep(s.energy, ENERGY)).toBe(true)
      expect(onStep(s.height, HEIGHT)).toBe(true)
    }
    for (const a of [SETTINGS.thin, SETTINGS.thick]) expect(onStep(a, BARRIER_WIDTH)).toBe(true)
  })

  it('decide only on complete runs at the setting they ask for', () => {
    const below = prediction('below')
    expect(below.evidence([])).toEqual({ kind: 'none' })
    expect(below.evidence([run(1, 2, 0.3, 0.17, false)])).toEqual({ kind: 'none' })
    expect(below.evidence([run(3, 2, 0.3, 0.75)])).toEqual({ kind: 'none' })
    expect(below.hint?.([run(3, 2, 0.3, 0.75)])).toMatch(/^Set the energy below/)
    expect(below.evidence([run(0.5, 4, 1, 9e-9)])).toEqual({ kind: 'none' })
    expect(below.hint?.([run(0.5, 4, 1, 9e-9)])).toMatch(/^Too little got through/)
    expect(below.evidence([run(1, 2, 0.3, 0.17)])).toEqual({ kind: 'decided' })

    const width = prediction('width')
    expect(width.evidence([run(1, 2, 0.3, 0.17)])).toEqual({ kind: 'none' })
    expect(width.hint?.([run(1, 2, 0.3, 0.17)])).toBe('Now run 1 eV against a 2 eV barrier 0.6 nm wide.')
    expect(width.evidence([run(1, 2, 0.3, 0.17), run(1, 2, 0.6, 0.009)])).toEqual({ kind: 'decided' })

    const height = prediction('height')
    expect(height.evidence([run(1, 4, 0.3, 0.015)])).toEqual({ kind: 'none' })
    expect(height.hint?.([run(1, 4, 0.3, 0.015)])).toBe('Now run 1 eV against a 2 eV barrier 0.3 nm wide.')
    expect(height.hint?.([run(1, 2, 0.3, 0.17)])).toBe('Now run 1 eV against a 4 eV barrier 0.3 nm wide.')
    expect(height.evidence([run(1, 2, 0.3, 0.17), run(1, 4, 0.6, 0.0002)])).toEqual({ kind: 'none' })
    expect(height.evidence([run(1, 2, 0.3, 0.17), run(1, 4, 0.3, 0.015)])).toEqual({ kind: 'decided' })

    expect(prediction('above').evidence([run(3, 2, 0.6, 0.97)])).toEqual({ kind: 'none' })
    expect(prediction('above').evidence([run(3, 2, 0.3, 0.75)])).toEqual({ kind: 'decided' })
    const resonance = prediction('resonance')
    expect(resonance.evidence([run(3, 2, 0.3, 0.75)])).toEqual({ kind: 'none' })
    expect(resonance.evidence([run(3, 2, 0.3, 0.75), run(3, 2, 0.6, 0.97)])).toEqual({ kind: 'decided' })
  })

  it('give no hint before any complete run', () => {
    for (const p of PREDICTIONS) expect(p.hint?.([]) ?? null, p.id).toBeNull()
  })

  it('name a correct option that exists, with credible wrong options', () => {
    for (const p of PREDICTIONS) {
      expect(p.options.map((o) => o.id), p.id).toContain(p.correct)
      expect(p.options.length, p.id).toBeGreaterThanOrEqual(3)
    }
  })
})
