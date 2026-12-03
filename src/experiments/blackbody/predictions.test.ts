import { describe, expect, it } from 'vitest'
import { fixed } from '@/i18n/formatters'
import { DEFAULT_TEMPERATURE, TEMPERATURE, classicalRadiance, modeEnergy, peakRadiance, peakWavelength, stepSize, totalPower, visibleFraction, type BlackbodyView } from './model'
import { PREDICTIONS, SETTINGS } from './predictions'

const prediction = (id: string) => PREDICTIONS.find((p) => p.id === id)!
const view = (temperature: number, classical = false, level: 'beginner' | 'intermediate' | 'advanced' = 'beginner'): BlackbodyView => ({
  temperature, classical, intermediate: level !== 'beginner', advanced: level === 'advanced',
})

describe('blackbody predictions', () => {
  it('ask for temperatures on the slider’s steps', () => {
    for (const T of Object.values(SETTINGS)) {
      expect((T - TEMPERATURE.min) % TEMPERATURE.step).toBe(0)
      expect(T).toBeLessThanOrEqual(TEMPERATURE.max)
    }
  })

  it('are not decided by the page as it opens', () => {
    for (const level of ['beginner', 'intermediate', 'advanced'] as const) {
      for (const p of PREDICTIONS) expect(p.evidence([view(DEFAULT_TEMPERATURE, false, level)]), p.id).toEqual({ kind: 'none' })
    }
  })

  it('decide the peak at 3000 and 6000 K, and the power at 1500 and 3000 K', () => {
    const peak = prediction('peak')
    expect(peak.evidence([view(3000), view(5900)])).toEqual({ kind: 'none' })
    expect(peak.hint?.([view(3000), view(5900)])).toBe('Now set the temperature to 6000 K and compare the peak.')
    expect(peak.evidence([view(6000), view(3000)])).toEqual({ kind: 'decided' })
    const power = prediction('power')
    expect(power.evidence([view(3000), view(1600)])).toEqual({ kind: 'none' })
    expect(power.hint?.([view(1500), view(1600)])).toBe('Now set the temperature to 3000 K and compare the total power.')
    expect(power.evidence([view(1500), view(3000)])).toEqual({ kind: 'decided' })
  })

  it('decide the classical prediction once it is shown, and the steps only with the energy graph showing', () => {
    expect(prediction('classical').evidence([view(3000), view(3000, true)])).toEqual({ kind: 'decided' })
    const steps = prediction('steps')
    expect(steps.evidence([view(3000, true)])).toEqual({ kind: 'none' })
    expect(steps.evidence([view(3000, false, 'intermediate'), view(3000, true, 'intermediate')])).toEqual({ kind: 'decided' })
  })

  it('decide the room-temperature fraction only with Advanced readouts at 300 K', () => {
    const room = prediction('room')
    expect(room.evidence([view(300, false, 'intermediate')])).toEqual({ kind: 'none' })
    expect(room.hint?.([view(3000, false, 'advanced'), view(400, false, 'advanced')])).toBe('Set the temperature to 300 K to test this prediction.')
    expect(room.evidence([view(300, false, 'advanced')])).toEqual({ kind: 'decided' })
  })

  it('give no hint before the learner has done anything', () => {
    for (const p of PREDICTIONS) expect(p.hint?.([view(DEFAULT_TEMPERATURE)]) ?? null, p.id).toBeNull()
  })

  it('quote numbers the model gives', () => {
    const text = (id: string) => prediction(id).explanation
    expect(text('peak')).toContain(`from ${peakWavelength(3000).toFixed(0)} nm`)
    expect(text('peak')).toContain(`to ${peakWavelength(6000).toFixed(0)} nm`)
    expect(text('peak')).toContain('2.898 mm K')
    expect(text('power')).toContain(`from ${totalPower(1500).toFixed(0)} kW/m² to ${Math.round(totalPower(3000) / 10) * 10} kW/m²`)
    expect(totalPower(3000) / totalPower(1500)).toBeCloseTo(16, 10)
    expect(peakRadiance(3000) / peakRadiance(1500)).toBeCloseTo(32, 10)
    expect(text('classical')).toContain('about 29 times')
    expect(classicalRadiance(peakWavelength(3000), 3000) / peakRadiance(3000)).toBeCloseTo(28.66, 2)
    expect(text('steps')).toContain(`${stepSize(500, 3000).toFixed(1)} times kT`)
    expect(text('steps')).toContain(`${modeEnergy(500, 3000).toPrecision(2)} kT`)
    expect(text('room')).toContain(`${fixed(totalPower(300), 2)} kW/m²`)
    expect(Math.round(Math.log10(visibleFraction(300)))).toBe(-23)
    expect(text('room')).toContain(`about ${Math.round(stepSize(750, 300))} times kT`)
    for (const p of PREDICTIONS) {
      expect(p.options.map((o) => o.id)).toContain(p.correct)
      expect(p.options.length, p.id).toBeGreaterThanOrEqual(3)
    }
  })
})
