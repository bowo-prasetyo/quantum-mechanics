import { describe, expect, it } from 'vitest'
import { integrate, uniformGrid } from '@/physics'
import {
  COHERENT_DISPLACEMENT, HBAR2_OVER_M_EV_NM2, LEVELS, STATE_CHOICES, STIFFNESS, beyondTurningPoints, density, lengthScale, levelEnergy, meanEnergy, meanPosition, period,
  potential, quantum, readStateChoice, turningPoint,
} from './model'

const STIFFNESSES = Array.from({ length: (STIFFNESS.max - STIFFNESS.min) / STIFFNESS.step + 1 }, (_, i) => STIFFNESS.min + i * STIFFNESS.step)
// The page’s plot spans ±4 nm; the integration grid reaches further to check what the plot leaves out.
const GRID = uniformGrid(-8, 8, 3201)

describe('the harmonic-oscillator page’s model', () => {
  it('uses ħ²/m for an electron, about 0.0762 eV nm², so that k = 1 eV/nm² gives ħω ≈ 0.276 eV and a period of about 15 fs', () => {
    expect(HBAR2_OVER_M_EV_NM2).toBeCloseTo(197.327 ** 2 / 510_998.95, 6)
    expect(quantum(1)).toBeCloseTo(0.276, 3)
    expect(quantum(4) / quantum(1)).toBeCloseTo(2, 12)
    expect(period(1)).toBeCloseTo(4.135_667 / quantum(1), 4)
    // ħω = ħ²/(m x₀²): the length and the energy scales agree.
    for (const k of STIFFNESSES) expect(HBAR2_OVER_M_EV_NM2 / lengthScale(k) ** 2).toBeCloseTo(quantum(k), 12)
  })

  it('gives equally spaced levels starting at half a step, and turning points where ½kx² = Eₙ', () => {
    for (const k of STIFFNESSES) {
      for (const n of LEVELS) {
        expect(levelEnergy(n, k)).toBeCloseTo((n + 0.5) * quantum(k), 12)
        expect(potential(k, turningPoint(n, k))).toBeCloseTo(levelEnergy(n, k), 12)
      }
    }
    expect(meanEnergy('mix', 1)).toBeCloseTo(quantum(1), 12)
    expect(meanEnergy('coherent', 1)).toBeCloseTo((0.5 + COHERENT_DISPLACEMENT ** 2 / 2) * quantum(1), 12)
  })

  it('normalises every density in nm, with all but 10⁻⁴ of it inside the ±4 nm the page shows, at every stiffness and time', () => {
    for (const k of STIFFNESSES) {
      for (const choice of STATE_CHOICES) {
        for (const t of [0, period(k) / 3, period(k) / 2]) {
          const d = GRID.x.map((x) => density(choice, k, x, t))
          expect(integrate(GRID, d), `${choice} at k = ${k}`).toBeCloseTo(1, 8)
          expect(integrate(GRID, d.map((v, i) => (Math.abs(GRID.x[i]!) <= 4 ? v : 0)))).toBeGreaterThan(1 - 1e-4)
        }
      }
    }
  })

  it('keeps single states still, swings the superposition and the coherent state with the classical period, and returns them after one', () => {
    const k = 1
    expect(meanPosition(2, k, 3.3)).toBe(0)
    expect(density(3, k, 0.4, 0)).toBeCloseTo(density(3, k, 0.4, 5.1), 12)
    expect(meanPosition('coherent', k, 0)).toBeCloseTo(COHERENT_DISPLACEMENT * lengthScale(k), 12)
    expect(meanPosition('coherent', k, period(k) / 2)).toBeCloseTo(-COHERENT_DISPLACEMENT * lengthScale(k), 12)
    expect(meanPosition('mix', k, period(k) / 2)).toBeCloseTo(-meanPosition('mix', k, 0), 12)
    for (const choice of ['mix', 'coherent'] as const) expect(density(choice, k, 0.3, period(k))).toBeCloseTo(density(choice, k, 0.3, 0), 10)
    // ⟨x⟩ from the density agrees with the closed form.
    const t = period(k) / 5
    const d = GRID.x.map((x) => density('coherent', k, x, t) * x)
    expect(integrate(GRID, d)).toBeCloseTo(meanPosition('coherent', k, t), 8)
  })

  it('finds the ground state beyond its turning points about 16 % of the time, and reads state choices from links', () => {
    expect(beyondTurningPoints(0)).toBeCloseTo(0.1573, 4)
    expect(readStateChoice('3')).toBe(3)
    expect(readStateChoice('coherent')).toBe('coherent')
    expect(readStateChoice('6')).toBeNull()
    expect(readStateChoice(undefined)).toBeNull()
  })
})
