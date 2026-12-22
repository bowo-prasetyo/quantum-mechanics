import { describe, expect, it } from 'vitest'
import { decidedAfter, decidedByAny, decidedWhenAll, modelMayShow, observedWhen, openPredictions, type Prediction } from './prediction'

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
    expect(rule(Array(10).fill(1))).toEqual({ kind: 'decided', random: true })
    expect(() => decidedAfter(0, () => 0)).toThrow(RangeError)
  })

  it('marks a decision by a random sample, so the card can say that a sample of that size points to the answer at least 19 times in 20, not always', () => {
    expect(observedWhen<number>(() => true)([1])).not.toHaveProperty('random')
    expect(decidedAfter<number>(2, (runs) => runs.length)([1, 1])).toHaveProperty('random', true)
    expect(decidedAfter<number>(2, (runs) => runs.length, { random: false })([1, 1])).toEqual({ kind: 'decided' })
  })

  it('needs every sample when several are required, and does not let one stand in for another', () => {
    const rule = decidedWhenAll<{ a: number; b: number }>((runs) => [{ events: runs[0]!.a, required: 10 }, { events: runs[0]!.b, required: 20 }])
    expect(rule([{ a: 0, b: 0 }])).toEqual({ kind: 'none' })
    expect(rule([{ a: 500, b: 5 }])).toEqual({ kind: 'collecting', events: 15, required: 30 })
    expect(rule([{ a: 10, b: 20 }])).toEqual({ kind: 'decided', random: true })
  })

  it('lets any one sample decide, and reports the one closest to deciding', () => {
    const rule = decidedByAny<number[]>((runs) => runs[0]!.map((events, i) => ({ events, required: (i + 1) * 100 })))
    expect(rule([[0, 0]])).toEqual({ kind: 'none' })
    expect(rule([[30, 20]])).toEqual({ kind: 'collecting', events: 30, required: 100 })
    expect(rule([[10, 150]])).toEqual({ kind: 'collecting', events: 150, required: 200 })
    expect(rule([[10, 200]])).toEqual({ kind: 'decided', random: true })
  })
})

describe('model values wait for the evidence', () => {
  const text = { question: '', task: '', options: [], correct: '', explanation: '' }
  const predictions: Prediction<number>[] = [
    { ...text, id: 'first', minLevel: 'beginner', evidence: decidedAfter(10, (runs) => runs.length) },
    { ...text, id: 'later', minLevel: 'advanced', evidence: decidedAfter(30, (runs) => runs.length) },
  ]

  it('counts a prediction as open until its evidence decides, and only at levels that ask it', () => {
    expect([...openPredictions(predictions, [1, 2], 'advanced')]).toEqual(['first', 'later'])
    expect([...openPredictions(predictions, [1, 2], 'intermediate')]).toEqual(['first'])
    expect([...openPredictions(predictions, Array(10).fill(1), 'advanced')]).toEqual(['later'])
    expect([...openPredictions(predictions, Array(30).fill(1), 'advanced')]).toEqual([])
  })

  it('shows a model value only when nothing it bears on is open', () => {
    const open = openPredictions(predictions, [1], 'intermediate')
    expect(modelMayShow(open, ['first'])).toBe(false)
    expect(modelMayShow(open, ['later'])).toBe(true)
    expect(modelMayShow(open, [])).toBe(true)
  })
})
