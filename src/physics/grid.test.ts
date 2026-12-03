import { describe, expect, it } from 'vitest'
import { complex, phase, scale } from './complex'
import {
  expectedPosition, integrate, isNormalizedOnGrid, normSquared, normalizeOnGrid, positionSpread, probabilityBetween, sampleOnGrid, uniformGrid,
} from './grid'
import { CLOSED_FORM_TOLERANCE } from './tolerances'

/** A Gaussian packet with |ψ|² of mean x₀ and standard deviation σ, carrying momentum ħk. */
const gaussian = (x0: number, sigma: number, k: number) => (x: number) =>
  scale(phase(k * x), Math.exp(-((x - x0) ** 2) / (4 * sigma * sigma)))

describe('grids', () => {
  it('spaces points evenly from min to max', () => {
    const grid = uniformGrid(-1, 1, 5)
    expect(grid.x).toEqual([-1, -0.5, 0, 0.5, 1])
    expect(grid.dx).toBe(0.5)
  })

  it('rejects grids that cannot integrate', () => {
    expect(() => uniformGrid(1, 1, 10)).toThrow(RangeError)
    expect(() => uniformGrid(0, 1, 2)).toThrow(RangeError)
    expect(() => uniformGrid(0, Number.NaN, 10)).toThrow(RangeError)
  })

  it('integrates by the trapezoid rule with second-order convergence', () => {
    // ∫₀^π sin x dx = 2; halving dx should cut the error by about four.
    const error = (n: number) => {
      const grid = uniformGrid(0, Math.PI, n)
      return Math.abs(integrate(grid, grid.x.map(Math.sin)) - 2)
    }
    const ratio = error(101) / error(201)
    expect(ratio).toBeGreaterThan(3.9)
    expect(ratio).toBeLessThan(4.1)
  })
})

describe('wave functions on a grid (safeguards 1 and 2)', () => {
  const grid = uniformGrid(-20, 20, 4001)
  const psi = normalizeOnGrid(grid, sampleOnGrid(grid, gaussian(1.5, 2, 3)))

  it('normalises so that ∫|ψ|² dx = 1', () => {
    expect(isNormalizedOnGrid(grid, psi)).toBe(true)
    expect(Math.abs(normSquared(grid, psi) - 1)).toBeLessThanOrEqual(CLOSED_FORM_TOLERANCE)
  })

  it('gives the Gaussian’s exact mean and spread: ⟨x⟩ = x₀, σₓ = σ', () => {
    expect(expectedPosition(grid, psi)).toBeCloseTo(1.5, 10)
    expect(positionSpread(grid, psi)).toBeCloseTo(2, 10)
  })

  it('is unaffected by a global phase', () => {
    const shifted = psi.map((c) => {
      const p = phase(0.9)
      return { re: c.re * p.re - c.im * p.im, im: c.re * p.im + c.im * p.re }
    })
    expect(expectedPosition(grid, shifted)).toBeCloseTo(expectedPosition(grid, psi), 13)
  })

  it('gives the normal-distribution probability within one σ of the mean', () => {
    // erf(1/√2) = 0.6826894921; the interval ends fall inside grid cells, interpolated linearly (error ~dx²).
    expect(probabilityBetween(grid, psi, 1.5 - 2, 1.5 + 2)).toBeCloseTo(0.682689492, 5)
    expect(probabilityBetween(grid, psi, -100, 100)).toBeCloseTo(1, 12)
    expect(probabilityBetween(grid, psi, 3, 3)).toBe(0)
  })

  it('adds up: the probabilities of adjacent intervals sum to the whole', () => {
    const left = probabilityBetween(grid, psi, -20, 0.37)
    const right = probabilityBetween(grid, psi, 0.37, 20)
    expect(left + right).toBeCloseTo(1, 12)
  })

  it('rejects a wave function that is zero everywhere, and one off the grid', () => {
    expect(() => normalizeOnGrid(grid, grid.x.map(() => complex(0)))).toThrow(RangeError)
    expect(() => normSquared(grid, [complex(1)])).toThrow(RangeError)
    expect(() => probabilityBetween(grid, psi, 2, 1)).toThrow(RangeError)
  })
})
