import { describe, expect, it } from 'vitest'
import { ELECTRON_HBAR2_OVER_2M_EV_NM2, barrierTransmission, packetTransmission, thickBarrierTransmission } from './barrier'
import { ELECTRON_HBAR_OVER_2M_NM2_PER_FS, EV_OVER_HBAR_PER_FS } from './schrodinger'

const C = ELECTRON_HBAR2_OVER_2M_EV_NM2

/**
 * An independent check: integrate the time-independent Schrödinger equation
 * ψ'' = (V − E)/C ψ by fourth-order Runge–Kutta from the right, where only the
 * transmitted wave e^{ikx} exists, back through the barrier, and read the
 * incoming amplitude A on the left: T = 1/|A|² for a unit transmitted wave.
 */
function transmissionByIntegration(energy: number, height: number, width: number): number {
  const k = Math.sqrt(energy / C)
  const steps = 20000
  const h = -width / steps
  // State: ψ (re, im) and ψ' (re, im), starting at x = a with ψ = e^{ika}.
  let s = [Math.cos(k * width), Math.sin(k * width), -k * Math.sin(k * width), k * Math.cos(k * width)]
  const f = (xx: number, y: number[]) => {
    // Steps land on x = 0 exactly up to rounding, hence the small allowance.
    const g = (xx >= -1e-12 && xx <= width + 1e-12 ? height - energy : -energy) / C
    return [y[2]!, y[3]!, g * y[0]!, g * y[1]!]
  }
  for (let i = 0; i < steps; i++) {
    const x = width + i * h
    const k1 = f(x, s)
    const k2 = f(x + h / 2, s.map((v, j) => v + (h / 2) * k1[j]!))
    const k3 = f(x + h / 2, s.map((v, j) => v + (h / 2) * k2[j]!))
    const k4 = f(x + h, s.map((v, j) => v + h * k3[j]!))
    s = s.map((v, j) => v + (h / 6) * (k1[j]! + 2 * k2[j]! + 2 * k3[j]! + k4[j]!))
  }
  // At x = 0: ψ = A + B, ψ' = ik(A − B), so A = (ψ + ψ'/(ik))/2.
  const aRe = (s[0]! + s[3]! / k) / 2
  const aIm = (s[1]! - s[2]! / k) / 2
  return 1 / (aRe * aRe + aIm * aIm)
}

describe('rectangular barrier transmission', () => {
  it('uses ħ²/2m = 0.0381 eV nm² for an electron, consistent with the solver’s units', () => {
    expect(C).toBeCloseTo(0.0380998, 6)
    expect(C).toBeCloseTo(ELECTRON_HBAR_OVER_2M_NM2_PER_FS / EV_OVER_HBAR_PER_FS, 12)
  })

  it('agrees with direct integration of the Schrödinger equation below, at and above the barrier', () => {
    for (const [e, v, a] of [[1, 2, 0.3], [1, 2, 0.6], [0.5, 4, 0.5], [2, 2, 0.4], [3, 2, 0.3], [3, 2, 0.6], [1.999, 2, 0.5], [2.001, 2, 0.5]] as const) {
      expect(Math.abs(barrierTransmission(e, v, a, C) / transmissionByIntegration(e, v, a) - 1), `${e} ${v} ${a}`).toBeLessThan(1e-8)
    }
  })

  it('is continuous as E passes through V₀', () => {
    const at = barrierTransmission(2, 2, 0.5, C)
    expect(at).toBeCloseTo(1 / (1 + (2 * 0.25) / (4 * C)), 12)
    expect(Math.abs(barrierTransmission(2 - 1e-9, 2, 0.5, C) - at)).toBeLessThan(1e-8)
    expect(Math.abs(barrierTransmission(2 + 1e-9, 2, 0.5, C) - at)).toBeLessThan(1e-8)
  })

  it('has the right limits: no barrier passes everything, no energy passes nothing, a thick barrier decays as e^(−2κa)', () => {
    expect(barrierTransmission(1, 0, 0.5, C)).toBe(1)
    expect(barrierTransmission(1, 2, 0, C)).toBe(1)
    expect(barrierTransmission(0, 2, 0.5, C)).toBe(0)
    expect(barrierTransmission(1, 2, 1000, C)).toBe(0)
    expect(Math.abs(barrierTransmission(1, 2, 2, C) / thickBarrierTransmission(1, 2, 2, C) - 1)).toBeLessThan(1e-6)
    expect(() => barrierTransmission(1, -1, 0.5, C)).toThrow(RangeError)
    expect(() => thickBarrierTransmission(3, 2, 0.5, C)).toThrow(RangeError)
  })

  it('is complete above the barrier at the resonances qa = nπ', () => {
    const q = Math.sqrt((3 - 2) / C)
    expect(barrierTransmission(3, 2, Math.PI / q, C)).toBeCloseTo(1, 12)
    expect(barrierTransmission(3, 2, Math.PI / (2 * q), C)).toBeCloseTo(0.75, 12)
  })

  it('averages over a packet’s wave numbers, approaching the plane wave for a wide packet', () => {
    const k = Math.sqrt(1 / C)
    expect(Math.abs(packetTransmission(k, 200, 2, 0.3, C) / barrierTransmission(1, 2, 0.3, C) - 1)).toBeLessThan(1e-4)
    expect(packetTransmission(k, 2, 0, 0.3, C)).toBeCloseTo(1, 10)
    // A packet at rest: half its components move away and are never transmitted (to the quadrature’s resolution at k = 0).
    expect(packetTransmission(0, 2, 0, 0.3, C)).toBeCloseTo(0.5, 2)
    expect(() => packetTransmission(k, 0, 2, 0.3, C)).toThrow(RangeError)
  })
})
