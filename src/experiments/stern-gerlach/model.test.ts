import { describe, expect, it } from 'vitest'
import { chiSquare, chiSquareCritical, createRandom } from '@/physics'
import { ANGLE, DEFAULTS, SPOT_SPREAD, fractionReachingScreen, isSetup, magnets, probabilityUpOnScreen, screenAxis, sendAtoms, type Setup } from './model'

const angles = Array.from({ length: (ANGLE.max - ANGLE.min) / ANGLE.step + 1 }, (_, i) => ANGLE.min + i * ANGLE.step)

describe('Stern–Gerlach apparatus', () => {
  it('has the magnets, blocks and screen axis each setup describes', () => {
    expect(magnets('one', 60)).toEqual([{ axis: 0, blockDown: false }])
    expect(magnets('two', 60)).toEqual([{ axis: 0, blockDown: true }, { axis: 60, blockDown: false }])
    expect(magnets('three', 60).map((m) => m.axis)).toEqual([0, 60, 0])
    expect(screenAxis('two', 60)).toBe(60)
    expect(screenAxis('three', 60)).toBe(0)
    expect(isSetup(DEFAULTS.setup) && isSetup('three') && !isSetup('four')).toBe(true)
  })

  it('gives the exact probabilities: ½ with one magnet, cos²(θ/2) with two or three', () => {
    for (const angle of angles) {
      const half = (angle * Math.PI) / 360
      expect(probabilityUpOnScreen('one', angle)).toBe(0.5)
      expect(probabilityUpOnScreen('two', angle)).toBeCloseTo(Math.cos(half) ** 2, 12)
      expect(probabilityUpOnScreen('three', angle)).toBeCloseTo(Math.cos(half) ** 2, 12)
      expect(fractionReachingScreen('three', angle)).toBeCloseTo(0.5 * Math.cos(half) ** 2, 12)
    }
    expect(fractionReachingScreen('two', 30)).toBe(0.5)
  })

  it('replays the same atoms from the same seed', () => {
    expect(sendAtoms('three', 45, 50, createRandom(9))).toEqual(sendAtoms('three', 45, 50, createRandom(9)))
    expect(() => sendAtoms('one', 0, 0, createRandom(1))).toThrow(RangeError)
  })

  it('puts every atom in one of two spots, far apart and never in between', () => {
    const run = sendAtoms('one', 0, 4000, createRandom(3))
    for (const hit of run.hits) {
      expect(Math.abs(hit.y - (hit.outcome === 0 ? 1 : -1))).toBeLessThan(6 * SPOT_SPREAD)
      expect(Math.abs(hit.y)).toBeGreaterThan(0.5)
    }
  })

  // The sampled outcomes follow the Born probabilities (safeguard 4): χ² on up, down and blocked at every angle, with three
  // seeds. An outcome the model forbids must never occur; the others are tested at z = 3.719, about 1 in 10⁴ per check.
  it.each<Setup>(['one', 'two', 'three'])('samples up, down and blocked with the exact frequencies, %s magnet(s)', (setup) => {
    for (const angle of setup === 'one' ? [0] : angles) {
      for (const seed of [1, 2, 3]) {
        const run = sendAtoms(setup, angle, 4000, createRandom(seed * 1000 + angle))
        expect(run.hits.length + run.blocked).toBe(run.sent)
        const up = run.hits.filter((h) => h.outcome === 0).length
        const reach = fractionReachingScreen(setup, angle)
        const p = probabilityUpOnScreen(setup, angle)
        const outcomes = [
          { probability: reach * p, count: up },
          { probability: reach * (1 - p), count: run.hits.length - up },
          { probability: 1 - reach, count: run.blocked },
        ]
        for (const o of outcomes) if (o.probability < 1e-12) expect(o.count, `${setup} ${angle}°`).toBe(0)
        const possible = outcomes.filter((o) => o.probability >= 1e-12)
        if (possible.length < 2) continue
        const sum = possible.reduce((s, o) => s + o.probability, 0)
        const statistic = chiSquare(possible.map((o) => o.count), possible.map((o) => o.probability / sum))
        expect(statistic, `${setup} ${angle}° seed ${seed}`).toBeLessThan(chiSquareCritical(possible.length - 1, 3.719))
      }
    }
  })
})
