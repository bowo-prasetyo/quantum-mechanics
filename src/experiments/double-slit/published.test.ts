import { describe, expect, it } from 'vitest'
import {
  ATOM_SPACING, BEAM_54_VOLT, COMPARED, COMPARED_54_VOLT, EXPECTED_CONSTANT, ROW_SPACING_NARROW, ROW_SPACING_WIDE, TABLE_I_54_VOLT_WAVELENGTH, TABLE_II, deBroglieAngstrom, recomputed,
} from './published'

describe('Davisson and Germer 1927, as transcribed', () => {
  it('has the sixteen rows of Table II: six, five and five in the three azimuths', () => {
    expect(TABLE_II).toHaveLength(16)
    expect(TABLE_II.filter((b) => b.azimuth === '100')).toHaveLength(6)
    expect(TABLE_II.filter((b) => b.azimuth === '111')).toHaveLength(5)
    expect(TABLE_II.filter((b) => b.azimuth === '110')).toHaveLength(5)
  })

  it('reproduces every printed V^½ sin θ from its voltage and angle, to within 0.01', () => {
    // The angles are printed to whole degrees, which leaves differences of up to 0.008.
    for (const beam of TABLE_II) expect(Math.abs(recomputed(beam) - beam.printed), `${beam.azimuth} ${beam.colatitude}°`).toBeLessThan(0.01)
  })

  it('takes d₁ = √3 s/2 = 2.15 Å and d₂ = s/2 from s = 2.48 Å (pp. 724, 726)', () => {
    expect(Math.sqrt(3) * ATOM_SPACING / 2).toBeCloseTo(ROW_SPACING_WIDE, 2)
    expect(ROW_SPACING_NARROW).toBe(1.24)
  })

  it('reproduces the expected constants 5.70 and 9.88 from λ = (150/V)^½ and the row spacings', () => {
    expect(Math.sqrt(150) / ROW_SPACING_WIDE).toBeCloseTo(EXPECTED_CONSTANT.wide, 1)
    expect(Math.sqrt(150) / ROW_SPACING_NARROW).toBeCloseTo(EXPECTED_CONSTANT.narrow, 2)
    expect(Math.sqrt(32.5)).toBeCloseTo(EXPECTED_CONSTANT.wide, 2)
    expect(Math.sqrt(97.5)).toBeCloseTo(EXPECTED_CONSTANT.narrow, 1)
  })

  it('reproduces Table I’s 1.67 Å for the 54 volt beam from (150/V)^½: a calculation, not a measurement', () => {
    expect(Math.sqrt(150 / BEAM_54_VOLT.potential)).toBeCloseTo(TABLE_I_54_VOLT_WAVELENGTH, 2)
  })
})

describe('Davisson and Germer against λ = h/p', () => {
  it('uses today’s h/p, within 0.15 % of the authors’ (150/V)^½', () => {
    for (const V of [32, 54, 112.5]) expect(Math.abs(deBroglieAngstrom(V) / Math.sqrt(150 / V) - 1)).toBeLessThan(0.0015)
    expect(deBroglieAngstrom(54)).toBeCloseTo(1.669, 3)
  })

  it('finds 15 of the 16 measured wavelengths within 3 % of h/p, and the farthest 6 % short', () => {
    const departures = COMPARED.map((c) => Math.abs(c.ratio - 1))
    expect(departures.filter((d) => d < 0.03)).toHaveLength(15)
    const farthest = COMPARED.reduce((a, b) => (Math.abs(b.ratio - 1) > Math.abs(a.ratio - 1) ? b : a))
    expect(farthest.beam).toMatchObject({ azimuth: '111', colatitude: 65, potential: 35.0 })
    expect(Math.round(100 * (1 - farthest.ratio))).toBe(6)
  })

  it('spans the wavelengths the explanation quotes: 1.12 Å at 112.5 V to 2.14 Å at 32 V', () => {
    const measured = COMPARED.map((c) => c.measured)
    expect(Math.min(...measured).toFixed(2)).toBe('1.12')
    expect(Math.max(...measured).toFixed(2)).toBe('2.14')
  })

  it('gives 1.65 Å for the 54 volt beam, against h/p = 1.67 Å', () => {
    expect(COMPARED_54_VOLT.measured.toFixed(2)).toBe('1.65')
    expect(COMPARED_54_VOLT.predicted.toFixed(2)).toBe('1.67')
  })
})
