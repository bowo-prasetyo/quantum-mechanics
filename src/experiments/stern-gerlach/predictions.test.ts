import { describe, expect, it } from 'vitest'
import { DECISION_TARGET, createRandom, decisionAccuracy } from '@/physics'
import { ANGLE, SPOT_SPREAD, sendAtoms, type AtomRun, type Hit } from './model'
import { CORRECT, MIN_ATOMS, OPTION_FRACTIONS, PREDICTIONS, REQUIRED, SETTINGS, SPOT_REGION, atomsAt } from './predictions'

const prediction = (id: string) => PREDICTIONS.find((p) => p.id === id)!
const runWith = (setup: AtomRun['setup'], angle: number, ups: number, downs = 0): AtomRun => ({
  setup, angle, sent: ups + downs, blocked: 0,
  hits: [...Array<Hit>(ups).fill({ outcome: 0, x: 0, y: 1 }), ...Array<Hit>(downs).fill({ outcome: 1, x: 0, y: -1 })],
})

/** The first `count` atoms to reach the screen with a prediction’s apparatus, from one seed. */
function sample(id: keyof typeof SETTINGS, count: number, seed: number): Hit[] {
  const random = createRandom(seed)
  const { setup, angle } = SETTINGS[id]
  const hits: Hit[] = []
  while (hits.length < count) hits.push(...sendAtoms(setup, angle, 10, random).hits)
  return hits.slice(0, count)
}

/** Standard normal distribution function, by Simpson's rule on the density from 0 (error below 10⁻¹²). */
function normalCdf(z: number): number {
  const steps = 2000
  const h = Math.abs(z) / steps
  const f = (t: number) => Math.exp(-t * t / 2) / Math.sqrt(2 * Math.PI)
  let sum = f(0) + f(Math.abs(z))
  for (let i = 1; i < steps; i++) sum += (i % 2 ? 4 : 2) * f(i * h)
  const half = (sum * h) / 3
  return z >= 0 ? 0.5 + half : 0.5 - half
}

/** Chance that an atom at y = centre + SPOT_SPREAD × (standard normal) lands in a spot region. */
function inRegions(centre: number): number {
  const band = (c: number) => normalCdf((c + SPOT_REGION - centre) / SPOT_SPREAD) - normalCdf((c - SPOT_REGION - centre) / SPOT_SPREAD)
  return band(1) + band(-1)
}

describe('Stern–Gerlach predictions', () => {
  it('ask for angles on the slider’s steps', () => {
    for (const { angle } of Object.values(SETTINGS)) expect((angle - ANGLE.min) % ANGLE.step).toBe(0)
  })

  it('need 20 atoms where a few rule out every wrong option, and 49 wherever three quarters must be told from a half', () => {
    expect(REQUIRED).toEqual({ spots: MIN_ATOMS, repeat: 49, perpendicular: 20, erase: 49, angle: 49, opposite: 20 })
  })

  it('need enough atoms that a smear could not pass for two spots, with the regions and the smear defined in the model', () => {
    expect(SPOT_REGION).toBeCloseTo(0.28, 12)
    // Under a classical smear the deflection is uniform on [−1, 1], blurred by the beam's spread (midpoint rule).
    const steps = 4000
    let smear = 0
    for (let i = 0; i < steps; i++) smear += inRegions(-1 + (2 * (i + 0.5)) / steps) / steps
    expect(smear).toBeCloseTo(0.28, 3)
    expect(smear ** MIN_ATOMS).toBeLessThan(1e-11)
    expect(smear ** MIN_ATOMS).toBeGreaterThan(8e-12)
    // Under the model, every atom lands in a region and both spots are occupied.
    const inside = inRegions(1)
    const twoSpots = inside ** MIN_ATOMS - 2 * (inside / 2) ** MIN_ATOMS
    expect(twoSpots).toBeCloseTo(0.99873, 5)
  })

  it('count only atoms on the screen with the apparatus they ask for; with one magnet the angle does not matter', () => {
    expect(atomsAt([runWith('one', 120, 5, 5)], 'spots')).toBe(10)
    expect(atomsAt([runWith('two', 90, 5, 5), runWith('two', 60, 3)], 'perpendicular')).toBe(10)
    expect(atomsAt([runWith('three', 90, 5)], 'perpendicular')).toBe(0)
  })

  it('collect, then decide, only at the setting they ask for, and hint when the learner is elsewhere', () => {
    const erase = prediction('erase')
    expect(erase.evidence([])).toEqual({ kind: 'none' })
    expect(erase.evidence([runWith('two', 90, 30, 30)])).toEqual({ kind: 'none' })
    expect(erase.hint?.([runWith('two', 90, 30, 30)])).toBe('Choose three magnets and turn the middle one to 90° to test this prediction.')
    expect(erase.evidence([runWith('three', 90, 20, 20)])).toEqual({ kind: 'collecting', events: 40, required: 49 })
    expect(erase.hint?.([runWith('three', 90, 20, 20)])).toBeNull()
    expect(erase.evidence([runWith('three', 90, 27, 27)])).toEqual({ kind: 'decided', random: true })
    expect(prediction('spots').evidence([runWith('one', 0, 10, 10)])).toEqual({ kind: 'decided', random: true })
    for (const p of PREDICTIONS) expect(p.hint?.([]) ?? null, p.id).toBeNull()
  })

  // At the number of atoms that decides it, and at every larger number, the observed fraction of up is closest to the true
  // option’s with probability at least 95 %, whichever option is true, by the exact binomial distribution. Seeded samples
  // (1000) must agree with that probability, and no atom may land where a wrong option’s spot would be.
  it.each(Object.keys(SETTINGS) as (keyof typeof SETTINGS)[])('decide %s correctly in at least 95 %% of samples', (id) => {
    const fractions = OPTION_FRACTIONS[id]
    const right = fractions[CORRECT[id]]!
    const wrong = Object.entries(fractions).filter(([key, f]) => key !== CORRECT[id] && f !== null).map(([, f]) => f!)
    let correct = 0
    for (let seed = 1; seed <= 1000; seed++) {
      const hits = sample(id, REQUIRED[id], seed)
      for (const hit of hits) expect(Math.abs(hit.y)).toBeGreaterThan(0.5)
      const fraction = hits.filter((h) => h.outcome === 0).length / hits.length
      if (wrong.every((w) => Math.abs(fraction - right) < Math.abs(fraction - w))) correct += 1
    }
    if (wrong.length === 0) return
    const claimed = [right, ...wrong]
    for (const truth of claimed) {
      const others = claimed.filter((f) => f !== truth)
      for (let m = REQUIRED[id]; m <= 3 * REQUIRED[id]; m++) expect(decisionAccuracy(truth, others, m), `${id}, if ${truth} is true, at ${m}`).toBeGreaterThanOrEqual(DECISION_TARGET)
    }
    const exact = decisionAccuracy(right, wrong, REQUIRED[id])
    expect(Math.abs(correct / 1000 - exact), id).toBeLessThanOrEqual(4 * Math.sqrt((exact * (1 - exact)) / 1000) + 1e-12)
  })

  it('name a correct option that exists, with fractions for every option, and credible wrong options', () => {
    for (const p of PREDICTIONS) {
      expect(p.options.map((o) => o.id), p.id).toContain(p.correct)
      expect(p.correct).toBe(CORRECT[p.id as keyof typeof CORRECT])
      expect(Object.keys(OPTION_FRACTIONS[p.id as keyof typeof OPTION_FRACTIONS]).sort(), p.id).toEqual(p.options.map((o) => o.id).sort())
      expect(p.options.length, p.id).toBeGreaterThanOrEqual(3)
    }
  })
})
