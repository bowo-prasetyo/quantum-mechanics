import { describe, expect, it } from 'vitest'
import { MAX_SEED, createRandom, freshSeed, isSeed } from './random'
import { chiSquare, chiSquareCritical } from './statistics'

/**
 * An independent implementation of the same algorithm, written with typed
 * arrays (which wrap to 32 bits by themselves) instead of >>> 0 and Math.imul.
 * Agreement between the two guards the bit arithmetic.
 */
function reference(seed: number, count: number): number[] {
  const u = new Uint32Array(1)
  u[0] = seed
  const fill = () => {
    u[0] = u[0]! + 0x9e3779b9
    let z = BigInt(u[0]!)
    const m32 = 0xffffffffn
    z = ((z ^ (z >> 16n)) * 0x85ebca6bn) & m32
    z = ((z ^ (z >> 13n)) * 0xc2b2ae35n) & m32
    return Number((z ^ (z >> 16n)) & m32)
  }
  const s = new Uint32Array([fill(), fill(), fill(), fill()])
  const rotl = (x: number, k: number) => {
    const r = new Uint32Array(1)
    r[0] = (x << k) | (x >>> (32 - k))
    return r[0]!
  }
  const mulU = (a: number, b: number) => Number((BigInt(a) * BigInt(b)) & 0xffffffffn)
  const out: number[] = []
  for (let i = 0; i < count; i++) {
    out.push(mulU(rotl(mulU(s[1]!, 5), 7), 9))
    const t = new Uint32Array([s[1]! << 9])[0]!
    s[2] = s[2]! ^ s[0]!
    s[3] = s[3]! ^ s[1]!
    s[1] = s[1]! ^ s[2]!
    s[0] = s[0]! ^ s[3]!
    s[2] = s[2]! ^ t
    s[3] = rotl(s[3]!, 11)
  }
  return out
}

describe('seeded random generator (safeguard 8)', () => {
  it('agrees with an independent implementation of xoshiro128** seeded by splitmix32', () => {
    for (const seed of [0, 1, 42, 123456789, MAX_SEED]) {
      const random = createRandom(seed)
      const ours = Array.from({ length: 50 }, () => random.nextUint32())
      expect(ours, `seed ${seed}`).toEqual(reference(seed, 50))
    }
  })

  it('replays exactly the same sequence from the same seed', () => {
    const a = createRandom(2026)
    const b = createRandom(2026)
    for (let i = 0; i < 1000; i++) expect(a.next()).toBe(b.next())
  })

  it('gives different sequences for neighbouring seeds', () => {
    const a = createRandom(7)
    const b = createRandom(8)
    const same = Array.from({ length: 100 }, () => a.next() === b.next()).filter(Boolean).length
    expect(same).toBe(0)
  })

  it('returns numbers in [0, 1)', () => {
    const random = createRandom(99)
    for (let i = 0; i < 10000; i++) {
      const u = random.next()
      expect(u >= 0 && u < 1).toBe(true)
    }
  })

  it('is uniform: 20 equal bins pass a χ² test at about 4σ', () => {
    const bins = new Array<number>(20).fill(0)
    const random = createRandom(31415)
    const n = 200000
    for (let i = 0; i < n; i++) bins[Math.floor(random.next() * 20)]! += 1
    expect(chiSquare(bins, new Array(20).fill(1 / 20))).toBeLessThan(chiSquareCritical(19, 3.719))
  })

  it('accepts only unsigned 32-bit integer seeds', () => {
    expect(isSeed(0)).toBe(true)
    expect(isSeed(MAX_SEED)).toBe(true)
    for (const bad of [-1, 1.5, MAX_SEED + 1, Number.NaN, '3']) expect(isSeed(bad)).toBe(false)
    expect(() => createRandom(-1)).toThrow(RangeError)
  })

  it('draws fresh seeds in range', () => {
    expect(freshSeed(() => 0)).toBe(0)
    expect(freshSeed(() => 0.999999999999)).toBe(MAX_SEED)
    expect(isSeed(freshSeed())).toBe(true)
  })
})
