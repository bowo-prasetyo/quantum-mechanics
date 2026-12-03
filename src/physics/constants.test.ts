import { describe, expect, it } from 'vitest'
import { BOLTZMANN, ELEMENTARY_CHARGE, HBAR, PLANCK, SPEED_OF_LIGHT, electronvoltsToJoules, joulesToElectronvolts } from './constants'

describe('SI constants', () => {
  it('uses the exact values that define the SI', () => {
    expect(PLANCK).toBe(6.62607015e-34)
    expect(ELEMENTARY_CHARGE).toBe(1.602176634e-19)
    expect(SPEED_OF_LIGHT).toBe(299792458)
    expect(BOLTZMANN).toBe(1.380649e-23)
  })

  it('derives ħ = h/2π = 1.054571817… × 10⁻³⁴ J s', () => {
    expect(HBAR * 2 * Math.PI).toBeCloseTo(PLANCK, 48)
    expect(HBAR / 1.054571817646e-34).toBeCloseTo(1, 12)
  })

  it('converts electronvolts and joules both ways', () => {
    expect(electronvoltsToJoules(1)).toBe(ELEMENTARY_CHARGE)
    expect(joulesToElectronvolts(electronvoltsToJoules(2.5))).toBeCloseTo(2.5, 14)
  })

  it('gives hc ≈ 1239.84 eV nm, the photon energy–wavelength product', () => {
    expect(joulesToElectronvolts(PLANCK * SPEED_OF_LIGHT) * 1e9).toBeCloseTo(1239.84198, 4)
  })
})
