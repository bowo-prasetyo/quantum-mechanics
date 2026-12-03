import { describe, expect, it } from 'vitest'
import {
  SECOND_RADIATION_CONSTANT, STEFAN_BOLTZMANN, WIEN_DISPLACEMENT, WIEN_PEAK_X, fractionBelowWavelength, fractionInBand, planckSpectralRadiance, quantisedModeEnergy,
  radiantExitance, rayleighJeansSpectralRadiance, stepOverKT, wienPeakWavelength,
} from './blackbody'
import { BOLTZMANN, SPEED_OF_LIGHT } from './constants'

/**
 * CODATA 2018 values of the radiation constants. Since the 2019 SI they follow
 * exactly from h, c and k; CODATA lists them truncated to ten digits.
 */
const CODATA = { c2: 1.438776877e-2, b: 2.897771955e-3, sigma: 5.670374419e-8 }
const TEMPERATURES = [300, 1500, 3000, 5800, 10000]
const relative = (a: number, b: number) => Math.abs(a - b) / Math.abs(b)

/** Simpson's rule on a logarithmic grid: ∫ f(λ) dλ = ∫ f(λ) λ d(ln λ). */
function integrateLog(f: (lambda: number) => number, from: number, to: number, intervals = 4000): number {
  const a = Math.log(from)
  const h = (Math.log(to) - a) / intervals
  const g = (u: number) => f(Math.exp(u)) * Math.exp(u)
  let sum = g(a) + g(a + intervals * h)
  for (let i = 1; i < intervals; i++) sum += (i % 2 === 1 ? 4 : 2) * g(a + i * h)
  return (sum * h) / 3
}

describe('blackbody radiation', () => {
  it('reproduces the CODATA radiation constants from the exact SI constants', () => {
    expect(relative(SECOND_RADIATION_CONSTANT, CODATA.c2)).toBeLessThan(1e-9)
    expect(relative(WIEN_DISPLACEMENT, CODATA.b)).toBeLessThan(1e-9)
    expect(relative(STEFAN_BOLTZMANN, CODATA.sigma)).toBeLessThan(1e-9)
    expect(WIEN_PEAK_X).toBeCloseTo(5 * -Math.expm1(-WIEN_PEAK_X), 14)
    expect(WIEN_PEAK_X).toBeCloseTo(4.965114231744276, 12)
  })

  it('peaks at Wien’s wavelength b/T at every temperature', () => {
    for (const T of TEMPERATURES) {
      const peak = wienPeakWavelength(T)
      const at = planckSpectralRadiance(peak, T)
      for (const factor of [0.98, 0.995, 1.005, 1.02]) expect(planckSpectralRadiance(peak * factor, T), `${T} K`).toBeLessThan(at)
      // dB/dλ = 0 at the peak, by central differences.
      const h = peak * 1e-5
      const slope = (planckSpectralRadiance(peak + h, T) - planckSpectralRadiance(peak - h, T)) / (2 * h)
      expect(Math.abs(slope * peak / at), `${T} K`).toBeLessThan(1e-8)
    }
    expect(wienPeakWavelength(3000) / wienPeakWavelength(6000)).toBeCloseTo(2, 12)
  })

  it('integrates to the Stefan–Boltzmann law: π ∫ B_λ dλ = σT⁴', () => {
    for (const T of TEMPERATURES) {
      const peak = wienPeakWavelength(T)
      const total = Math.PI * integrateLog((l) => planckSpectralRadiance(l, T), peak / 50, peak * 2e4)
      expect(relative(total, radiantExitance(T)), `${T} K`).toBeLessThan(1e-6)
    }
    expect(radiantExitance(3000) / radiantExitance(1500)).toBeCloseTo(16, 12)
  })

  it('is modes times average energy: B_λ = (2c/λ⁴) kT × x/(e^x − 1), and the classical law has kT in its place', () => {
    for (const T of TEMPERATURES) {
      for (const lambda of [2e-7, 5e-7, 1e-6, 1e-5, 1e-4]) {
        const x = stepOverKT(lambda, T)
        const modes = (2 * SPEED_OF_LIGHT) / lambda ** 4
        expect(relative(planckSpectralRadiance(lambda, T), modes * BOLTZMANN * T * quantisedModeEnergy(x))).toBeLessThan(1e-12)
        expect(relative(rayleighJeansSpectralRadiance(lambda, T), modes * BOLTZMANN * T)).toBeLessThan(1e-12)
      }
    }
  })

  it('agrees with the classical law at long wavelengths and falls far below it at short ones', () => {
    const T = 3000
    const long = SECOND_RADIATION_CONSTANT / (1e-4 * T)
    expect(relative(planckSpectralRadiance(long, T), rayleighJeansSpectralRadiance(long, T))).toBeLessThan(1e-4)
    // At the peak the classical law is (e^x − 1)/x ≈ 28.7 times too large; at a fifth of it, far more.
    const peak = wienPeakWavelength(T)
    expect(rayleighJeansSpectralRadiance(peak, T) / planckSpectralRadiance(peak, T)).toBeCloseTo(Math.expm1(WIEN_PEAK_X) / WIEN_PEAK_X, 10)
    expect(rayleighJeansSpectralRadiance(peak / 5, T) / planckSpectralRadiance(peak / 5, T)).toBeGreaterThan(1e9)
    // The classical radiance grows without limit as λ → 0, as 1/λ⁴.
    expect(rayleighJeansSpectralRadiance(1e-8, T) / rayleighJeansSpectralRadiance(2e-8, T)).toBeCloseTo(16, 10)
  })

  it('gives a mode the average energy of its Boltzmann-weighted steps, tending to kT for small steps', () => {
    for (const x of [0.01, 0.3, 1, 2.5, 7, 20]) {
      let weights = 0
      let energy = 0
      for (let n = 0; n < 20000; n++) {
        const w = Math.exp(-n * x)
        weights += w
        energy += n * x * w
        if (w < 1e-300) break
      }
      expect(quantisedModeEnergy(x), `x = ${x}`).toBeCloseTo(energy / weights, 10)
    }
    expect(quantisedModeEnergy(0)).toBe(1)
    expect(quantisedModeEnergy(1e-6)).toBeCloseTo(1, 6)
    expect(quantisedModeEnergy(10)).toBeLessThan(5e-4)
    expect(() => quantisedModeEnergy(-1)).toThrow(RangeError)
  })

  it('splits the power by wavelength: the fraction below λ matches direct integration, with a quarter below the peak', () => {
    const T = 2000
    const total = radiantExitance(T) / Math.PI
    for (const x of [0.2, 0.9, 1.9, 2, 2.1, 5, 12, 30]) {
      const lambda = SECOND_RADIATION_CONSTANT / (x * T)
      const direct = integrateLog((l) => planckSpectralRadiance(l, T), lambda / 1e3, lambda) / total
      expect(relative(fractionBelowWavelength(lambda, T), direct), `x = ${x}`).toBeLessThan(1e-6)
    }
    // A known property of Planck's law: 25.0 % of the power lies at wavelengths shorter than the peak.
    expect(fractionBelowWavelength(wienPeakWavelength(T), T)).toBeCloseTo(0.25005, 4)
    expect(fractionBelowWavelength(1, T)).toBeCloseTo(1, 6)
    expect(fractionBelowWavelength(1e-9, T)).toBeLessThan(1e-300)
    let previous = 0
    for (let lambda = 1e-7; lambda < 1e-3; lambda *= 1.3) {
      const f = fractionBelowWavelength(lambda, T)
      expect(f).toBeGreaterThanOrEqual(previous)
      previous = f
    }
  })

  it('keeps full precision for tiny fractions, such as visible light from a body at room temperature', () => {
    const T = 300
    const band = fractionInBand(380e-9, 750e-9, T)
    // Leading term of the series at x = c₂/(λT): (15/π⁴) x³ e^(−x), for the long edge, which dominates.
    const x = SECOND_RADIATION_CONSTANT / (750e-9 * T)
    const leading = (15 / Math.PI ** 4) * Math.exp(-x) * (x ** 3 + 3 * x ** 2 + 6 * x + 6)
    expect(relative(band, leading)).toBeLessThan(1e-6)
    expect(band).toBeGreaterThan(0)
    expect(band).toBeLessThan(1e-20)
    expect(() => fractionInBand(750e-9, 380e-9, T)).toThrow(RangeError)
  })

  it('rejects temperatures and wavelengths that are not positive', () => {
    expect(() => planckSpectralRadiance(5e-7, 0)).toThrow(RangeError)
    expect(() => rayleighJeansSpectralRadiance(0, 300)).toThrow(RangeError)
    expect(() => radiantExitance(-1)).toThrow(RangeError)
    expect(() => wienPeakWavelength(0)).toThrow(RangeError)
  })
})
