import { describe, expect, it } from 'vitest'
import { PLANCK, ELEMENTARY_CHARGE, integrate, uniformGrid } from '@/physics'
import { amplitude, cycleTime, density, levelEnergy, meanPosition, readStateChoice } from './model'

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
})
