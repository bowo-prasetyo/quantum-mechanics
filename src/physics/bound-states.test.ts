import { describe, expect, it } from 'vitest'
import { abs2 } from './complex'
import { ELECTRON_MASS, PLANCK, joulesToElectronvolts } from './constants'
import { integrate, uniformGrid } from './grid'
import {
  boxEnergy, boxNodes, boxOscillationPeriod, boxState, boxSuperpositionAt, boxSuperpositionMeanPosition,
} from './bound-states'

const L = 1e-9
const m = ELECTRON_MASS
const grid = uniformGrid(0, L, 4001)

describe('particle in a box (benchmarks from the validation policy)', () => {
  it('has energies n²h²/(8mL²): 0.376 eV for an electron in a 1 nm box', () => {
    expect(joulesToElectronvolts(boxEnergy(1, L, m))).toBeCloseTo(0.37603, 4)
    for (const n of [2, 3, 7]) expect(boxEnergy(n, L, m) / boxEnergy(1, L, m)).toBeCloseTo(n * n, 12)
    expect(boxEnergy(1, L / 2, m) / boxEnergy(1, L, m)).toBeCloseTo(4, 12)
    expect(boxEnergy(1, L, m)).toBeCloseTo((PLANCK ** 2) / (8 * m * L * L), 40)
  })

  it('rejects quantum numbers and widths outside the model', () => {
    expect(() => boxEnergy(0, L, m)).toThrow(RangeError)
    expect(() => boxEnergy(1.5, L, m)).toThrow(RangeError)
    expect(() => boxEnergy(1, -L, m)).toThrow(RangeError)
  })

  it('has orthonormal states that vanish at the walls (safeguards 2 and 7)', () => {
    for (const a of [1, 2, 3, 4]) {
      expect(boxState(a, L, 0)).toBe(0)
      expect(boxState(a, L, L)).toBe(0)
      for (const b of [1, 2, 3, 4]) {
        const overlap = integrate(grid, grid.x.map((x) => boxState(a, L, x) * boxState(b, L, x)))
        expect(overlap, `⟨${a}|${b}⟩`).toBeCloseTo(a === b ? 1 : 0, 6)
      }
    }
  })

  it('has n − 1 interior nodes, where the state changes sign', () => {
    for (const n of [1, 2, 3, 5]) {
      const nodes = boxNodes(n, L)
      expect(nodes).toHaveLength(n - 1)
      let changes = 0
      for (let k = 1; k < grid.x.length - 2; k++) if (Math.sign(boxState(n, L, grid.x[k]!)) !== Math.sign(boxState(n, L, grid.x[k + 1]!))) changes++
      expect(changes).toBe(n - 1)
      for (const node of nodes) expect(Math.abs(boxState(n, L, node))).toBeLessThan(1e-3)
    }
  })

  it('has ⟨x⟩ = L/2 in every stationary state', () => {
    for (const n of [1, 2, 5]) expect(integrate(grid, grid.x.map((x) => x * boxState(n, L, x) ** 2)) / L).toBeCloseTo(0.5, 8)
  })

  it('keeps a stationary state’s density constant in time', () => {
    const s = { levels: [2, 3] as [number, number], firstWeight: 1, relativePhase: 0 }
    for (const t of [0, 1e-16, 3.7e-15]) for (const x of [0.2e-9, 0.55e-9]) expect(abs2(boxSuperpositionAt(s, L, m, x, t))).toBeCloseTo(boxState(2, L, x) ** 2, 0)
  })

  it('makes a two-state superposition oscillate with period h/(E₂ − E₁), and returns after one period', () => {
    const s = { levels: [1, 2] as [number, number], firstWeight: 0.5, relativePhase: 0 }
    const T = boxOscillationPeriod([1, 2], L, m)
    expect(T).toBeCloseTo(PLANCK / (3 * boxEnergy(1, L, m)), 30)
    const density = (t: number) => grid.x.map((x) => abs2(boxSuperpositionAt(s, L, m, x, t)))
    const start = density(0)
    const after = density(T)
    const half = density(T / 2)
    expect(Math.max(...start.map((v, k) => Math.abs(v - after[k]!))) * L).toBeLessThan(1e-9)
    expect(Math.max(...start.map((v, k) => Math.abs(v - half[k]!))) * L).toBeGreaterThan(0.5)
    // It stays normalised at every time (safeguard 2).
    for (const t of [0, T / 3, T / 2]) expect(integrate(grid, density(t))).toBeCloseTo(1, 6)
  })

  it('gives ⟨x⟩(t) equal to the numerical integral of x|Ψ|², and zero interference term for levels of equal parity', () => {
    const s = { levels: [1, 2] as [number, number], firstWeight: 0.3, relativePhase: 0.7 }
    for (const t of [0, 1.1e-15, 4e-15]) {
      const numeric = integrate(grid, grid.x.map((x) => x * abs2(boxSuperpositionAt(s, L, m, x, t))))
      expect(boxSuperpositionMeanPosition(s, L, m, t) / L).toBeCloseTo(numeric / L, 6)
    }
    expect(boxSuperpositionMeanPosition({ levels: [1, 3], firstWeight: 0.5, relativePhase: 0 }, L, m, 2e-15)).toBeCloseTo(L / 2, 20)
  })
})
