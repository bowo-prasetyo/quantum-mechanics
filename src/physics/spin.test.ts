import { describe, expect, it } from 'vitest'
import { abs2, approxEqual, complex, scale } from './complex'
import { apply, compose, expectation, identity, inner, isHermitian, isOrthonormal, isUnitary, maxDifference, type Ket, type Operator } from './linear-algebra'
import { bornProbabilities, measure } from './measurement'
import { createRandom } from './random'
import { UNPOLARISED_PROBABILITY_UP, probabilityUp, rotationY, spinBasis, spinComponent, spinDown, spinUp } from './spin'
import { CLOSED_FORM_TOLERANCE } from './tolerances'

const DEG = Math.PI / 180
/** Largest difference between the components of two kets. */
const ketDifference = (a: Ket, b: Ket) => Math.max(...a.map((z, i) => Math.hypot(z.re - b[i]!.re, z.im - b[i]!.im)))
const angles = Array.from({ length: 13 }, (_, i) => i * 15 * DEG)
const SIGMA_Z: Operator = [[complex(1), complex(0)], [complex(0), complex(-1)]]
const SIGMA_X: Operator = [[complex(0), complex(1)], [complex(1), complex(0)]]

describe('spin ½ along an axis in the x–z plane', () => {
  it('reduces to the z and x bases at 0° and 90°', () => {
    expect(spinUp(0)).toEqual([complex(1), complex(0)])
    expect(ketDifference(spinUp(Math.PI / 2), [complex(Math.SQRT1_2), complex(Math.SQRT1_2)])).toBeLessThan(CLOSED_FORM_TOLERANCE)
    expect(maxDifference(spinComponent(0), SIGMA_Z)).toBeLessThan(CLOSED_FORM_TOLERANCE)
    expect(maxDifference(spinComponent(Math.PI / 2), SIGMA_X)).toBeLessThan(CLOSED_FORM_TOLERANCE)
  })

  it('gives an orthonormal basis of eigenstates of a Hermitian σθ with eigenvalues +1 and −1, and only those', () => {
    for (const theta of angles) {
      expect(isOrthonormal(spinBasis(theta))).toBe(true)
      const sigma = spinComponent(theta)
      expect(isHermitian(sigma)).toBe(true)
      expect(maxDifference(compose(sigma, sigma), identity(2))).toBeLessThan(CLOSED_FORM_TOLERANCE)
      expect(ketDifference(apply(sigma, spinUp(theta)), spinUp(theta))).toBeLessThan(CLOSED_FORM_TOLERANCE)
      expect(ketDifference(apply(sigma, spinDown(theta)), spinDown(theta).map((a) => scale(a, -1)))).toBeLessThan(CLOSED_FORM_TOLERANCE)
    }
  })

  it('gives the Born probability cos²((θ₂ − θ₁)/2), equal to (1 + cos(θ₂ − θ₁))/2 and to the closed form', () => {
    for (const a of angles) {
      for (const b of angles) {
        const [up, down] = bornProbabilities(spinUp(a), spinBasis(b))
        expect(up! + down!).toBeCloseTo(1, 12)
        expect(up).toBeCloseTo(probabilityUp(a, b), 12)
        expect(up).toBeCloseTo((1 + Math.cos(b - a)) / 2, 12)
        // ⟨σθ₂⟩ for a spin up along θ₁ is cos(θ₂ − θ₁) = P(up) − P(down).
        expect(expectation(spinComponent(b), spinUp(a))).toBeCloseTo(up! - down!, 12)
      }
    }
    expect(probabilityUp(0, 0)).toBe(1)
    expect(probabilityUp(0, Math.PI / 2)).toBeCloseTo(0.5, 15)
    expect(probabilityUp(0, Math.PI / 3)).toBeCloseTo(0.75, 15)
    expect(probabilityUp(0, Math.PI)).toBeCloseTo(0, 15)
  })

  it('makes opposite directions in space orthogonal states: 180° in space is 90° between the kets', () => {
    for (const theta of angles) expect(abs2(inner(spinUp(theta), spinUp(theta + Math.PI)))).toBeLessThan(CLOSED_FORM_TOLERANCE)
  })

  it('rotates up along θ into up along θ + α, and gives −1 after a full turn', () => {
    for (const alpha of angles) {
      expect(isUnitary(rotationY(alpha))).toBe(true)
      expect(ketDifference(apply(rotationY(alpha), spinUp(DEG * 30)), spinUp(DEG * 30 + alpha))).toBeLessThan(CLOSED_FORM_TOLERANCE)
    }
    expect(maxDifference(rotationY(2 * Math.PI), identity(2).map((row) => row.map((a) => scale(a, -1))))).toBeLessThan(CLOSED_FORM_TOLERANCE)
    expect(maxDifference(rotationY(4 * Math.PI), identity(2))).toBeLessThan(CLOSED_FORM_TOLERANCE)
  })

  it('leaves every probability unchanged by a global phase, such as the −1 of a full turn', () => {
    const turned = apply(rotationY(2 * Math.PI), spinUp(0.4))
    for (const b of angles) expect(bornProbabilities(turned, spinBasis(b))[0]).toBeCloseTo(probabilityUp(0.4, b), 12)
    expect(approxEqual(inner(spinUp(0.4), turned), complex(-1), 1e-12)).toBe(true)
  })

  it('erases an earlier result: up along z, then up along x, gives up along z half the time', () => {
    const afterX = measure(spinUp(0), spinBasis(Math.PI / 2), createRandom(1))
    const keptUp = afterX.outcome === 0 ? afterX.after : spinUp(Math.PI / 2)
    expect(bornProbabilities(keptUp, spinBasis(0))[0]).toBeCloseTo(0.5, 12)
  })

  it('treats an unpolarised beam as equally likely up or down along every axis', () => {
    for (const b of angles) {
      const fromMixture = 0.5 * probabilityUp(0, b) + 0.5 * probabilityUp(Math.PI, b)
      expect(fromMixture).toBeCloseTo(UNPOLARISED_PROBABILITY_UP, 12)
    }
  })
})
