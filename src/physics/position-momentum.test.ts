import { describe, expect, it } from 'vitest'
import { HBAR, ELEMENTARY_CHARGE, SPEED_OF_LIGHT } from './constants'
import { integrate, uniformGrid } from './grid'
import {
  HBAR_C_EV_NM, momentumToWavenumber, packetOverlap, packetPairAmplitude, packetPairPositionDensity, packetPairPositionSpread, packetPairUncertaintyProduct,
  packetPairWavenumberDensity, packetPairWavenumberSpread, packetWavenumberSpread, wavenumberToMomentum, type PacketPair,
} from './position-momentum'

const WIDTHS = [0.5, 0.75, 1, 1.25, 1.5, 1.75, 2]
const SEPARATIONS = [0, 0.5, 1, 2, 3]
const STATES: PacketPair[] = WIDTHS.flatMap((width) => SEPARATIONS.map((halfSeparation) => ({ width, halfSeparation })))
// Wide enough that the tails beyond hold less than 10⁻¹⁵ of the probability for every state above.
const X = uniformGrid(-40, 40, 8001)
const K = uniformGrid(-40, 40, 8001)
const moments = (grid: typeof X, density: number[]) => {
  const norm = integrate(grid, density)
  const mean = integrate(grid, density.map((d, i) => d * grid.x[i]!))
  const second = integrate(grid, density.map((d, i) => d * grid.x[i]! ** 2))
  return { norm, mean, spread: Math.sqrt(second - mean ** 2) }
}

describe('position and momentum of one or two Gaussian packets', () => {
  it('uses ħc from the exact SI constants, about 197.327 eV nm', () => {
    expect(HBAR_C_EV_NM).toBeCloseTo((HBAR * SPEED_OF_LIGHT * 1e9) / ELEMENTARY_CHARGE, 9)
    expect(HBAR_C_EV_NM).toBeCloseTo(197.327, 3)
    expect(momentumToWavenumber(wavenumberToMomentum(0.7))).toBeCloseTo(0.7, 12)
  })

  it('normalises both densities, with zero mean and the closed-form spreads, by grid integration', () => {
    for (const state of STATES) {
      const x = moments(X, X.x.map((v) => packetPairPositionDensity(state, v)))
      const k = moments(K, K.x.map((v) => packetPairWavenumberDensity(state, v)))
      expect(x.norm, JSON.stringify(state)).toBeCloseTo(1, 10)
      expect(k.norm, JSON.stringify(state)).toBeCloseTo(1, 10)
      expect(Math.abs(x.mean)).toBeLessThan(1e-10)
      expect(Math.abs(k.mean)).toBeLessThan(1e-10)
      expect(x.spread).toBeCloseTo(packetPairPositionSpread(state), 9)
      expect(k.spread).toBeCloseTo(packetPairWavenumberSpread(state), 9)
    }
  })

  it('gives a momentum density equal to the squared numerical Fourier transform of the position amplitude', () => {
    const grid = uniformGrid(-25, 25, 2001)
    for (const state of [{ width: 0.5, halfSeparation: 3 }, { width: 1, halfSeparation: 0 }, { width: 2, halfSeparation: 3 }, { width: 0.75, halfSeparation: 1 }]) {
      const psi = grid.x.map((x) => packetPairAmplitude(state, x))
      for (const k of [0, 0.3, Math.PI / 6, 0.9, 1.4, 2.2]) {
        // φ(k) = (2π)^(−½) ∫ ψ(x) e^(−ikx) dx; ψ is real and even, so φ is real.
        const re = integrate(grid, psi.map((p, i) => p * Math.cos(k * grid.x[i]!))) / Math.sqrt(2 * Math.PI)
        const im = integrate(grid, psi.map((p, i) => -p * Math.sin(k * grid.x[i]!))) / Math.sqrt(2 * Math.PI)
        expect(re ** 2 + im ** 2, `${JSON.stringify(state)} at k = ${k}`).toBeCloseTo(packetPairWavenumberDensity(state, k), 10)
      }
    }
  })

  it('reduces to one packet at zero separation, with σ_k = 1/(2σ) and σ_x σ_k = ½ exactly', () => {
    for (const width of WIDTHS) {
      const one = { width, halfSeparation: 0 }
      expect(packetOverlap(one)).toBe(1)
      expect(packetPairPositionSpread(one)).toBeCloseTo(width, 12)
      expect(packetPairWavenumberSpread(one)).toBeCloseTo(packetWavenumberSpread(width), 12)
      expect(packetPairUncertaintyProduct(one)).toBeCloseTo(0.5, 12)
    }
  })

  it('never goes below the uncertainty bound ½ in units of ħ, and two well-separated packets far exceed it', () => {
    for (const state of STATES) expect(packetPairUncertaintyProduct(state), JSON.stringify(state)).toBeGreaterThanOrEqual(0.5 - 1e-12)
    const two = { width: 0.5, halfSeparation: 3 }
    // The packets barely overlap (E = e⁻¹⁸), so the momentum spread is one packet’s and the position spread is √(σ² + a²).
    expect(packetPairWavenumberSpread(two)).toBeCloseTo(1, 6)
    expect(packetPairPositionSpread(two)).toBeCloseTo(Math.sqrt(0.25 + 9), 6)
    expect(packetPairUncertaintyProduct(two) / 0.5).toBeCloseTo(2 * Math.sqrt(9.25), 5)
  })

  it('has momentum zeros at ka = π/2 + nπ for two packets, where one packet has none', () => {
    const two = { width: 0.5, halfSeparation: 3 }
    for (const n of [0, 1, 2]) expect(packetPairWavenumberDensity(two, (Math.PI / 2 + n * Math.PI) / 3)).toBeLessThan(1e-15)
    expect(packetPairWavenumberDensity(two, 0)).toBeCloseTo(2 * packetPairWavenumberDensity({ width: 0.5, halfSeparation: 0 }, 0), 6)
  })

  it('rejects impossible states', () => {
    expect(() => packetOverlap({ width: 0, halfSeparation: 1 })).toThrow(RangeError)
    expect(() => packetOverlap({ width: 1, halfSeparation: -1 })).toThrow(RangeError)
    expect(() => packetOverlap({ width: Number.NaN, halfSeparation: 0 })).toThrow(RangeError)
  })
})
