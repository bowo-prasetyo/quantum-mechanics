import { describe, expect, it } from 'vitest'
import { ELEMENTARY_CHARGE, PLANCK } from './constants'
import {
  STOPPING_VOLTAGE_SLOPE, frequencyFromWavelength, maxKineticEnergyEv, photonEnergyEv, relativeEmissionRate, stoppingVoltage,
  thresholdFrequency, thresholdWavelengthNm,
} from './photoemission'

describe('photoelectric effect (benchmarks from the validation policy)', () => {
  it('gives photon energies hf: about 3.10 eV at 400 nm and 1.91 eV at 650 nm', () => {
    expect(photonEnergyEv(frequencyFromWavelength(400))).toBeCloseTo(3.0996, 3)
    expect(photonEnergyEv(frequencyFromWavelength(650))).toBeCloseTo(1.9074, 3)
  })

  it('gives K_max = hf − φ above threshold and no emission below it', () => {
    const f = frequencyFromWavelength(400)
    expect(maxKineticEnergyEv(f, 2.5)).toBeCloseTo(photonEnergyEv(f) - 2.5, 12)
    expect(maxKineticEnergyEv(frequencyFromWavelength(650), 2.5)).toBeNull()
  })

  it('puts the threshold at f₀ = φ/h, where K_max reaches zero', () => {
    const phi = 2.3
    const f0 = thresholdFrequency(phi)
    expect(maxKineticEnergyEv(f0 * 1.000001, phi)).toBeGreaterThan(0)
    expect(maxKineticEnergyEv(f0 * 0.999999, phi)).toBeNull()
    expect(thresholdWavelengthNm(phi)).toBeCloseTo(539.06, 1)
  })

  it('gives a stopping voltage whose slope against frequency is h/e, whatever the work function', () => {
    for (const phi of [2, 3.5, 4.5]) {
      const f1 = thresholdFrequency(phi) * 1.2
      const f2 = thresholdFrequency(phi) * 1.6
      expect((stoppingVoltage(f2, phi)! - stoppingVoltage(f1, phi)!) / (f2 - f1)).toBeCloseTo(PLANCK / ELEMENTARY_CHARGE, 25)
    }
    expect(STOPPING_VOLTAGE_SLOPE).toBeCloseTo(4.135667696e-15, 22)
  })

  it('makes K_max independent of intensity, and the emission rate proportional to it above threshold only', () => {
    const f = frequencyFromWavelength(420)
    expect(relativeEmissionRate(f, 2.5, 2) / relativeEmissionRate(f, 2.5, 1)).toBe(2)
    expect(relativeEmissionRate(frequencyFromWavelength(700), 2.5, 100)).toBe(0)
  })

  it('rejects inputs outside the model', () => {
    expect(() => frequencyFromWavelength(0)).toThrow(RangeError)
    expect(() => maxKineticEnergyEv(1e15, -1)).toThrow(RangeError)
    expect(() => relativeEmissionRate(1e15, 2, -1)).toThrow(RangeError)
  })
})
