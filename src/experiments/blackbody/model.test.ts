import { describe, expect, it } from 'vitest'
import { radiantExitance } from '@/physics'
import {
  DEFAULT_TEMPERATURE, TEMPERATURE, VISIBLE, WAVELENGTHS, classicalRadiance, modeEnergy, peakRadiance, peakWavelength, radiance, readScale, stepSize, totalPower,
  visibleFraction,
} from './model'

const temperatures = () => {
  const list: number[] = []
  for (let T = TEMPERATURE.min; T <= TEMPERATURE.max; T += TEMPERATURE.step) list.push(T)
  return list
}

describe('blackbody page model', () => {
  it('converts to nm, kW/m² and W m⁻² sr⁻¹ nm⁻¹', () => {
    expect(peakWavelength(3000)).toBeCloseTo(965.9, 1)
    expect(peakWavelength(6000)).toBeCloseTo(483.0, 1)
    expect(totalPower(1500)).toBeCloseTo(287.06, 2)
    expect(totalPower(3000)).toBeCloseTo(4593.0, 0)
    expect(totalPower(300)).toBeCloseTo(0.4593, 4)
    expect(totalPower(2000) * 1000).toBeCloseTo(radiantExitance(2000), 6)
    // B_λ at the peak is about 4.096 × 10⁻⁶ T⁵ W m⁻³ sr⁻¹, so 995 W m⁻² sr⁻¹ nm⁻¹ at 3000 K.
    expect(peakRadiance(3000) / 995.2).toBeCloseTo(1, 3)
  })

  it('keeps every peak on the plotted wavelengths, inside the slider’s range', () => {
    expect(DEFAULT_TEMPERATURE % TEMPERATURE.step).toBe(0)
    for (const T of temperatures()) {
      expect(peakWavelength(T)).toBeGreaterThan(WAVELENGTHS.from * 2)
      expect(peakWavelength(T)).toBeLessThan(WAVELENGTHS.to / 2)
    }
  })

  it('keeps the plotted radiance on the fixed logarithmic axis, 10⁻⁶ to 10⁶', () => {
    for (const T of temperatures()) {
      expect(Math.log10(peakRadiance(T))).toBeGreaterThan(-6)
      expect(Math.log10(peakRadiance(T))).toBeLessThan(6)
      // At the far-infrared edge the curve is still on the axis, so the long-wavelength agreement is visible.
      expect(Math.log10(radiance(WAVELENGTHS.to, T))).toBeGreaterThan(-6)
      expect(Math.log10(classicalRadiance(WAVELENGTHS.to, T))).toBeGreaterThan(-6)
    }
  })

  it('gives the classical curve leaving the top of the plot at short wavelengths, at every temperature', () => {
    for (const T of temperatures()) {
      expect(classicalRadiance(WAVELENGTHS.from, T) / peakRadiance(T)).toBeGreaterThan(1.15)
      expect(Math.log10(classicalRadiance(WAVELENGTHS.from, T))).toBeGreaterThan(6)
    }
  })

  it('gives the mode energy and step size the explanations quote', () => {
    expect(stepSize(500, 3000)).toBeCloseTo(9.59, 2)
    expect(modeEnergy(500, 3000)).toBeCloseTo(6.55e-4, 6)
    expect(modeEnergy(WAVELENGTHS.to, TEMPERATURE.max)).toBeGreaterThan(0.99)
    expect(stepSize(VISIBLE.to, 300)).toBeCloseTo(63.9, 1)
  })

  it('gives the visible fraction, tiny at room temperature and largest for hot bodies', () => {
    expect(visibleFraction(300)).toBeGreaterThan(5e-24)
    expect(visibleFraction(300)).toBeLessThan(1e-23)
    expect(visibleFraction(3000)).toBeCloseTo(0.109, 3)
    expect(visibleFraction(6000)).toBeGreaterThan(0.4)
    expect(visibleFraction(6000)).toBeLessThan(0.5)
  })

  it('reads the scale from a link', () => {
    expect(readScale('log')).toBe('log')
    expect(readScale('relative')).toBe('relative')
    expect(readScale('linear')).toBeNull()
    expect(readScale(undefined)).toBeNull()
  })
})
