/**
 * Complex numbers as plain immutable records. Every quantum amplitude in the
 * engine is a Complex; functions never mutate their arguments.
 */

export interface Complex {
  readonly re: number
  readonly im: number
}

export const ZERO: Complex = Object.freeze({ re: 0, im: 0 })
export const ONE: Complex = Object.freeze({ re: 1, im: 0 })
export const I: Complex = Object.freeze({ re: 0, im: 1 })

export function complex(re: number, im = 0): Complex {
  if (!Number.isFinite(re) || !Number.isFinite(im)) throw new RangeError('A complex number needs finite real and imaginary parts.')
  return { re, im }
}

/** r e^{iθ}. */
export function fromPolar(r: number, theta: number): Complex {
  return complex(r * Math.cos(theta), r * Math.sin(theta))
}

/** e^{iθ}, a unit phase. */
export function phase(theta: number): Complex {
  return fromPolar(1, theta)
}

export function add(a: Complex, b: Complex): Complex {
  return { re: a.re + b.re, im: a.im + b.im }
}

export function sub(a: Complex, b: Complex): Complex {
  return { re: a.re - b.re, im: a.im - b.im }
}

export function mul(a: Complex, b: Complex): Complex {
  return { re: a.re * b.re - a.im * b.im, im: a.re * b.im + a.im * b.re }
}

export function scale(a: Complex, k: number): Complex {
  return { re: a.re * k, im: a.im * k }
}

export function conj(a: Complex): Complex {
  return { re: a.re, im: -a.im }
}

/** |a|², the Born-rule weight of an amplitude. */
export function abs2(a: Complex): number {
  return a.re * a.re + a.im * a.im
}

export function abs(a: Complex): number {
  return Math.hypot(a.re, a.im)
}

/** The phase angle of a, in (−π, π]. */
export function arg(a: Complex): number {
  return Math.atan2(a.im, a.re)
}

export function div(a: Complex, b: Complex): Complex {
  const d = abs2(b)
  if (d === 0) throw new RangeError('Division by a complex zero.')
  return { re: (a.re * b.re + a.im * b.im) / d, im: (a.im * b.re - a.re * b.im) / d }
}

/** True when |a − b| ≤ tolerance. */
export function approxEqual(a: Complex, b: Complex, tolerance: number): boolean {
  return abs(sub(a, b)) <= tolerance
}
