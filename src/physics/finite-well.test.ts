import { describe, expect, it } from 'vitest'
import {
  finiteWellBoundStateCount, finiteWellDecay, finiteWellDipole, finiteWellEnergy, finiteWellOutsideProbability, finiteWellRoot, finiteWellState,
} from './finite-well'
import { integrate, uniformGrid } from './grid'
import { arraysNorm, crankNicolson, type ComplexArrays } from './schrodinger'

const DEPTHS = [0.3, 1, Math.PI / 2 + 0.01, 3.62, 8, 20]
const states = (z0: number) => Array.from({ length: finiteWellBoundStateCount(z0) }, (_, i) => i + 1)

/**
 * The lowest eigenvalues of the discretised Hamiltonian −d²/dξ² + V on a grid,
 * by Sturm-sequence bisection on its symmetric tridiagonal matrix: an
 * independent check that uses neither the matching conditions nor the roots.
 */
function gridEigenvalues(z0: number, count: number, half = 12, points = 6001): number[] {
  const dx = (2 * half) / (points - 1)
  const interior = points - 2
  // A grid point exactly on a wall takes half the step, which keeps the method second order.
  const potential = (xi: number) => (Math.abs(Math.abs(xi) - 1) < dx / 2 ? z0 * z0 / 2 : Math.abs(xi) < 1 ? 0 : z0 * z0)
  const diag = Array.from({ length: interior }, (_, i) => 2 / dx ** 2 + potential(-half + (i + 1) * dx))
  const off = 1 / dx ** 2
  const below = (lambda: number) => {
    let n = 0
    let q = diag[0]! - lambda
    if (q < 0) n++
    for (let i = 1; i < interior; i++) {
      q = diag[i]! - lambda - (off * off) / (q === 0 ? 1e-300 : q)
      if (q < 0) n++
    }
    return n
  }
  return Array.from({ length: count }, (_, k) => {
    let low = 0
    let high = z0 * z0
    for (let i = 0; i < 80; i++) {
      const mid = (low + high) / 2
      if (below(mid) > k) high = mid
      else low = mid
    }
    return (low + high) / 2
  })
}

describe('the finite square well in units of a and ħ²/(2ma²)', () => {
  it('holds ⌈2z₀/π⌉ bound states: at least one, however shallow', () => {
    expect(finiteWellBoundStateCount(0.01)).toBe(1)
    expect(finiteWellBoundStateCount(Math.PI / 2 - 1e-9)).toBe(1)
    expect(finiteWellBoundStateCount(Math.PI / 2 + 1e-9)).toBe(2)
    expect(finiteWellBoundStateCount(8)).toBe(6)
    expect(finiteWellRoot(7, 8)).toBeNull()
    expect(finiteWellEnergy(2, 1)).toBeNull()
    expect(() => finiteWellRoot(0, 3)).toThrow(RangeError)
    expect(() => finiteWellBoundStateCount(0)).toThrow(RangeError)
  })

  it('satisfies the matching conditions at the wall: ψ and ψ′ continuous', () => {
    const h = 1e-7
    for (const z0 of DEPTHS) {
      for (const n of states(z0)) {
        const inside = finiteWellState(n, z0, 1 - h)
        const outside = finiteWellState(n, z0, 1 + h)
        expect(outside, `ψ, z₀ = ${z0}, n = ${n}`).toBeCloseTo(inside, 5)
        const slopeIn = (finiteWellState(n, z0, 1 - h) - finiteWellState(n, z0, 1 - 3 * h)) / (2 * h)
        const slopeOut = (finiteWellState(n, z0, 1 + 3 * h) - finiteWellState(n, z0, 1 + h)) / (2 * h)
        // One-sided differences 2h from the wall agree to about 4hψ″ = 4h z₀²ψ.
        expect(Math.abs(slopeOut - slopeIn), `ψ′, z₀ = ${z0}, n = ${n}`).toBeLessThan(4e-7 * z0 * z0 + 1e-6)
      }
    }
  })

  it('solves −ψ″ + Vψ = z²ψ by finite differences, inside and beyond the walls', () => {
    const h = 1e-3
    for (const z0 of DEPTHS) {
      for (const n of states(z0)) {
        const E = finiteWellEnergy(n, z0)!
        for (const xi of [-2.1, -1.3, -0.6, 0.2, 0.9, 1.5, 3]) {
          const psi = finiteWellState(n, z0, xi)
          const second = (finiteWellState(n, z0, xi + h) - 2 * psi + finiteWellState(n, z0, xi - h)) / (h * h)
          const V = Math.abs(xi) < 1 ? 0 : z0 * z0
          // The finite-difference error is about h²ψ⁗/12 = h²(V − E)²ψ/12, so the tolerance scales with (V − E)².
          expect(Math.abs(-second + V * psi - E * psi), `z₀ = ${z0}, n = ${n}, ξ = ${xi}`).toBeLessThan(2e-7 * (V - E) ** 2 + 1e-9)
        }
      }
    }
  })

  it('gives orthonormal states, alternating in parity, with n − 1 nodes', () => {
    for (const z0 of [1, 3.62, 8]) {
      const grid = uniformGrid(-30, 30, 60001)
      const list = states(z0)
      for (const m of list) {
        for (const n of list) {
          const overlap = integrate(grid, grid.x.map((xi) => finiteWellState(m, z0, xi) * finiteWellState(n, z0, xi)))
          expect(overlap, `z₀ = ${z0}, ⟨${m}|${n}⟩`).toBeCloseTo(m === n ? 1 : 0, 6)
        }
        expect(finiteWellState(m, z0, -0.37)).toBeCloseTo((m % 2 === 1 ? 1 : -1) * finiteWellState(m, z0, 0.37), 14)
        let nodes = 0
        for (let i = 1; i < 4000; i++) {
          const a = finiteWellState(m, z0, -3 + (i - 1) * 0.0015 + 1e-7)
          const b = finiteWellState(m, z0, -3 + i * 0.0015 + 1e-7)
          if (a * b < 0) nodes++
        }
        expect(nodes, `z₀ = ${z0}, n = ${m}`).toBe(m - 1)
      }
    }
  })

  it('agrees with the eigenvalues of the discretised Hamiltonian, an independent method', () => {
    for (const z0 of [1, 3.62, 8]) {
      const list = states(z0)
      const numerical = gridEigenvalues(z0, list.length)
      for (const n of list) expect(numerical[n - 1]! / finiteWellEnergy(n, z0)!, `z₀ = ${z0}, n = ${n}`).toBeCloseTo(1, 4)
    }
  })

  it('lies below the infinite well of the same width, and approaches it as the walls rise', () => {
    for (const z0 of DEPTHS) for (const n of states(z0)) expect(finiteWellRoot(n, z0)!).toBeLessThan((n * Math.PI) / 2)
    for (const n of [1, 2, 3]) {
      const gaps = [10, 100, 1000].map((z0) => (n * Math.PI) / 2 - finiteWellRoot(n, z0)!)
      // For deep wells z ≈ (nπ/2)·z₀/(z₀ + 1): the gap shrinks about tenfold for each tenfold rise in z₀.
      expect(gaps[1]! / gaps[0]!).toBeLessThan(0.12)
      expect(gaps[2]! / gaps[1]!).toBeLessThan(0.11)
      expect(gaps[2]!).toBeCloseTo((n * Math.PI) / 2 / 1001, 5)
    }
  })

  it('puts probability beyond the walls, matching grid integration, more for higher states and shallower wells', () => {
    // One minus the probability inside, integrated over (−1, 1) where the density is smooth.
    const grid = uniformGrid(-1, 1, 20001)
    for (const z0 of [0.3, 3.62, 8]) {
      for (const n of states(z0)) {
        const beyond = 1 - integrate(grid, grid.x.map((xi) => finiteWellState(n, z0, xi) ** 2))
        expect(finiteWellOutsideProbability(n, z0), `z₀ = ${z0}, n = ${n}`).toBeCloseTo(beyond, 6)
      }
    }
    expect(finiteWellOutsideProbability(2, 8)).toBeGreaterThan(finiteWellOutsideProbability(1, 8))
    expect(finiteWellOutsideProbability(1, 0.3)).toBeGreaterThan(0.8)
    expect(finiteWellDecay(1, 3.62)).toBeCloseTo(Math.sqrt(3.62 ** 2 - finiteWellEnergy(1, 3.62)!), 12)
  })

  it('gives the dipole ⟨1|ξ|2⟩ of the two lowest states, matching grid integration', () => {
    const grid = uniformGrid(-40, 40, 80001)
    for (const z0 of [1.8, 3.62, 8, 50]) {
      const numerical = integrate(grid, grid.x.map((xi) => xi * finiteWellState(1, z0, xi) * finiteWellState(2, z0, xi)))
      expect(finiteWellDipole(z0), `z₀ = ${z0}`).toBeCloseTo(numerical, 6)
    }
    // The infinite well of width 2a: ⟨1|ξ|2⟩ = 32/(9π²).
    expect(finiteWellDipole(1e6)).toBeCloseTo(32 / (9 * Math.PI ** 2), 5)
  })

  // The Crank–Nicolson solver, with −d²/dξ² as the kinetic term (ħ/2m = 1 and time in units of 2ma²/ħ).
  it('keeps a bound state stationary under the Crank–Nicolson solver, with the norm conserved', () => {
    const z0 = 3.62
    const grid = uniformGrid(-8, 8, 1601)
    const E1 = finiteWellEnergy(1, z0)!
    const period = (2 * Math.PI) / E1
    const solver = crankNicolson({ grid, hbarOver2m: 1, potentialOverHbar: grid.x.map((xi) => (Math.abs(xi) < 1 ? 0 : z0 * z0)), dt: period / 2000 })
    for (const n of [1, 2]) {
      const psi: ComplexArrays = { re: Float64Array.from(grid.x, (xi) => finiteWellState(n, z0, xi)), im: new Float64Array(grid.x.length) }
      solver.step(psi, 2000)
      expect(arraysNorm(grid, psi)).toBeCloseTo(1, 8)
      const gap = Math.max(...grid.x.map((xi, i) => Math.abs(psi.re[i]! ** 2 + psi.im[i]! ** 2 - finiteWellState(n, z0, xi) ** 2)))
      expect(gap, `n = ${n}`).toBeLessThan(5e-3)
    }
  })
})
