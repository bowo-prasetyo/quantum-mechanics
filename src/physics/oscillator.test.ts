import { describe, expect, it } from 'vitest'
import { integrate, uniformGrid } from './grid'
import {
  coherentDensity, coherentMeanEnergy, coherentMeanPosition, oscillatorEnergy, oscillatorPositionSpread, oscillatorState, oscillatorSuperpositionDensity,
  oscillatorSuperpositionMeanPosition, oscillatorTurningPoint, probabilityBeyondTurningPoints,
} from './oscillator'
import { arraysMoments, arraysNorm, crankNicolson, type ComplexArrays } from './schrodinger'

const LEVELS = [0, 1, 2, 3, 4, 5, 6, 7, 8]
const GRID = uniformGrid(-12, 12, 4801)
const on = (f: (xi: number) => number) => GRID.x.map(f)
/** erfc(1), from tables of the error function (Abramowitz and Stegun, Table 7.1). */
const ERFC_1 = 0.157299207050285

describe('the harmonic oscillator in units of x₀ and ħω', () => {
  it('has equally spaced levels, starting at ½', () => {
    for (const n of LEVELS) expect(oscillatorEnergy(n)).toBe(n + 0.5)
    expect(() => oscillatorEnergy(-1)).toThrow(RangeError)
    expect(() => oscillatorEnergy(1.5)).toThrow(RangeError)
  })

  it('gives orthonormal states', () => {
    for (const m of LEVELS) {
      for (const n of LEVELS) {
        const overlap = integrate(GRID, on((xi) => oscillatorState(m, xi) * oscillatorState(n, xi)))
        expect(overlap, `⟨${m}|${n}⟩`).toBeCloseTo(m === n ? 1 : 0, 10)
      }
    }
  })

  it('solves −½ψ″ + ½ξ²ψ = Eψ with E = n + ½, by finite differences', () => {
    const h = 1e-3
    for (const n of LEVELS) {
      for (const xi of [-2.3, -0.7, 0.4, 1.1, 2.9]) {
        const psi = oscillatorState(n, xi)
        const second = (oscillatorState(n, xi + h) - 2 * psi + oscillatorState(n, xi - h)) / (h * h)
        expect(-0.5 * second + 0.5 * xi * xi * psi, `n = ${n} at ξ = ${xi}`).toBeCloseTo(oscillatorEnergy(n) * psi, 5)
      }
    }
  })

  it('has n nodes in level n, and alternates between even and odd', () => {
    for (const n of LEVELS) {
      // Count sign changes on points offset from the grid, so that no point falls exactly on a node.
      let nodes = 0
      let sign = Math.sign(oscillatorState(n, -8.0013))
      for (let xi = -8.0013; xi < 8; xi += 0.01) {
        const next = Math.sign(oscillatorState(n, xi))
        if (next !== 0 && next !== sign) nodes += 1
        if (next !== 0) sign = next
      }
      expect(nodes, `n = ${n}`).toBe(n)
      expect(oscillatorState(n, -0.8)).toBeCloseTo((-1) ** n * oscillatorState(n, 0.8), 12)
    }
  })

  it('gives the closed-form position spread √(n + ½) and the virial balance of kinetic and potential energy', () => {
    for (const n of LEVELS) {
      const second = integrate(GRID, on((xi) => xi * xi * oscillatorState(n, xi) ** 2))
      expect(Math.sqrt(second)).toBeCloseTo(oscillatorPositionSpread(n), 9)
      // ⟨V⟩ = ½⟨ξ²⟩ is half of Eₙ.
      expect(0.5 * second).toBeCloseTo(oscillatorEnergy(n) / 2, 9)
    }
  })

  it('finds the ground state beyond its turning points with probability erfc(1), and every level some of the time', () => {
    expect(oscillatorTurningPoint(0)).toBe(1)
    expect(probabilityBeyondTurningPoints(0)).toBeCloseTo(ERFC_1, 10)
    for (const n of LEVELS) {
      const t = oscillatorTurningPoint(n)
      const inside = integrate(GRID, on((xi) => (Math.abs(xi) <= t ? oscillatorState(n, xi) ** 2 : 0)))
      // The trapezoid rule on a step function is good to about one grid spacing, 0.005.
      expect(Math.abs(probabilityBeyondTurningPoints(n) - (1 - inside)), `n = ${n}`).toBeLessThan(5e-3)
      expect(probabilityBeyondTurningPoints(n)).toBeGreaterThan(0.05)
    }
  })

  it('gives the equal superposition of n = 0 and 1 a density swinging with period 2π, and ⟨ξ⟩ = cos θ/√2', () => {
    for (const theta of [0, 0.9, Math.PI / 2, 2.5, Math.PI]) {
      const density = on((xi) => oscillatorSuperpositionDensity([0, 1], theta, xi))
      expect(integrate(GRID, density)).toBeCloseTo(1, 10)
      expect(integrate(GRID, density.map((d, i) => d * GRID.x[i]!))).toBeCloseTo(oscillatorSuperpositionMeanPosition([0, 1], theta), 10)
    }
    expect(oscillatorSuperpositionMeanPosition([0, 1], 0)).toBeCloseTo(Math.SQRT1_2, 12)
    expect(oscillatorSuperpositionMeanPosition([0, 2], 1)).toBe(0)
    expect(oscillatorSuperpositionDensity([0, 1], 2 * Math.PI, 0.6)).toBeCloseTo(oscillatorSuperpositionDensity([0, 1], 0, 0.6), 12)
  })

  it('matches the coherent state with its expansion in eigenstates, cₙ = e^(−|α|²/2) αⁿ/√n!, α = ξ_A/√2', () => {
    const displacement = 2
    const alpha = displacement / Math.SQRT2
    const terms = 40
    const c: number[] = [Math.exp(-(alpha * alpha) / 2)]
    for (let n = 1; n < terms; n++) c.push((c[n - 1]! * alpha) / Math.sqrt(n))
    for (const theta of [0, 0.7, Math.PI / 2, 2.2, Math.PI, 5]) {
      for (const xi of [-3, -1.2, 0, 0.8, 2.5]) {
        let re = 0
        let im = 0
        for (let n = 0; n < terms; n++) {
          const amplitude = c[n]! * oscillatorState(n, xi)
          re += amplitude * Math.cos((n + 0.5) * theta)
          im -= amplitude * Math.sin((n + 0.5) * theta)
        }
        expect(re * re + im * im, `θ = ${theta}, ξ = ${xi}`).toBeCloseTo(coherentDensity(displacement, theta, xi), 10)
      }
    }
    // Mean energy Σ|cₙ|²(n + ½) = |α|² + ½.
    expect(c.reduce((s, cn, n) => s + cn * cn * (n + 0.5), 0)).toBeCloseTo(coherentMeanEnergy(displacement), 10)
    expect(coherentMeanPosition(displacement, Math.PI)).toBeCloseTo(-displacement, 12)
  })

  // The Crank–Nicolson solver, with ħ = m = ω = 1 so that ħ/2m = ½ and V/ħ = ½ξ², reproduces the exact evolution.
  describe('benchmarks for the Crank–Nicolson solver', () => {
    const grid = uniformGrid(-10, 10, 1001)
    const solver = crankNicolson({ grid, hbarOver2m: 0.5, potentialOverHbar: grid.x.map((xi) => 0.5 * xi * xi), dt: 2 * Math.PI / 2000 })
    const real = (f: (xi: number) => number): ComplexArrays => ({ re: Float64Array.from(grid.x, f), im: new Float64Array(grid.x.length) })
    const maxDensityGap = (psi: ComplexArrays, exact: (xi: number) => number) => Math.max(...grid.x.map((xi, i) => Math.abs(psi.re[i]! ** 2 + psi.im[i]! ** 2 - exact(xi))))

    it('keeps an eigenstate’s density unchanged for a full period, with the norm conserved', () => {
      for (const n of [0, 3]) {
        const psi = real((xi) => oscillatorState(n, xi))
        solver.step(psi, 2000)
        expect(arraysNorm(grid, psi)).toBeCloseTo(1, 8)
        expect(maxDensityGap(psi, (xi) => oscillatorState(n, xi) ** 2), `n = ${n}`).toBeLessThan(1e-3)
      }
    })

    it('swings a coherent state to the other side in half a period and back in a full one, keeping its shape', () => {
      const psi = real((xi) => Math.sqrt(coherentDensity(2, 0, xi)))
      solver.step(psi, 1000)
      expect(arraysMoments(grid, psi).mean).toBeCloseTo(-2, 2)
      expect(maxDensityGap(psi, (xi) => coherentDensity(2, Math.PI, xi))).toBeLessThan(2e-3)
      solver.step(psi, 1000)
      expect(arraysMoments(grid, psi).mean).toBeCloseTo(2, 2)
      expect(arraysMoments(grid, psi).spread).toBeCloseTo(Math.SQRT1_2, 3)
      expect(maxDensityGap(psi, (xi) => coherentDensity(2, 0, xi))).toBeLessThan(2e-3)
    })
  })
})
