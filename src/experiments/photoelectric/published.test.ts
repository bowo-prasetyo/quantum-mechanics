import { describe, expect, it } from 'vitest'
import { STOPPING_VOLTAGE_SLOPE } from '@/physics'
import {
  FIG6_POINTS,
  FIG6_SLOPE,
  FIG6_SLOPE_UNCERTAINTY,
  MILLIKAN_E_ESU,
  MILLIKAN_H_ERG_S,
  MILLIKAN_POINTS,
  MILLIKAN_SLOPE,
  TABLE_II,
  TABLE_II_PRINTED_MEAN,
  fittedLine,
  lineThrough,
  mean,
} from './published'

describe('Millikan 1916, as transcribed', () => {
  it('reproduces the printed mean of Table II from the nine slopes', () => {
    expect(TABLE_II).toHaveLength(9)
    // Printed to three decimals of 10⁻¹⁵ V s.
    expect(Math.abs(mean(TABLE_II.map((r) => r.slope)) - TABLE_II_PRINTED_MEAN)).toBeLessThan(0.0005e-15)
  })

  it('adopts the mean of the Fig. 6 and Table II slopes, as on p. 375', () => {
    // 4.1275, rounded to the printed 4.128.
    expect(Math.abs((FIG6_SLOPE + TABLE_II_PRINTED_MEAN) / 2 - MILLIKAN_SLOPE)).toBeLessThan(0.0006e-15)
  })

  it('gives his h from his slope and his e: h = e × slope / 300 in his units', () => {
    // 1 statvolt = 299.79 V; Millikan used 300.
    expect(Math.abs((MILLIKAN_E_ESU * MILLIKAN_SLOPE) / 300 / MILLIKAN_H_ERG_S - 1)).toBeLessThan(0.0005)
  })
})

describe('Millikan against the model', () => {
  it('his adopted slope agrees with h/e within his stated 0.5 %: about 0.19 % low', () => {
    const difference = MILLIKAN_SLOPE / STOPPING_VOLTAGE_SLOPE - 1
    expect(Math.abs(difference)).toBeLessThan(FIG6_SLOPE_UNCERTAINTY)
    expect(difference).toBeCloseTo(-0.0019, 4)
  })

  it('reads Fig. 6 well enough: a line through the six points has a slope within 2 % of the printed one', () => {
    expect(MILLIKAN_POINTS).toHaveLength(FIG6_POINTS.length)
    expect(Math.abs(fittedLine(MILLIKAN_POINTS).slope / FIG6_SLOPE - 1)).toBeLessThan(0.02)
  })

  it('puts every point within 0.035 V of a line of slope h/e, the scatter of the printed circles', () => {
    expect(lineThrough(MILLIKAN_POINTS, STOPPING_VOLTAGE_SLOPE).largestDistance).toBeLessThan(0.035)
  })

  it('uses frequencies from the printed wavelengths: 546.1 nm is 5.49 × 10¹⁴ Hz', () => {
    expect(MILLIKAN_POINTS[0]!.frequency / 1e14).toBeCloseTo(5.4897, 3)
    expect(MILLIKAN_POINTS[5]!.frequency / 1e14).toBeCloseTo(11.826, 2)
  })
})
