import { describe, expect, it } from 'vitest'
import { I, ONE, abs, abs2, add, approxEqual, arg, complex, conj, div, fromPolar, mul, phase, scale, sub } from './complex'

const close = (a: { re: number; im: number }, re: number, im: number) => {
  expect(a.re).toBeCloseTo(re, 14)
  expect(a.im).toBeCloseTo(im, 14)
}

describe('complex arithmetic', () => {
  it('follows i² = −1', () => {
    close(mul(I, I), -1, 0)
  })

  it('adds, subtracts, scales and multiplies', () => {
    const a = complex(1, 2)
    const b = complex(3, -1)
    close(add(a, b), 4, 1)
    close(sub(a, b), -2, 3)
    close(scale(a, 2), 2, 4)
    close(mul(a, b), 5, 5)
  })

  it('divides as the inverse of multiplication', () => {
    const a = complex(1, 2)
    const b = complex(3, -1)
    close(mul(div(a, b), b), 1, 2)
    expect(() => div(a, complex(0, 0))).toThrow(RangeError)
  })

  it('has |a|² = a a*, real and non-negative', () => {
    const a = complex(-3, 4)
    expect(abs2(a)).toBe(25)
    expect(abs(a)).toBe(5)
    close(mul(a, conj(a)), 25, 0)
  })

  it('builds unit phases on the unit circle, with arg recovering the angle', () => {
    for (const theta of [0, 0.3, Math.PI / 2, 2.5, -1.2]) {
      expect(abs(phase(theta))).toBeCloseTo(1, 15)
      expect(arg(phase(theta))).toBeCloseTo(theta, 14)
    }
    close(fromPolar(2, Math.PI), -2, 0)
  })

  it('rejects non-finite parts', () => {
    expect(() => complex(Number.NaN)).toThrow(RangeError)
    expect(() => complex(1, Number.POSITIVE_INFINITY)).toThrow(RangeError)
  })

  it('compares within a tolerance', () => {
    expect(approxEqual(ONE, complex(1, 1e-13), 1e-12)).toBe(true)
    expect(approxEqual(ONE, complex(1, 1e-11), 1e-12)).toBe(false)
  })
})
