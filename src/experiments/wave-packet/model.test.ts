import { describe, expect, it } from 'vitest'
import { NORM_DRIFT_TOLERANCE, gaussianOnGrid } from '@/physics'
import { DURATION, ENERGY, GRID, MIN_POINTS_PER_WAVELENGTH, STEPS, WIDTH, edgeProbability, exactWidth, groupSpeed, norm, pointsPerWavelength, runOf, startEvolution, waveNumber } from './model'

describe('wave-packet page model', () => {
  it('converts energy to wave number and speed: 2 eV moves at √(2E/m) = 0.839 nm/fs', () => {
    expect(groupSpeed(2)).toBeCloseTo(0.83876, 4)
    expect(waveNumber(0)).toBe(0)
    expect(() => waveNumber(-1)).toThrow(RangeError)
  })

  it('resolves every packet the sliders allow with enough grid points per wavelength (dispersion domain rule)', () => {
    expect(pointsPerWavelength(ENERGY.max, WIDTH.min)).toBeGreaterThanOrEqual(MIN_POINTS_PER_WAVELENGTH)
  })

  it('matches the exact free packet at the hardest setting (5 eV, 0.5 nm), conserves probability and stays clear of the grid’s edges', () => {
    const evolution = startEvolution(ENERGY.max, WIDTH.min)
    const start = norm(evolution.psi)
    while (evolution.advance(500));
    expect(evolution.steps).toBe(STEPS)
    expect(evolution.stoppedAtEdge).toBe(false)
    const run = runOf(evolution)
    expect(run.duration).toBeCloseTo(DURATION, 9)
    expect(Math.abs(run.endSpread / exactWidth(WIDTH.min, DURATION) - 1)).toBeLessThan(0.01)
    expect(Math.abs((run.endMean - run.startMean) / DURATION / groupSpeed(ENERGY.max) - 1)).toBeLessThan(0.01)
    expect(Math.abs(norm(evolution.psi) / start - 1)).toBeLessThan(NORM_DRIFT_TOLERANCE)
    expect(edgeProbability(evolution.psi)).toBeLessThan(1e-8)
  })

  it('stays clear of the left edge for a packet at rest that spreads the most (0 eV, 0.5 nm)', () => {
    const evolution = startEvolution(0, WIDTH.min)
    while (evolution.advance(1000));
    expect(evolution.stoppedAtEdge).toBe(false)
    expect(Math.abs(runOf(evolution).endSpread / exactWidth(WIDTH.min, DURATION) - 1)).toBeLessThan(0.01)
  })

  it('stops a run and says so when probability reaches the grid’s edges', () => {
    const evolution = startEvolution(ENERGY.max, WIDTH.min)
    // Replace the packet by one already close to the right edge and moving towards it.
    const near = gaussianOnGrid(GRID, { centre: 35, width: 0.5, waveNumber: waveNumber(ENERGY.max) })
    evolution.psi.re.set(near.re)
    evolution.psi.im.set(near.im)
    while (evolution.advance(500));
    expect(evolution.stoppedAtEdge).toBe(true)
    expect(evolution.finished).toBe(true)
    expect(evolution.steps).toBeLessThan(STEPS)
  })
})
