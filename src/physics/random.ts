/**
 * A seeded pseudo-random generator (safeguard 8: reproducibility).
 *
 * The algorithm is xoshiro128** (Blackman and Vigna), with its 128-bit state
 * filled from the seed by splitmix32. It uses only 32-bit integer arithmetic
 * (Math.imul and unsigned shifts), so the same seed gives the same sequence in
 * every JavaScript engine. The platform's own generator is never used for
 * physics: it cannot be seeded, so a shared link could not replay a run.
 *
 * Not for cryptography.
 */

export interface Random {
  /** The next number, uniform in [0, 1), with 32 bits of resolution. */
  next(): number
  /** The next unsigned 32-bit integer. */
  nextUint32(): number
}

/** Largest seed a link may carry: seeds are unsigned 32-bit integers. */
export const MAX_SEED = 0xffffffff

export function isSeed(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= 0 && value <= MAX_SEED
}

function splitmix32(seed: number): () => number {
  let state = seed >>> 0
  return () => {
    state = (state + 0x9e3779b9) >>> 0
    let z = state
    z = Math.imul(z ^ (z >>> 16), 0x85ebca6b)
    z = Math.imul(z ^ (z >>> 13), 0xc2b2ae35)
    return (z ^ (z >>> 16)) >>> 0
  }
}

const rotl = (x: number, k: number) => ((x << k) | (x >>> (32 - k))) >>> 0

export function createRandom(seed: number): Random {
  if (!isSeed(seed)) throw new RangeError(`A seed must be an integer from 0 to ${MAX_SEED}.`)
  const fill = splitmix32(seed)
  let s0 = fill()
  let s1 = fill()
  let s2 = fill()
  let s3 = fill()
  // splitmix32 never yields four zeros in a row, but guard the forbidden all-zero state anyway.
  if ((s0 | s1 | s2 | s3) === 0) s0 = 1

  function nextUint32(): number {
    const result = Math.imul(rotl(Math.imul(s1, 5) >>> 0, 7), 9) >>> 0
    const t = (s1 << 9) >>> 0
    s2 ^= s0
    s3 ^= s1
    s1 ^= s2
    s0 ^= s3
    s2 ^= t
    s3 = rotl(s3, 11)
    s0 >>>= 0
    s1 >>>= 0
    s2 >>>= 0
    return result
  }

  return {
    nextUint32,
    next: () => nextUint32() / 4294967296,
  }
}

/** A fresh seed for a new run. Uses the platform's random source when there is one; seeds are data, not secrets. */
export function freshSeed(source: () => number = Math.random): number {
  return Math.floor(source() * (MAX_SEED + 1)) >>> 0
}
