import { describe, expect, it } from 'vitest'
import { PLANCK, ATOMIC_MASS_CONSTANT } from '@/physics'
import {
  C60_MASS, FIRST_ORDER_ANGLE, FIRST_ORDER_BAND, FIRST_ORDER_OFFSET, FITTED_PEAK_SPEED, FITTED_SPEED_SPREAD, GRATING_PERIOD, HALF_MAXIMUM_SPEEDS,
  MASS_IN_ELECTRON_MASSES, MOST_PROBABLE_SPEED, PERIOD_IN_WAVELENGTHS, PRINTED_FIRST_ORDER_ANGLE_URAD, PRINTED_SPEED_SPREAD, PRINTED_WAVELENGTH_PM,
  SIZE_RATIO, THERMAL_PHOTONS, WAVELENGTH, speedDensity,
} from './c60'

describe('Arndt et al. 1999, as transcribed', () => {
  it('reproduces the printed 2.5 pm from h/(Mv) with the whole mass of 720 u at 220 m/s', () => {
    expect(C60_MASS).toBe(720 * ATOMIC_MASS_CONSTANT)
    expect(WAVELENGTH).toBeCloseTo(PLANCK / (C60_MASS * MOST_PROBABLE_SPEED), 30)
    expect(WAVELENGTH * 1e12).toBeCloseTo(2.519, 3)
    expect(Math.abs(WAVELENGTH * 1e12 - PRINTED_WAVELENGTH_PM)).toBeLessThan(0.05)
  })

  it('reproduces the printed first-order angle, about 25 µrad, from λ/d', () => {
    expect(FIRST_ORDER_ANGLE * 1e6).toBeCloseTo(25.19, 2)
    expect(Math.abs(FIRST_ORDER_ANGLE * 1e6 - PRINTED_FIRST_ORDER_ANGLE_URAD)).toBeLessThan(0.5)
  })

  it('finds the fitted speed distribution peaking near the printed 220 m/s, about 60 % wide at half maximum', () => {
    // f(v) = v³ exp(−(v − 166)²/92²) peaks at (166 + √(166² + 6·92²))/2 = 222.95 m/s.
    expect(FITTED_PEAK_SPEED).toBeCloseTo(222.946, 3)
    for (const dv of [-1, 1]) expect(speedDensity(FITTED_PEAK_SPEED + dv)).toBeLessThan(speedDensity(FITTED_PEAK_SPEED))
    expect(Math.abs(FITTED_PEAK_SPEED / MOST_PROBABLE_SPEED - 1)).toBeLessThan(0.02)
    for (const v of [HALF_MAXIMUM_SPEEDS.slow, HALF_MAXIMUM_SPEEDS.fast]) expect(speedDensity(v) / speedDensity(FITTED_PEAK_SPEED)).toBeCloseTo(0.5, 9)
    expect(HALF_MAXIMUM_SPEEDS.slow).toBeCloseTo(156.3, 1)
    expect(HALF_MAXIMUM_SPEEDS.fast).toBeCloseTo(292.5, 1)
    expect(Math.abs(FITTED_SPEED_SPREAD - PRINTED_SPEED_SPREAD)).toBeLessThan(0.02)
  })

  it('takes the printed ratio of almost 400 between the molecule’s diameter and its wavelength, which implies a diameter of about 1 nm', () => {
    expect(SIZE_RATIO * PRINTED_WAVELENGTH_PM * 1e-3).toBeCloseTo(1, 5)
  })

  it('keeps the thermal photons far longer than the slit spacing, so they carry no which-path information', () => {
    expect(THERMAL_PHOTONS.wavelengthUm.from * 1e-6).toBeGreaterThan(50 * GRATING_PERIOD)
  })
})

describe('the numbers the page quotes', () => {
  it('puts the first-order peaks 31.5 µm from the centre at 1.25 m, spread from 23.7 to 44.3 µm by the speeds', () => {
    expect(FIRST_ORDER_OFFSET * 1e6).toBeCloseTo(31.49, 2)
    expect(FIRST_ORDER_BAND.near * 1e6).toBeCloseTo(23.7, 1)
    expect(FIRST_ORDER_BAND.far * 1e6).toBeCloseTo(44.3, 1)
  })

  it('gives a mass of 1.31 million electron masses and about 40 000 wavelengths between neighbouring slits', () => {
    expect(MASS_IN_ELECTRON_MASSES / 1e6).toBeCloseTo(1.312, 3)
    expect(Math.round(PERIOD_IN_WAVELENGTHS / 1000) * 1000).toBe(40000)
  })
})
