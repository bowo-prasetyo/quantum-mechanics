import { describe, expect, it } from 'vitest'
import { chiSquare, chiSquareCritical, createRandom } from '@/physics'
import {
  BINS, HALF_HBAR, PACKETS, QUANTITIES, RANGE, WIDTH, binOf, binProbabilities, exactSpread, histogram, measureParticles, probabilityBetween, resultsAt, sampleMean,
  sampleSpread, type Setting,
} from './model'

const WIDTHS = Array.from({ length: (WIDTH.max - WIDTH.min) / WIDTH.step + 1 }, (_, i) => WIDTH.min + i * WIDTH.step)
const SETTINGS: Setting[] = PACKETS.flatMap((packets) => WIDTHS.map((width) => ({ packets, width })))

describe('the measurement page’s model', () => {
  it('keeps all but less than 10⁻³ of the probability inside the ranges shown, at every setting', () => {
    for (const setting of SETTINGS) {
      for (const quantity of QUANTITIES) {
        const inside = probabilityBetween(setting, quantity, -RANGE[quantity], RANGE[quantity])
        expect(inside, `${JSON.stringify(setting)} ${quantity}`).toBeGreaterThan(1 - 1e-3)
        expect(inside).toBeLessThan(1 + 1e-9)
        expect(binProbabilities(setting, quantity).reduce((s, p) => s + p, 0)).toBeCloseTo(inside, 9)
      }
    }
  })

  it('gives one packet the least product the uncertainty relation allows, and two packets about six times more', () => {
    for (const width of WIDTHS) {
      const one = { packets: 'one', width } as const
      expect(exactSpread(one, 'position')).toBeCloseTo(width, 12)
      expect(exactSpread(one, 'position') * exactSpread(one, 'momentum')).toBeCloseTo(HALF_HBAR, 9)
      const two = { packets: 'two', width } as const
      expect(exactSpread(two, 'position') * exactSpread(two, 'momentum')).toBeGreaterThan(HALF_HBAR)
    }
    const two = { packets: 'two', width: 0.5 } as const
    expect((exactSpread(two, 'position') * exactSpread(two, 'momentum')) / HALF_HBAR).toBeCloseTo(6.08, 2)
    expect(HALF_HBAR).toBeCloseTo(98.66, 2)
  })

  it('replays the same results from the same seed, and keeps every result inside the range', () => {
    const a = measureParticles({ packets: 'two', width: 0.75 }, 'momentum', 200, createRandom(42)).values
    const b = measureParticles({ packets: 'two', width: 0.75 }, 'momentum', 200, createRandom(42)).values
    expect(a).toEqual(b)
    for (const v of a) expect(Math.abs(v)).toBeLessThanOrEqual(RANGE.momentum)
    expect(() => measureParticles({ packets: 'one', width: 1 }, 'position', 0, createRandom(1))).toThrow(RangeError)
  })

  // χ² over bins pooled until each expects at least 5 results, at the 10⁻⁴ level, for every setting, both quantities and three seeds.
  it('samples results whose histogram agrees with the Born-rule density (χ²)', () => {
    for (const setting of SETTINGS) {
      for (const quantity of QUANTITIES) {
        const p = binProbabilities(setting, quantity)
        const total = p.reduce((s, v) => s + v, 0)
        for (const seed of [1, 2, 3]) {
          const n = 4000
          const counts = histogram(quantity, measureParticles(setting, quantity, n, createRandom(seed)).values)
          const pooledCounts: number[] = []
          const pooledP: number[] = []
          let c = 0
          let q = 0
          for (let b = 0; b < BINS; b++) {
            c += counts[b]!
            q += p[b]! / total
            if (q * n >= 5) {
              pooledCounts.push(c)
              pooledP.push(q)
              c = 0
              q = 0
            }
          }
          pooledCounts[pooledCounts.length - 1]! += c
          pooledP[pooledP.length - 1]! += q
          const statistic = chiSquare(pooledCounts, pooledP)
          expect(statistic, `${JSON.stringify(setting)} ${quantity} seed ${seed}`).toBeLessThan(chiSquareCritical(pooledCounts.length - 1, 3.719))
        }
      }
    }
  })

  it('computes sample means and spreads, bins results, and gathers results by setting and quantity', () => {
    expect(sampleMean([])).toBeNull()
    expect(sampleMean([1, 2, 6])).toBe(3)
    expect(sampleSpread([4])).toBeNull()
    expect(sampleSpread([1, 3])).toBeCloseTo(Math.SQRT2, 12)
    expect(binOf('position', -RANGE.position)).toBe(0)
    expect(binOf('position', RANGE.position)).toBe(BINS - 1)
    expect(binOf('momentum', 0)).toBe(BINS / 2)
    const runs = [
      { packets: 'one', width: 1, quantity: 'position', values: [1, 2] },
      { packets: 'one', width: 1, quantity: 'momentum', values: [3] },
      { packets: 'two', width: 1, quantity: 'position', values: [4] },
      { packets: 'one', width: 1, quantity: 'position', values: [5] },
    ] as const
    expect(resultsAt(runs, { packets: 'one', width: 1 }, 'position')).toEqual([1, 2, 5])
  })

  it('gives sample spreads that approach the exact ones', () => {
    for (const setting of [{ packets: 'one', width: 1 }, { packets: 'two', width: 0.5 }] as const) {
      for (const quantity of QUANTITIES) {
        const values = measureParticles(setting, quantity, 20000, createRandom(9)).values
        expect(sampleSpread(values)! / exactSpread(setting, quantity), `${setting.packets} ${quantity}`).toBeCloseTo(1, 1)
        expect(Math.abs(sampleMean(values)!) / exactSpread(setting, quantity)).toBeLessThan(0.03)
      }
    }
  })
})
