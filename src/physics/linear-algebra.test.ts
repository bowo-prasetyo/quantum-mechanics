import { describe, expect, it } from 'vitest'
import { I, ONE, ZERO, abs, approxEqual, complex, conj, phase, scale, type Complex } from './complex'
import {
  adjoint, apply, compose, expectation, identity, inner, isHermitian, isNormalized, isOrthonormal, isUnitary, maxDifference, norm, normalize, type Ket, type Operator,
} from './linear-algebra'
import { CLOSED_FORM_TOLERANCE } from './tolerances'

const c = complex
const MINUS_I = c(0, -1)
const PAULI_X: Operator = [[ZERO, ONE], [ONE, ZERO]]
const PAULI_Y: Operator = [[ZERO, MINUS_I], [I, ZERO]]
const PAULI_Z: Operator = [[ONE, ZERO], [ZERO, c(-1)]]

/** A rotation about y by θ: a real orthogonal matrix, so unitary. */
const rotationY = (theta: number): Operator => [
  [c(Math.cos(theta / 2)), c(-Math.sin(theta / 2))],
  [c(Math.sin(theta / 2)), c(Math.cos(theta / 2))],
]

describe('inner products', () => {
  const a: Ket = [c(1, 2), c(0, -1)]
  const b: Ket = [c(3), c(1, 1)]

  it('is conjugate-symmetric: ⟨a|b⟩ = ⟨b|a⟩*', () => {
    expect(approxEqual(inner(a, b), conj(inner(b, a)), 1e-15)).toBe(true)
  })

  it('is antilinear in its first argument', () => {
    const k = c(0, 2)
    const ka = a.map((x) => ({ re: k.re * x.re - k.im * x.im, im: k.re * x.im + k.im * x.re }))
    const expected = inner(a, b)
    const got = inner(ka, b)
    // ⟨ka|b⟩ = k* ⟨a|b⟩
    expect(approxEqual(got, { re: k.re * expected.re + k.im * expected.im, im: k.re * expected.im - k.im * expected.re }, 1e-14)).toBe(true)
  })

  it('gives a real, positive ⟨ψ|ψ⟩ = ‖ψ‖²', () => {
    const self = inner(a, a)
    expect(self.im).toBe(0)
    expect(self.re).toBeCloseTo(norm(a) ** 2, 14)
  })

  it('rejects vectors of different dimension', () => {
    expect(() => inner(a, [c(1)])).toThrow(RangeError)
  })
})

describe('state normalisation (safeguard 2)', () => {
  it('normalises any non-zero vector', () => {
    const psi = normalize([c(3), c(0, 4)])
    expect(isNormalized(psi)).toBe(true)
    expect(Math.abs(norm(psi) - 1)).toBeLessThanOrEqual(CLOSED_FORM_TOLERANCE)
  })

  it('rejects the zero vector, which is not a physical state', () => {
    expect(() => normalize([ZERO, ZERO])).toThrow(RangeError)
  })

  it('leaves the state unchanged up to rounding when already normalised', () => {
    const psi: Ket = [c(Math.SQRT1_2), c(0, Math.SQRT1_2)]
    const again = normalize(psi)
    for (let k = 0; k < psi.length; k++) expect(abs({ re: again[k]!.re - psi[k]!.re, im: again[k]!.im - psi[k]!.im })).toBeLessThan(1e-15)
  })
})

describe('Hermitian observables (safeguard 3)', () => {
  it('recognises the Pauli matrices as Hermitian', () => {
    for (const sigma of [PAULI_X, PAULI_Y, PAULI_Z]) expect(isHermitian(sigma)).toBe(true)
  })

  it('rejects a non-Hermitian matrix', () => {
    expect(isHermitian([[ZERO, ONE], [ZERO, ZERO]])).toBe(false)
    expect(isHermitian([[I, ZERO], [ZERO, ONE]])).toBe(false)
  })

  it('satisfies the Pauli algebra σₓσᵧ = iσ_z and σ² = 1', () => {
    expect(maxDifference(compose(PAULI_X, PAULI_Y), PAULI_Z.map((row) => row.map((z) => ({ re: -z.im, im: z.re }))))).toBeLessThan(1e-15)
    for (const sigma of [PAULI_X, PAULI_Y, PAULI_Z]) expect(maxDifference(compose(sigma, sigma), identity(2))).toBeLessThan(1e-15)
  })

  it('gives real expectation values: ⟨σ_z⟩ = cos θ for a spin tilted by θ', () => {
    for (const theta of [0, 0.4, Math.PI / 3, Math.PI / 2, 2.8]) {
      const psi: Ket = [c(Math.cos(theta / 2)), c(Math.sin(theta / 2))]
      expect(expectation(PAULI_Z, psi)).toBeCloseTo(Math.cos(theta), 14)
      expect(expectation(PAULI_X, psi)).toBeCloseTo(Math.sin(theta), 14)
    }
  })

  it('refuses an expectation value for a non-Hermitian operator or an unnormalised state', () => {
    expect(() => expectation([[ZERO, ONE], [ZERO, ZERO]], [ONE, ZERO])).toThrow(RangeError)
    expect(() => expectation(PAULI_Z, [ONE, ONE])).toThrow(RangeError)
  })

  it('has orthonormal eigenvectors for σₓ, with eigenvalues ±1', () => {
    const plus: Ket = [c(Math.SQRT1_2), c(Math.SQRT1_2)]
    const minus: Ket = [c(Math.SQRT1_2), c(-Math.SQRT1_2)]
    expect(isOrthonormal([plus, minus])).toBe(true)
    const check = (v: Ket, lambda: number) => apply(PAULI_X, v).forEach((x, k) => expect(approxEqual(x, scale(v[k]!, lambda), 1e-15)).toBe(true))
    check(plus, 1)
    check(minus, -1)
  })
})

describe('unitary evolution (safeguard 5)', () => {
  const phaseGate: Operator = [[ONE, ZERO], [ZERO, phase(0.7)]]

  it('recognises rotations and phase shifts as unitary, and a non-unitary matrix as not', () => {
    expect(isUnitary(rotationY(1.1))).toBe(true)
    expect(isUnitary(phaseGate)).toBe(true)
    expect(isUnitary([[ONE, ONE], [ZERO, ONE]])).toBe(false)
  })

  it('preserves norms and inner products', () => {
    const a: Ket = normalize([c(1, 2), c(-0.5, 0.3)])
    const b: Ket = normalize([c(0.2), c(1, -1)])
    const u = compose(rotationY(0.9), phaseGate)
    expect(Math.abs(norm(apply(u, a)) - 1)).toBeLessThanOrEqual(CLOSED_FORM_TOLERANCE)
    expect(approxEqual(inner(apply(u, a), apply(u, b)), inner(a, b), CLOSED_FORM_TOLERANCE)).toBe(true)
  })

  it('has U† as its inverse', () => {
    const u = rotationY(2.3)
    expect(maxDifference(compose(adjoint(u), u), identity(2))).toBeLessThan(1e-15)
  })
})

describe('input domains', () => {
  it('rejects non-square operators and mismatched dimensions', () => {
    const notSquare = [[ONE, ZERO]] as unknown as Operator
    expect(() => apply(notSquare, [ONE, ZERO])).toThrow(RangeError)
    expect(() => apply(PAULI_X, [ONE])).toThrow(RangeError)
    expect(() => compose(PAULI_X, identity(3))).toThrow(RangeError)
    expect(() => identity(0)).toThrow(RangeError)
  })

  it('reports a basis that is not orthonormal', () => {
    const notOrthogonal: Ket[] = [[ONE, ZERO], normalize([ONE, ONE] as Complex[])]
    expect(isOrthonormal(notOrthogonal)).toBe(false)
  })
})
