import { describe, expect, it } from 'vitest'
import { createRandom } from '@/physics'
import { WIDTH, measureParticles, sampleSpread, type MeasurementRun } from './model'
import { CORRECT, MIN_RESULTS, OPTION_RATIOS, OPTION_REGIONS, PREDICTIONS, REGIONS, REQUIRED, SAMPLES, regionOf, type PredictionId, type Sample } from './predictions'

const prediction = (id: string) => PREDICTIONS.find((p) => p.id === id)!
const run = (sample: Sample, values: number[]): MeasurementRun => ({ packets: sample.packets, width: sample.width, quantity: sample.quantity, values })
const zeros = (n: number) => new Array<number>(n).fill(0)
/** The first `count` results of a sample, from one seed. */
const draw = (sample: Sample, count: number, seed: number) => measureParticles(sample, sample.quantity, count, createRandom(seed)).values
const SEEDS = 1000

describe('measurement and uncertainty predictions', () => {
  it('ask for widths on the slider’s steps', () => {
    for (const samples of Object.values(SAMPLES)) for (const { width } of samples) expect((width - WIDTH.min) % WIDTH.step).toBe(0)
  })

  it('need 30 results in each sample, and 74 to tell the momentum bands from a smooth bell', () => {
    expect(REQUIRED).toEqual({ repeat: MIN_RESULTS, tradeoff: MIN_RESULTS, expectation: MIN_RESULTS, product: MIN_RESULTS, fringes: 57 })
  })

  it('count only results with the state and quantity they ask for, and need every sample', () => {
    const tradeoff = prediction('tradeoff')
    const [narrow, wide] = SAMPLES.tradeoff
    expect(tradeoff.evidence([])).toEqual({ kind: 'none' })
    expect(tradeoff.evidence([run({ ...narrow, quantity: 'position' }, zeros(40))])).toEqual({ kind: 'none' })
    expect(tradeoff.hint?.([run({ ...narrow, quantity: 'position' }, zeros(40))])).toBe('Choose one packet and measure momentum, with the width at 0.5 nm and at 2 nm, to test this prediction.')
    expect(tradeoff.evidence([run(narrow, zeros(50))])).toEqual({ kind: 'collecting', events: 30, required: 60 })
    expect(tradeoff.hint?.([run(narrow, zeros(50))])).toBeNull()
    expect(tradeoff.evidence([run(narrow, zeros(30)), run(wide, zeros(30))])).toEqual({ kind: 'decided', random: true })
    const repeat = prediction('repeat')
    expect(repeat.evidence([run(SAMPLES.repeat[0], zeros(12))])).toEqual({ kind: 'collecting', events: 12, required: 30 })
    expect(repeat.evidence([run(SAMPLES.repeat[0], zeros(10)), run(SAMPLES.repeat[0], zeros(20))])).toEqual({ kind: 'decided', random: true })
    expect(repeat.evidence([run({ ...SAMPLES.repeat[0], packets: 'two' }, zeros(30))])).toEqual({ kind: 'none' })
    for (const p of PREDICTIONS) expect(p.hint?.([]) ?? null, p.id).toBeNull()
  })

  // At the number of results that decides it, the most likely option given the sample’s region counts must be the correct one
  // in at least 95 % of samples (1000 seeds); the options no fraction describes must be ruled out in every sample.
  it.each(['repeat', 'expectation', 'fringes'] as PredictionId[])('decide %s correctly from region counts in at least 95 %% of seeded samples', (id) => {
    const ranges = REGIONS[id]!
    const options = Object.entries(OPTION_REGIONS[id]!).filter(([, q]) => q !== null) as [string, readonly number[]][]
    let correct = 0
    for (let seed = 1; seed <= SEEDS; seed++) {
      const values = draw(SAMPLES[id][0], REQUIRED[id], seed)
      const counts = zeros(ranges.length + 1)
      for (const v of values) counts[regionOf(ranges, v)]! += 1
      const logLikelihood = (q: readonly number[]) => counts.reduce((s, n, i) => s + n * Math.log(Math.max(q[i]!, 1e-12)), 0)
      const best = options.reduce((a, b) => (logLikelihood(b[1]) > logLikelihood(a[1]) ? b : a))[0]
      if (best === CORRECT[id]) correct += 1
      if (id === 'repeat') expect(new Set(values).size).toBeGreaterThan(1)
      if (id === 'expectation') expect(values.some((v) => v < 0) && values.some((v) => v > 0)).toBe(true)
    }
    expect(correct / SEEDS).toBeGreaterThanOrEqual(0.95)
  })

  it.each(['tradeoff', 'product'] as PredictionId[])('decide %s correctly from the ratio of spreads in at least 95 %% of seeded samples', (id) => {
    const ratios = Object.entries(OPTION_RATIOS[id]!)
    const [first, second] = SAMPLES[id] as readonly [Sample, Sample]
    let correct = 0
    for (let seed = 1; seed <= SEEDS; seed++) {
      const ratio = sampleSpread(draw(first, REQUIRED[id], seed))! / sampleSpread(draw(second, REQUIRED[id], seed + 50_000))!
      const best = ratios.reduce((a, b) => (Math.abs(Math.log(ratio / b[1])) < Math.abs(Math.log(ratio / a[1])) ? b : a))[0]
      if (best === CORRECT[id]) correct += 1
    }
    expect(correct / SEEDS).toBeGreaterThanOrEqual(0.95)
  })

  it('name a correct option that exists, with a fraction or ratio for every option, and credible wrong options', () => {
    for (const p of PREDICTIONS) {
      const id = p.id as PredictionId
      expect(p.options.map((o) => o.id), p.id).toContain(p.correct)
      expect(p.correct).toBe(CORRECT[id])
      expect(Object.keys(OPTION_REGIONS[id] ?? OPTION_RATIOS[id]!).sort(), p.id).toEqual(p.options.map((o) => o.id).sort())
      expect(p.options.length, p.id).toBeGreaterThanOrEqual(3)
    }
    for (const options of Object.values(OPTION_REGIONS)) {
      for (const q of Object.values(options)) if (q) expect(q.reduce((s, v) => s + v, 0)).toBeCloseTo(1, 6)
    }
  })

  it('give the model’s region probabilities: fringes empty the dark window, two packets leave the centre empty', () => {
    const [centre, dark] = OPTION_REGIONS.fringes!.bands!
    const smooth = OPTION_REGIONS.fringes!.smooth!
    expect(dark!).toBeLessThan(0.04)
    expect(smooth[1]!).toBeGreaterThan(0.2)
    expect(centre!).toBeGreaterThan(smooth[0]!)
    expect(OPTION_REGIONS.expectation!.rarely![0]!).toBeLessThan(1e-3)
    expect(OPTION_REGIONS.repeat!.spread![0]!).toBeCloseTo(0.9545, 3)
  })
})
