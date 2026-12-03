import { describe, expect, it } from 'vitest'
import { PLANCK, ELEMENTARY_CHARGE, integrate, uniformGrid } from '@/physics'
import {
  HEIGHT, amplitude, boundStateCount, cycleTime, density, finiteAmplitude, finiteCycleTime, finiteDensity, finiteLevelEnergy, finiteMeanPosition,
  isBound, levelEnergy, meanPosition, probabilityInWalls, readStateChoice, readWalls,
} from './model'
import { SETTINGS } from './predictions'

describe('particle-in-a-box page model (nm, fs, eV)', () => {
  it('gives 0.376 eV for the ground state of a 1 nm box, four times as much at half the width', () => {
    expect(levelEnergy(1, 1)).toBeCloseTo(0.37603, 4)
    expect(levelEnergy(1, 0.5) / levelEnergy(1, 1)).toBeCloseTo(4, 12)
  })

  it('keeps every state normalised in nm, at every time', () => {
    const grid = uniformGrid(0, 1.3, 2001)
    for (const choice of [1, 3, 'mix'] as const) for (const t of [0, 2.5, 7]) expect(integrate(grid, grid.x.map((x) => density(choice, 1.3, x, t)))).toBeCloseTo(1, 6)
  })

  it('turns a single state’s phase by one full turn in h/Eₙ, leaving its density unchanged', () => {
    const T = cycleTime(2, 1)
    expect(T).toBeCloseTo(((PLANCK / ELEMENTARY_CHARGE) / levelEnergy(2, 1)) * 1e15, 10)
    const start = amplitude(2, 1, 0.3, 0)
    const after = amplitude(2, 1, 0.3, T)
    expect(after.re).toBeCloseTo(start.re, 10)
    expect(after.im).toBeCloseTo(start.im, 10)
    expect(amplitude(2, 1, 0.3, T / 2).re).toBeCloseTo(-start.re, 10)
    expect(density(2, 1, 0.3, T / 3)).toBeCloseTo(density(2, 1, 0.3, 0), 12)
  })

  it('makes the superposition swing with period h/(E₂ − E₁), with ⟨x⟩ = L/2 − (16L/9π²) cos(ωt)', () => {
    const L = 1.2
    const T = cycleTime('mix', L)
    expect(T).toBeCloseTo(((PLANCK / ELEMENTARY_CHARGE) / (levelEnergy(2, L) - levelEnergy(1, L))) * 1e15, 10)
    for (const t of [0, T / 4, T / 2, 0.8 * T]) expect(meanPosition('mix', L, t)).toBeCloseTo(L / 2 - ((16 * L) / (9 * Math.PI ** 2)) * Math.cos((2 * Math.PI * t) / T), 10)
    expect(meanPosition(3, L, 4)).toBe(L / 2)
  })

  it('reads a state from a link, and rejects anything else', () => {
    expect(readStateChoice('3')).toBe(3)
    expect(readStateChoice('mix')).toBe('mix')
    expect(readStateChoice('6')).toBeNull()
    expect(readStateChoice('0.35')).toBeNull()
  })

  describe('with finite walls', () => {
    it('gives the energies the predictions quote, each below the infinite box’s', () => {
      expect(boundStateCount(1, 2)).toBe(3)
      const quoted = [0.229, 0.887, 1.81]
      quoted.forEach((e, i) => {
        expect(finiteLevelEnergy(i + 1, 1, 2)!.toPrecision(3)).toBe(String(e))
        expect(finiteLevelEnergy(i + 1, 1, 2)!).toBeLessThan(levelEnergy(i + 1, 1))
      })
      expect(finiteLevelEnergy(4, 1, 2)).toBeNull()
      expect([0.5, 1, 2, 5, 10].map((h) => boundStateCount(1, h))).toEqual([2, 2, 3, 4, 6])
      expect(finiteLevelEnergy(1, 1, 1e10)! / levelEnergy(1, 1)).toBeCloseTo(1, 3)
    })

    it('gives the probabilities inside the walls that the predictions quote', () => {
      expect((100 * probabilityInWalls(1, 1, 2)).toFixed(1)).toBe('2.6')
      expect(Math.round(100 * probabilityInWalls(2, 1, 2))).toBe(12)
      expect(Math.round(100 * probabilityInWalls(3, 1, 2))).toBe(43)
      expect(boundStateCount(0.2, 0.5)).toBe(1)
      expect(finiteLevelEnergy(1, 0.2, 0.5)!.toFixed(3)).toBe('0.444')
      expect(Math.round(100 * probabilityInWalls(1, 0.2, 0.5))).toBe(79)
    })

    it('keeps every state normalised in nm, tails included', () => {
      // The shallow well’s tail decays over 0.82 nm, so the grid reaches 12 nm beyond each wall.
      const grid = uniformGrid(-12, 13, 50001)
      for (const [choice, w, h] of [[1, 1, 2], [3, 1, 2], ['mix', 1, 2], [1, 0.2, 0.5]] as const) {
        for (const t of [0, 1.7]) expect(integrate(grid, grid.x.map((x) => finiteDensity(choice, w, h, x, t))), `${choice}, ${w} nm, ${h} eV`).toBeCloseTo(1, 5)
      }
    })

    it('matches the infinite box’s sign, so that switching the walls does not mirror the picture', () => {
      for (const n of [1, 2, 3, 4, 5] as const) expect(Math.sign(finiteAmplitude(n, 1, 40, 0.2, 0).re), `n = ${n}`).toBe(Math.sign(amplitude(n, 1, 0.2, 0).re))
    })

    it('swings with period h/(E₂ − E₁), starting on the left, with ⟨x⟩ matching the density', () => {
      const T = finiteCycleTime('mix', 1, 2)
      expect(T).toBeCloseTo(((PLANCK / ELEMENTARY_CHARGE) / (finiteLevelEnergy(2, 1, 2)! - finiteLevelEnergy(1, 1, 2)!)) * 1e15, 10)
      expect(T.toFixed(2)).toBe('6.28')
      const grid = uniformGrid(-4, 5, 18001)
      for (const t of [0, T / 3, T / 2]) {
        const mean = integrate(grid, grid.x.map((x) => x * finiteDensity('mix', 1, 2, x, t)))
        expect(finiteMeanPosition('mix', 1, 2, t)).toBeCloseTo(mean, 5)
      }
      expect(finiteMeanPosition('mix', 1, 2, 0)).toBeLessThan(0.5)
      expect(finiteMeanPosition(2, 1, 2, 3)).toBe(0.5)
    })

    it('knows which choices are bound, and reads the walls from a link', () => {
      expect(isBound(1, 0.2, 0.5)).toBe(true)
      expect(isBound('mix', 0.2, 0.5)).toBe(false)
      expect(isBound(3, 1, 2)).toBe(true)
      expect(isBound(4, 1, 2)).toBe(false)
      expect(readWalls('finite')).toBe('finite')
      expect(readWalls('infinite')).toBe('infinite')
      expect(readWalls('soft')).toBeNull()
    })

    it('asks for wall heights on the slider’s steps', () => {
      for (const h of [SETTINGS.height, SETTINGS.shallowHeight]) expect(Math.abs(Math.round((h - HEIGHT.min) / HEIGHT.step) * HEIGHT.step + HEIGHT.min - h)).toBeLessThan(1e-9)
    })
  })
})
