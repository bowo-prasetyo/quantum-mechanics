import { describe, expect, it } from 'vitest'
import { decidedAfter, decidedByAny, decidedWhenAll, observedWhen } from './prediction'

describe('evidence rules', () => {
  it('decides a deterministic prediction as soon as one run tests it', () => {
    const rule = observedWhen<number>((runs) => runs.includes(3))
    expect(rule([1, 2])).toEqual({ kind: 'none' })
    expect(rule([3])).toEqual({ kind: 'decided' })
  })

  it('decides a statistical prediction only at the required number of events', () => {
    const rule = decidedAfter<number>(10, (runs) => runs.length)
    expect(rule([])).toEqual({ kind: 'none' })
    expect(rule([1, 1, 1])).toEqual({ kind: 'collecting', events: 3, required: 10 })
    expect(rule(Array(10).fill(1))).toEqual({ kind: 'decided' })
    expect(() => decidedAfter(0, () => 0)).toThrow(RangeError)
  })

  it('needs every sample when several are required, and does not let one stand in for another', () => {
    const rule = decidedWhenAll<{ a: number; b: number }>((runs) => [{ events: runs[0]!.a, required: 10 }, { events: runs[0]!.b, required: 20 }])
    expect(rule([{ a: 0, b: 0 }])).toEqual({ kind: 'none' })
    expect(rule([{ a: 500, b: 5 }])).toEqual({ kind: 'collecting', events: 15, required: 30 })
    expect(rule([{ a: 10, b: 20 }])).toEqual({ kind: 'decided' })
  })

  it('lets any one sample decide, and reports the one closest to deciding', () => {
    const rule = decidedByAny<number[]>((runs) => runs[0]!.map((events, i) => ({ events, required: (i + 1) * 100 })))
    expect(rule([[0, 0]])).toEqual({ kind: 'none' })
    expect(rule([[30, 20]])).toEqual({ kind: 'collecting', events: 30, required: 100 })
    expect(rule([[10, 150]])).toEqual({ kind: 'collecting', events: 150, required: 200 })
    expect(rule([[10, 200]])).toEqual({ kind: 'decided' })
  })
})
