/**
 * Finite-dimensional state vectors and operators: kets as arrays of complex
 * amplitudes, operators as dense square matrices. Sizes here are small (a
 * spin, a few levels); grids for wave functions live in grid.ts.
 *
 * Convention: the inner product ⟨a|b⟩ is antilinear in its first argument.
 */

import { CLOSED_FORM_TOLERANCE } from './tolerances'
import { ZERO, ONE, abs, abs2, add, approxEqual, conj, mul, scale, sub, type Complex } from './complex'

export type Ket = readonly Complex[]
export type Operator = readonly (readonly Complex[])[]

function assertSameLength(a: Ket, b: Ket): void {
  if (a.length !== b.length) throw new RangeError(`Vectors of different dimension (${a.length} and ${b.length}).`)
}

function assertSquare(m: Operator): number {
  const n = m.length
  if (n === 0 || m.some((row) => row.length !== n)) throw new RangeError('An operator must be a non-empty square matrix.')
  return n
}

/** ⟨a|b⟩. */
export function inner(a: Ket, b: Ket): Complex {
  assertSameLength(a, b)
  let sum = ZERO
  for (let k = 0; k < a.length; k++) sum = add(sum, mul(conj(a[k]!), b[k]!))
  return sum
}

/** ‖ψ‖ = √⟨ψ|ψ⟩. */
export function norm(psi: Ket): number {
  return Math.sqrt(psi.reduce((s, c) => s + abs2(c), 0))
}

/** ψ/‖ψ‖. Rejects the zero vector, which describes no physical state. */
export function normalize(psi: Ket): Ket {
  const n = norm(psi)
  if (!(n > 0) || !Number.isFinite(n)) throw new RangeError('The zero vector cannot be normalised: it is not a physical state.')
  return psi.map((c) => scale(c, 1 / n))
}

export function isNormalized(psi: Ket, tolerance = CLOSED_FORM_TOLERANCE): boolean {
  return Math.abs(norm(psi) - 1) <= tolerance
}

/** Â|ψ⟩. */
export function apply(op: Operator, psi: Ket): Ket {
  const n = assertSquare(op)
  if (psi.length !== n) throw new RangeError(`Operator of dimension ${n} applied to a vector of dimension ${psi.length}.`)
  return op.map((row) => row.reduce((s, c, k) => add(s, mul(c, psi[k]!)), ZERO))
}

/** ÂB̂. */
export function compose(a: Operator, b: Operator): Operator {
  const n = assertSquare(a)
  if (assertSquare(b) !== n) throw new RangeError('Operators of different dimension.')
  return a.map((_, i) => b.map((__, j) => a[i]!.reduce((s, c, k) => add(s, mul(c, b[k]![j]!)), ZERO)))
}

/** Â†, the conjugate transpose. */
export function adjoint(op: Operator): Operator {
  const n = assertSquare(op)
  return Array.from({ length: n }, (_, i) => Array.from({ length: n }, (__, j) => conj(op[j]![i]!)))
}

export function identity(n: number): Operator {
  if (!Number.isInteger(n) || n < 1) throw new RangeError('The identity needs a positive integer dimension.')
  return Array.from({ length: n }, (_, i) => Array.from({ length: n }, (__, j) => (i === j ? ONE : ZERO)))
}

/** Largest entry of |A − B|, a simple matrix distance for checks. */
export function maxDifference(a: Operator, b: Operator): number {
  const n = assertSquare(a)
  if (assertSquare(b) !== n) throw new RangeError('Operators of different dimension.')
  let max = 0
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) max = Math.max(max, abs(sub(a[i]![j]!, b[i]![j]!)))
  return max
}

/** Â = Â† within tolerance (safeguard 3: observables are Hermitian). */
export function isHermitian(op: Operator, tolerance = CLOSED_FORM_TOLERANCE): boolean {
  return maxDifference(op, adjoint(op)) <= tolerance
}

/** Û†Û = 1 within tolerance (safeguard 5: closed-system evolution is unitary). */
export function isUnitary(op: Operator, tolerance = CLOSED_FORM_TOLERANCE): boolean {
  return maxDifference(compose(adjoint(op), op), identity(op.length)) <= tolerance
}

/** ⟨ψ|Â|ψ⟩ for a Hermitian Â and a normalised ψ. Real by construction; the imaginary residue is checked. */
export function expectation(op: Operator, psi: Ket, tolerance = CLOSED_FORM_TOLERANCE): number {
  if (!isHermitian(op, tolerance)) throw new RangeError('An expectation value needs a Hermitian observable.')
  if (!isNormalized(psi, tolerance)) throw new RangeError('An expectation value needs a normalised state.')
  const value = inner(psi, apply(op, psi))
  if (Math.abs(value.im) > tolerance * Math.max(1, Math.abs(value.re))) throw new Error('A Hermitian expectation value came out complex: numerical error.')
  return value.re
}

/** True when the kets are pairwise orthogonal and each normalised. */
export function isOrthonormal(basis: readonly Ket[], tolerance = CLOSED_FORM_TOLERANCE): boolean {
  for (let i = 0; i < basis.length; i++) {
    for (let j = i; j < basis.length; j++) {
      const expected = i === j ? ONE : ZERO
      if (!approxEqual(inner(basis[i]!, basis[j]!), expected, tolerance)) return false
    }
  }
  return true
}
