import { describe, expect, it } from 'vitest'
import {
  BARRIER_WIDTH, ENERGY, GRID, HEIGHT, MAX_STEPS, MIN_POINTS_PER_WAVELENGTH, barrierNodes, exactPacketTransmission, planeWaveTransmission,
  pointsPerWavelength, runOf, startEvolution, DX,
} from './model'
import { SETTINGS } from './predictions'

function finish(energy: number, height: number, width: number) {
  const evolution = startEvolution(energy, height, width)
  while (evolution.advance(2000));
  return { evolution, run: runOf(evolution) }
}

const relative = (a: number, b: number) => Math.abs(a / b - 1)

describe('tunnelling model: domain rules', () => {
  it('resolves the highest energy with enough grid points per wavelength', () => {
    expect(pointsPerWavelength(ENERGY.max)).toBeGreaterThanOrEqual(MIN_POINTS_PER_WAVELENGTH)
  })

  it('puts every slider width on a whole number of grid cells, starting at x = 0', () => {
    expect(GRID.x[barrierNodes(0.3).first]).toBeCloseTo(0, 12)
    for (let a = BARRIER_WIDTH.min; a <= BARRIER_WIDTH.max + 1e-9; a += BARRIER_WIDTH.step) {
      expect(barrierNodes(a).count * DX).toBeCloseTo(a, 9)
    }
  })

  it('keeps the sliders’ height within the plotted energy scale', () => {
    expect(HEIGHT.max).toBeLessThanOrEqual(4.5)
  })
})

describe('tunnelling model against the exact transmission', () => {
  // Measured: within 0.3 % at every prediction setting (docs/science/SCIENTIFIC_VALIDATION.md).
  it.each([
    [SETTINGS.below, SETTINGS.thin],
    [SETTINGS.below, SETTINGS.thick],
    [SETTINGS.higher, SETTINGS.thin],
    [SETTINGS.above, SETTINGS.thin],
    [SETTINGS.above, SETTINGS.thick],
  ])('agrees within 1 %% at the prediction setting %o, a = %s nm, conserving probability', ({ energy, height }, width) => {
    const { evolution, run } = finish(energy, height, width)
    expect(run.complete).toBe(true)
    expect(evolution.stoppedAtEdge).toBe(false)
    expect(relative(run.transmitted, exactPacketTransmission(energy, height, width))).toBeLessThan(0.01)
    expect(Math.abs(run.transmitted + run.reflected - 1)).toBeLessThan(1e-6)
    expect(Math.abs(evolution.latest.total - 1)).toBeLessThan(1e-9)
  })

  // A sweep of all 880 slider settings measured at most 1.75 %, at 2.75 eV against 3 eV and 1 nm. Near E = V₀ a wide
  // barrier's transmission changes fastest with energy, and the grid gives each wave slightly less energy than the
  // continuum (a fraction of about (kΔx)²/12). These are that worst case and the sliders' extremes; the page promises 2 %.
  it.each([
    [2.75, 3, 1],
    [0.5, 4, 1],
    [3, 4, 1],
    [0.5, 4, 0.1],
  ])('agrees within 2 %% at the hard setting E = %s eV, V₀ = %s eV, a = %s nm, finishing in time', (energy, height, width) => {
    const { evolution, run } = finish(energy, height, width)
    expect(run.complete).toBe(true)
    expect(evolution.steps).toBeLessThan(MAX_STEPS)
    expect(relative(run.transmitted, exactPacketTransmission(energy, height, width))).toBeLessThan(0.02)
  })

  it('passes everything with no barrier', () => {
    const { run } = finish(1, 0, 0.3)
    expect(run.complete).toBe(true)
    expect(run.transmitted).toBeGreaterThan(0.999)
  })
})

describe('the numbers the explanations quote', () => {
  const below = (a: number) => exactPacketTransmission(SETTINGS.below.energy, SETTINGS.below.height, a)
  const above = (a: number) => exactPacketTransmission(SETTINGS.above.energy, SETTINGS.above.height, a)

  it('about 17 % through, and about 19 times less at twice the width', () => {
    expect(Math.round(below(SETTINGS.thin) * 100)).toBe(17)
    expect(below(SETTINGS.thick)).toBeLessThan(0.01)
    expect(Math.round(below(SETTINGS.thin) / below(SETTINGS.thick))).toBe(19)
  })

  it('under 2 %, about 12 times less, when the barrier is twice as high', () => {
    const higher = exactPacketTransmission(SETTINGS.higher.energy, SETTINGS.higher.height, SETTINGS.thin)
    expect(higher).toBeLessThan(0.02)
    expect(Math.round(below(SETTINGS.thin) / higher)).toBe(12)
  })

  it('about a quarter reflected above the barrier, 75 % rising to about 97 %, resonance near 0.61 nm', () => {
    expect(Math.round(above(SETTINGS.thin) * 100)).toBe(75)
    expect(Math.round(above(SETTINGS.thick) * 100)).toBe(97)
    const q = Math.sqrt((SETTINGS.above.energy - SETTINGS.above.height) / 0.0380998)
    expect(Math.PI / q).toBeCloseTo(0.61, 2)
    expect(planeWaveTransmission(SETTINGS.above.energy, SETTINGS.above.height, Math.PI / q)).toBeCloseTo(1, 9)
  })
})
