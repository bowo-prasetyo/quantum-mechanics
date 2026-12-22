import { describe, expect, it } from 'vitest'
import { DECISION_TARGET, LOCAL_BOUND, createRandom, decisionAccuracy, scoreDecisionAccuracy, scoreProbability, type AnswerCard } from '@/physics'
import { BEST_ANGLES, DEFAULT_CARD, measuredS, modelCorrelations, sendPairs, tally, type PairRun } from './model'
import { EXPECTED_S, MEASURED_S, MEASURED_S_SD, P_VALUE_COMPLETE, TRIALS, MEASUREMENT_HOURS } from './published'
import {
  ALONE, ALONE_FRACTIONS, CARDS_TO_TRY, MIN_PAIRS, PREDICTIONS, REQUIRED_ALONE, REQUIRED_PER_COMBINATION, S_OPTIONS, cardsTried, pairsAlone, pairsAtEqualAngles,
} from './predictions'

const prediction = (id: string) => PREDICTIONS.find((p) => p.id === id)!

/** Send pairs until every combination of settings has at least n, from one seed. */
function sampleWithEach(source: 'entangled' | 'direction', n: number, seed: number): PairRun {
  const random = createRandom(seed)
  let run = sendPairs(source, BEST_ANGLES, DEFAULT_CARD, 4 * n, random)
  while (tally(run.pairs).some((t) => t.pairs < n)) run = { ...run, pairs: [...run.pairs, ...sendPairs(source, BEST_ANGLES, DEFAULT_CARD, 50, random).pairs] }
  // Keep exactly n pairs of each combination, as the card counts them.
  const kept = new Map<string, number>()
  return { ...run, pairs: run.pairs.filter((p) => { const key = `${p.alice}${p.bob}`; const k = kept.get(key) ?? 0; kept.set(key, k + 1); return k < n }) }
}

describe('Bell test predictions', () => {
  it('name a correct option that exists, with at least three options', () => {
    for (const p of PREDICTIONS) {
      expect(p.options.map((o) => o.id), p.id).toContain(p.correct)
      expect(p.options.length, p.id).toBeGreaterThanOrEqual(3)
    }
  })

  it('decide nothing before any pair is sent', () => {
    for (const p of PREDICTIONS) expect(p.evidence([]), p.id).toEqual({ kind: 'none' })
  })

  it('decide “always opposite” after twenty entangled pairs at equal angles, and only those', () => {
    const random = createRandom(3)
    const equal = { alice: [0, 0] as const, bob: [0, 0] as const }
    const run = sendPairs('entangled', equal, DEFAULT_CARD, MIN_PAIRS, random)
    expect(run.pairs.every((p) => p.x !== p.y)).toBe(true)
    expect(pairsAtEqualAngles([run])).toBe(MIN_PAIRS)
    expect(prediction('same-angle').evidence([run])).toEqual({ kind: 'decided', random: true })
    const local = sendPairs('direction', equal, DEFAULT_CARD, 100, random)
    expect(prediction('same-angle').evidence([local])).toEqual({ kind: 'none' })
    const best = sendPairs('entangled', BEST_ANGLES, DEFAULT_CARD, 100, random)
    expect(pairsAtEqualAngles([best])).toBe(0)
    expect(prediction('same-angle').hint?.([best])).toBe('Choose entangled pairs and set one of Bob’s angles equal to one of Alice’s to test this prediction.')
  })

  it('wait for enough pairs in every combination before deciding the score S, by exact sums over equal correlations', () => {
    // The sums take the four correlations as equal in size, as they are at the best angles for both sources.
    for (const [source, size] of [['entangled', S_OPTIONS.chsh.above], ['direction', S_OPTIONS.direction.two]] as const) {
      for (const e of modelCorrelations(source, BEST_ANGLES, DEFAULT_CARD)) expect(Math.abs(e), source).toBeCloseTo(size / 4, 12)
    }
    expect(REQUIRED_PER_COMBINATION).toEqual({ chsh: 49, direction: 49 })
    for (const id of ['chsh', 'direction'] as const) {
      const options: number[] = Object.values(S_OPTIONS[id])
      const n = REQUIRED_PER_COMBINATION[id]
      for (const truth of options) for (let m = n; m <= 3 * n; m++) expect(scoreDecisionAccuracy(truth, options.filter((q) => q !== truth), m), `${id}, if ${truth} is true, at ${m}`).toBeGreaterThanOrEqual(DECISION_TARGET)
    }
    const lopsided: PairRun = { source: 'entangled', angles: BEST_ANGLES, card: DEFAULT_CARD, pairs: Array.from({ length: 500 }, () => ({ alice: 0 as const, bob: 0 as const, x: 1 as const, y: -1 as const })) }
    expect(prediction('chsh').evidence([lopsided])).toMatchObject({ kind: 'collecting' })
    expect(prediction('chsh').evidence([sampleWithEach('entangled', REQUIRED_PER_COMBINATION.chsh, 1)])).toEqual({ kind: 'decided', random: true })
  })

  it.each([
    ['chsh', 'entangled', S_OPTIONS.chsh.above, [S_OPTIONS.chsh.two, S_OPTIONS.chsh.four]],
    ['direction', 'direction', S_OPTIONS.direction.two, [S_OPTIONS.direction.same, S_OPTIONS.direction.zero]],
  ] as const)('at the required count, seeded samples agree with the exact chance that |S| is nearer the correct option than every wrong one (%s)', (id, source, right, wrong) => {
    const n = REQUIRED_PER_COMBINATION[id]
    const seeds = 1000
    let nearer = 0
    let above = 0
    for (let seed = 1; seed <= seeds; seed++) {
      const s = Math.abs(measuredS(tally(sampleWithEach(source, n, seed).pairs))!)
      if (wrong.every((w) => Math.abs(s - right) < Math.abs(s - w))) nearer++
      if (s > LOCAL_BOUND + 1e-9) above++
    }
    const agrees = (count: number, exact: number) => expect(Math.abs(count / seeds - exact)).toBeLessThanOrEqual(4 * Math.sqrt((exact * (1 - exact)) / seeds))
    const exact = scoreDecisionAccuracy(right, wrong, n)
    expect(exact).toBeGreaterThanOrEqual(DECISION_TARGET)
    agrees(nearer, exact)
    // The local limit binds the expected score, not each sample: the hidden direction exceeds 2 by chance almost half the time.
    const exactAbove = scoreProbability(right, n, (size) => size > LOCAL_BOUND + 1e-9)
    agrees(above, exactAbove)
    if (source === 'direction') expect(exactAbove).toBeGreaterThan(0.45)
  })

  it('count Alice’s results only where she is at 0° and Bob at 45°, with enough pairs to tell ½ from 85 % and 15 %', () => {
    expect(ALONE_FRACTIONS.toward).toBeCloseTo(0.854, 3)
    expect(ALONE_FRACTIONS.away).toBeCloseTo(0.146, 3)
    expect(REQUIRED_ALONE).toBe(33)
    for (let m = REQUIRED_ALONE; m <= 3 * REQUIRED_ALONE; m++) expect(decisionAccuracy(0.5, [ALONE_FRACTIONS.toward, ALONE_FRACTIONS.away], m), `at ${m}`).toBeGreaterThanOrEqual(DECISION_TARGET)
    const random = createRandom(9)
    const run = sendPairs('entangled', BEST_ANGLES, DEFAULT_CARD, 400, random)
    const counted = run.pairs.filter((p) => run.angles.alice[p.alice] === ALONE.alice && run.angles.bob[p.bob] === ALONE.bob).length
    expect(pairsAlone([run])).toBe(counted)
    // Seeded samples agree with the exact chance that Alice’s fraction of up is nearer ½ than 0.85 or 0.15.
    let nearer = 0
    for (let seed = 1; seed <= 400; seed++) {
      const r = createRandom(seed)
      const pairs = sendPairs('entangled', { alice: [0, 0], bob: [45, 45] }, DEFAULT_CARD, REQUIRED_ALONE, r).pairs
      const up = pairs.filter((p) => p.x === 1).length / pairs.length
      if (Math.abs(up - 0.5) < Math.abs(up - ALONE_FRACTIONS.toward) && Math.abs(up - 0.5) < Math.abs(up - ALONE_FRACTIONS.away)) nearer++
    }
    const exact = decisionAccuracy(0.5, [ALONE_FRACTIONS.toward, ALONE_FRACTIONS.away], REQUIRED_ALONE)
    expect(Math.abs(nearer / 400 - exact)).toBeLessThanOrEqual(4 * Math.sqrt((exact * (1 - exact)) / 400))
  })

  it('decide the card prediction once two different cards are measured with every combination, and give |S| = 2 for each', () => {
    const random = createRandom(4)
    const first = sendPairs('cards', BEST_ANGLES, DEFAULT_CARD, 40, random)
    const same = sendPairs('cards', BEST_ANGLES, DEFAULT_CARD, 40, random)
    expect(cardsTried([first, same])).toBe(1)
    expect(prediction('cards').evidence([first, same])).toEqual({ kind: 'collecting', events: 1, required: CARDS_TO_TRY })
    expect(prediction('cards').hint?.([first])).toBe('Change the card and measure it too to test this prediction.')
    const other: AnswerCard = { alice: [1, -1], bob: [1, 1] }
    const second = sendPairs('cards', BEST_ANGLES, other, 40, random)
    expect(prediction('cards').evidence([first, second])).toEqual({ kind: 'decided' })
    // Each card gives the same S every time: the decision rests on no random sample, so the card says nothing about one.
    for (const run of [first, second]) expect(Math.abs(measuredS(tally(run.pairs))!)).toBe(2)
    // Each side alone still sees both answers: the source flips both answers at random.
    expect(new Set(first.pairs.map((p) => p.x)).size).toBe(2)
  })

  it('decide the published prediction by one look at the measurement, with the printed values in its explanation', () => {
    const hensen = prediction('hensen')
    const run = sendPairs('entangled', BEST_ANGLES, DEFAULT_CARD, 10, createRandom(5))
    expect(hensen.evidence([run])).toEqual({ kind: 'none' })
    expect(hensen.hint?.([run])).toBe('Show the published measurement to test this prediction.')
    expect(hensen.evidence([run, { published: 'hensen' }])).toEqual({ kind: 'decided' })
    expect(hensen.hint?.([run, { published: 'hensen' }])).toBeNull()
    for (const p of PREDICTIONS.filter((q) => q.id !== 'hensen')) expect(p.evidence([{ published: 'hensen' }]), p.id).toEqual({ kind: 'none' })
    const text = hensen.explanation
    for (const value of [`${MEASURED_S.toFixed(2)} ± ${MEASURED_S_SD.toFixed(2)}`, `${TRIALS} trials`, `${MEASUREMENT_HOURS} hours`, EXPECTED_S.value.toFixed(2), String(P_VALUE_COMPLETE)]) expect(text).toContain(value)
  })
})
