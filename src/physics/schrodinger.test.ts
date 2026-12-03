import { describe, expect, it } from 'vitest'
import { uniformGrid } from './grid'
import { boxEnergy, boxState } from './bound-states'
import { ELECTRON_MASS, HBAR, joulesToElectronvolts } from './constants'
import { NORM_DRIFT_TOLERANCE } from './tolerances'
import {
  ELECTRON_HBAR_OVER_2M_NM2_PER_FS, EV_OVER_HBAR_PER_FS, arraysMoments, arraysNorm, crankNicolson, freeGaussian, freeGaussianWidth,
  gaussianOnGrid, probabilityNearEdges, type ComplexArrays, type GaussianPacket,
} from './schrodinger'

const D = ELECTRON_HBAR_OVER_2M_NM2_PER_FS

function maxError(grid: { x: readonly number[] }, psi: ComplexArrays, exact: (x: number) => { re: number; im: number }): number {
  let worst = 0
  for (let k = 0; k < grid.x.length; k++) {
    const e = exact(grid.x[k]!)
    worst = Math.max(worst, Math.hypot(psi.re[k]! - e.re, psi.im[k]! - e.im))
  }
  return worst
}

describe('units', () => {
  it('converts ħ/2m and eV/ħ for an electron in nm and fs', () => {
    expect(D).toBeCloseTo(0.0578838, 6)
    expect(EV_OVER_HBAR_PER_FS).toBeCloseTo(1.519267, 5)
  })
})

describe('the exact free Gaussian packet', () => {
  const packet: GaussianPacket = { centre: 0, width: 0.5, waveNumber: 8 }

  it('solves the free Schrödinger equation: ∂ψ/∂t = iD ∂²ψ/∂x², checked by finite differences', () => {
    const h = 1e-4
    const tau = 1e-5
    for (const [x, t] of [[0.3, 0], [1.1, 2], [-0.4, 5]] as const) {
      const at = (xx: number, tt: number) => freeGaussian(packet, D, xx, tt)
      const c = at(x, t)
      const dt = { re: (at(x, t + tau).re - at(x, t - tau).re) / (2 * tau), im: (at(x, t + tau).im - at(x, t - tau).im) / (2 * tau) }
      const d2 = { re: (at(x + h, t).re - 2 * c.re + at(x - h, t).re) / h ** 2, im: (at(x + h, t).im - 2 * c.im + at(x - h, t).im) / h ** 2 }
      // iD ∂²ψ = (−D d2.im) + i(D d2.re)
      expect(dt.re).toBeCloseTo(-D * d2.im, 2)
      expect(dt.im).toBeCloseTo(D * d2.re, 2)
    }
  })

  it('stays normalised, moves at p₀/m and spreads as σ₀√(1 + (ħt/2mσ₀²)²)', () => {
    const grid = uniformGrid(-30, 60, 9001)
    for (const t of [0, 3, 12]) {
      const psi = { re: new Float64Array(grid.x.length), im: new Float64Array(grid.x.length) }
      grid.x.forEach((x, k) => { const v = freeGaussian(packet, D, x, t); psi.re[k] = v.re; psi.im[k] = v.im })
      expect(arraysNorm(grid, psi)).toBeCloseTo(1, 8)
      const { mean, spread } = arraysMoments(grid, psi)
      expect(mean).toBeCloseTo(2 * D * packet.waveNumber * t, 6)
      expect(spread).toBeCloseTo(freeGaussianWidth(0.5, D, t), 6)
    }
    // ħt/(2mσ₀²) in SI agrees with Dt/σ₀² in nm and fs.
    const tSi = 3e-15
    const sigmaSi = 0.5e-9
    expect(freeGaussianWidth(0.5, D, 3)).toBeCloseTo(0.5 * Math.sqrt(1 + ((HBAR * tSi) / (2 * ELECTRON_MASS * sigmaSi ** 2)) ** 2), 10)
  })
})

describe('Crank–Nicolson solver (benchmarks and safeguards 5–7)', () => {
  const packet: GaussianPacket = { centre: 0, width: 0.6, waveNumber: 10 }

  it('rejects inputs it cannot use', () => {
    const grid = uniformGrid(0, 1, 11)
    expect(() => crankNicolson({ grid, hbarOver2m: 0, dt: 1 })).toThrow(RangeError)
    expect(() => crankNicolson({ grid, hbarOver2m: 1, dt: 1, potentialOverHbar: [0] })).toThrow(RangeError)
  })

  it('preserves the norm to below 1e-10 over a full run, even with a large time step (safeguard 5)', () => {
    const grid = uniformGrid(-20, 40, 2001)
    const psi = gaussianOnGrid(grid, packet)
    const start = arraysNorm(grid, psi)
    crankNicolson({ grid, hbarOver2m: D, dt: 0.05 }).step(psi, 400)
    expect(Math.abs(arraysNorm(grid, psi) / start - 1)).toBeLessThan(NORM_DRIFT_TOLERANCE)
  })

  it('reproduces the exact free Gaussian at the experiment’s resolution, at its highest energy (5 eV) and narrowest packet (0.5 nm)', () => {
    // The experiment uses Δx = 0.01 nm and Δt = 0.005 fs. Spatial dispersion dominates the error: the discrete
    // group velocity is sin(kΔx)/Δx, so the spread is low by about 1 − cos(kΔx) ≈ 0.7% at 5 eV (k ≈ 11.5 nm⁻¹). A 0.5 nm packet's
    // momentum spread (1/2σ₀ = 1 nm⁻¹) keeps its significant components below 14 nm⁻¹; narrower packets would need a finer grid.
    const fast: GaussianPacket = { centre: 0, width: 0.5, waveNumber: 11.46 }
    const grid = uniformGrid(-20, 60, 8001)
    const psi = gaussianOnGrid(grid, fast)
    const steps = 3000
    const dt = 0.005
    crankNicolson({ grid, hbarOver2m: D, dt }).step(psi, steps)
    const t = steps * dt
    const { mean, spread } = arraysMoments(grid, psi)
    expect(Math.abs(mean / (2 * D * fast.waveNumber * t) - 1)).toBeLessThan(0.01)
    expect(Math.abs(spread / freeGaussianWidth(fast.width, D, t) - 1)).toBeLessThan(0.01)
    // Pointwise, compare the density the page draws: the phase at the carrier wave number drifts by about
    // DΔx²k⁴t/12 ≈ 0.1 rad over the run, which shifts Re ψ and Im ψ but not |ψ|².
    let worst = 0
    let peak = 0
    for (let k = 0; k < grid.x.length; k++) {
      const exact = freeGaussian(fast, D, grid.x[k]!, t)
      const density = exact.re ** 2 + exact.im ** 2
      peak = Math.max(peak, density)
      worst = Math.max(worst, Math.abs(psi.re[k]! ** 2 + psi.im[k]! ** 2 - density))
    }
    expect(worst / peak).toBeLessThan(0.02)
  })

  it('converges at second order when Δx and Δt are halved together (safeguard 6)', () => {
    const errorAt = (points: number, dt: number) => {
      const grid = uniformGrid(-15, 35, points)
      const psi = gaussianOnGrid(grid, packet)
      const steps = Math.round(4 / dt)
      crankNicolson({ grid, hbarOver2m: D, dt }).step(psi, steps)
      return maxError(grid, psi, (x) => freeGaussian(packet, D, x, 4))
    }
    const e1 = errorAt(1001, 0.04)
    const e2 = errorAt(2001, 0.02)
    const e3 = errorAt(4001, 0.01)
    expect(e1 / e2).toBeGreaterThan(3.3)
    expect(e2 / e3).toBeGreaterThan(3.6)
    expect(e2 / e3).toBeLessThan(4.4)
  })

  it('keeps an exact box eigenstate’s density unchanged (a box is the grid with hard walls)', () => {
    const L = 2
    const grid = uniformGrid(0, L, 801)
    for (const n of [1, 3]) {
      const psi = { re: Float64Array.from(grid.x, (x) => boxState(n, L, x)), im: new Float64Array(grid.x.length) }
      const before = Array.from(psi.re, (v) => v * v)
      crankNicolson({ grid, hbarOver2m: D, dt: 0.01 }).step(psi, 500)
      let worst = 0
      for (let k = 0; k < before.length; k++) worst = Math.max(worst, Math.abs(psi.re[k]! ** 2 + psi.im[k]! ** 2 - before[k]!))
      // Discretisation leaves a small mismatch between the exact and the discrete eigenstate.
      expect(worst, `n = ${n}`).toBeLessThan(2e-3)
    }
  })

  it('gives box energies that approach the exact Eₙ = n²h²/8mL² at second order as the grid is refined', () => {
    // One step multiplies an eigenstate by e^{−iθ}, θ = 2 atan(EΔt/2ħ): read E back from the phase.
    const L = 1
    const exact = joulesToElectronvolts(boxEnergy(2, L * 1e-9, ELECTRON_MASS))
    const energyAt = (points: number, dt: number) => {
      const grid = uniformGrid(0, L, points)
      const psi = { re: Float64Array.from(grid.x, (x) => boxState(2, L, x)), im: new Float64Array(points) }
      crankNicolson({ grid, hbarOver2m: D, dt }).step(psi, 1)
      const k = Math.round(points / 4)
      const theta = -Math.atan2(psi.im[k]!, psi.re[k]!)
      return (2 * Math.tan(theta / 2)) / dt / EV_OVER_HBAR_PER_FS
    }
    const e1 = Math.abs(energyAt(101, 0.002) - exact)
    const e2 = Math.abs(energyAt(201, 0.001) - exact)
    expect(Math.abs(energyAt(401, 0.0005) - exact) / exact).toBeLessThan(1e-4)
    expect(e1 / e2).toBeGreaterThan(3.5)
  })

  it('reports how much of the packet is near the grid’s edges, so a run can stop before the walls reflect it', () => {
    const grid = uniformGrid(-20, 20, 801)
    const psi = gaussianOnGrid(grid, { centre: 0, width: 1, waveNumber: 0 })
    expect(probabilityNearEdges(grid, psi, 5)).toBeLessThan(1e-20)
    const edge = gaussianOnGrid(grid, { centre: 17, width: 1, waveNumber: 0 })
    expect(probabilityNearEdges(grid, edge, 5)).toBeGreaterThan(0.4)
  })
})
