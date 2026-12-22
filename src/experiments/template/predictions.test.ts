import { describe, expect, it } from 'vitest'
import { createRandom, sampleSequence } from '@/physics'
import { PREDICTIONS, REQUIRED, SETTINGS, eventsAt, type MeasurementRun, type Outcome } from './predictions'

const batch = (p: number, n: number, seed = 1): MeasurementRun => ({ p, outcomes: sampleSequence([p, 1 - p], n, createRandom(seed)) as Outcome[] })
const prediction = (id: string) => PREDICTIONS.find((p) => p.id === id)!

describe('template predictions', () => {
  it('ask for settings on the slider’s steps', () => {
    for (const p of Object.values(SETTINGS)) expect(Math.round(p / 0.05) * 0.05).toBeCloseTo(p, 12)
  })

  it('need enough events to tell the options apart', () => {
    // A strictly alternating or sorted order of 20 fair events has probability 2 × 0.5²⁰.
    expect(2 * 0.5 ** REQUIRED.pattern).toBeLessThan(1e-5)
    expect(REQUIRED.frequency).toBe(76)
    expect(REQUIRED.amplitude).toBe(48)
  })

  it('count only the events at the setting each prediction tests', () => {
    const runs = [batch(0.5, 10), batch(0.7, 30), batch(0.5, 5)]
    expect(eventsAt(runs, 0.5)).toBe(15)
    expect(eventsAt(runs, 0.7)).toBe(30)
  })

  it('collect, then decide, as the events reach the required number', () => {
    const frequency = prediction('frequency')
    expect(frequency.evidence([])).toEqual({ kind: 'none' })
    expect(frequency.evidence([batch(0.7, 50)])).toEqual({ kind: 'collecting', events: 50, required: 76 })
    expect(frequency.evidence([batch(0.7, 50), batch(0.7, 50, 2)])).toEqual({ kind: 'decided', random: true })
    expect(frequency.evidence([batch(0.5, 500)])).toEqual({ kind: 'none' })
  })

  it('nudge the learner to the right setting only when they are running events elsewhere', () => {
    for (const p of PREDICTIONS) {
      const setting = SETTINGS[p.id as keyof typeof SETTINGS]
      expect(p.hint?.([]), p.id).toBeNull()
      expect(p.hint?.([batch(setting === 0.5 ? 0.6 : 0.5, 10)]), p.id).toMatch(/^Set P\(up\)/)
      expect(p.hint?.([batch(setting, 10)]), p.id).toBeNull()
    }
  })

  it('name a correct option that exists, with credible wrong options', () => {
    for (const p of PREDICTIONS) {
      expect(p.options.map((o) => o.id), p.id).toContain(p.correct)
      expect(p.options.length, p.id).toBeGreaterThanOrEqual(3)
    }
  })

  it('agree with a long seeded run: the frequency lands near P, not near the wrong options', () => {
    const run = batch(SETTINGS.frequency, REQUIRED.frequency * 50, 4)
    const fraction = run.outcomes.filter((o) => o === 0).length / run.outcomes.length
    expect(Math.abs(fraction - 0.7)).toBeLessThan(Math.abs(fraction - 0.5))
    const amplitudeRun = batch(SETTINGS.amplitude, REQUIRED.amplitude * 50, 5)
    const amplitudeFraction = amplitudeRun.outcomes.filter((o) => o === 0).length / amplitudeRun.outcomes.length
    expect(Math.abs(amplitudeFraction - 0.2)).toBeLessThan(Math.abs(amplitudeFraction - Math.sqrt(0.2)))
  })
})
