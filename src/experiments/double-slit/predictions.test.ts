import { describe, expect, it } from 'vitest'
import { Z_POWER_95, chiSquare, chiSquareCritical, createRandom, electronWavelength, sampleCounts, sampleFromTable } from '@/physics'
import { BINS, DEFAULTS, ENERGY, SEPARATION, binProbabilities, detectionTable, histogram, type DetectionRun, type SlitSetting } from './model'
import { MIN_DETECTIONS, PREDICTIONS, RULE_MARGIN, SPACING_ENERGIES, requiredFor, requiredForSpacing } from './predictions'

const prediction = (id: string) => PREDICTIONS.find((p) => p.id === id)!
function run(setting: SlitSetting, n: number, energy: number = DEFAULTS.energy, separation: number = DEFAULTS.separation, seed = 1): DetectionRun {
  const random = createRandom(seed)
  const table = detectionTable(energy, separation, setting)
  const positions = Array.from({ length: n }, () => sampleFromTable(table, random))
  return { energy, separation, setting, positions, heights: positions.map(() => 0.5) }
}
/** The share of seeded samples of size n from `truth` whose chi-squared statistic rejects `candidate` at 95 %. */
function rejectionRate(truth: readonly number[], candidate: readonly number[], n: number, seeds = 40): number {
  let rejected = 0
  for (let seed = 1; seed <= seeds; seed++) if (chiSquare(sampleCounts(truth, n, createRandom(seed)), candidate) > chiSquareCritical(BINS - 1, Z_POWER_95)) rejected++
  return rejected / seeds
}

describe('double-slit predictions', () => {
  it('ask for energies on the slider’s steps', () => {
    for (const energy of [DEFAULTS.energy, SPACING_ENERGIES.low, SPACING_ENERGIES.high]) expect((energy - ENERGY.min) % ENERGY.step).toBe(0)
    expect((DEFAULTS.separation - SEPARATION.min) % SEPARATION.step).toBe(0)
    expect(SPACING_ENERGIES.high / SPACING_ENERGIES.low).toBe(4)
  })

  it('need at least the floor of detections, and the decision rule’s number where it asks for more', () => {
    expect(requiredFor(200, 270, 'both')).toBeGreaterThan(MIN_DETECTIONS * RULE_MARGIN)
    expect(requiredFor(200, 270, 'which-path')).toBe(MIN_DETECTIONS * RULE_MARGIN)
    for (const energy of [50, 200, 800]) for (const separation of [150, 270, 600]) {
      expect(requiredFor(energy, separation, 'both')).toBeLessThan(500)
      expect(requiredForSpacing(separation)).toBeGreaterThanOrEqual(MIN_DETECTIONS)
    }
  })

  it('decide only with samples that reject the wrong pattern, checked by seeded simulation across the sliders', () => {
    for (const energy of [50, 800]) for (const separation of [150, 420, 600]) {
      const coherent = binProbabilities(energy, separation, 'both')
      const incoherent = binProbabilities(energy, separation, 'which-path')
      expect(rejectionRate(coherent, incoherent, requiredFor(energy, separation, 'both')), `stripes ${energy} eV ${separation} nm`).toBeGreaterThanOrEqual(0.85)
      expect(rejectionRate(incoherent, coherent, requiredFor(energy, separation, 'which-path')), `which-path ${energy} eV ${separation} nm`).toBeGreaterThanOrEqual(0.85)
    }
    const separation = DEFAULTS.separation
    const observed = binProbabilities(800, separation, 'both')
    const n = requiredForSpacing(separation)
    expect(rejectionRate(observed, binProbabilities(800, separation, 'both', electronWavelength(200)), n)).toBeGreaterThanOrEqual(0.85)
    expect(rejectionRate(observed, binProbabilities(800, separation, 'both', electronWavelength(200) / 4), n)).toBeGreaterThanOrEqual(0.85)
  })

  it('collect, then decide, as detections with the tested setup reach the required number', () => {
    const stripes = prediction('stripes')
    const required = requiredFor(DEFAULTS.energy, DEFAULTS.separation, 'both')
    expect(stripes.evidence([])).toEqual({ kind: 'none' })
    expect(stripes.evidence([run('which-path', 500)])).toEqual({ kind: 'none' })
    expect(stripes.evidence([run('both', 50)])).toEqual({ kind: 'collecting', events: 50, required })
    expect(stripes.evidence([run('both', 50), run('both', required - 50, DEFAULTS.energy, DEFAULTS.separation, 2)])).toEqual({ kind: 'decided' })
    // Detections at another energy start a separate sample: they do not add up with these.
    expect(stripes.evidence([run('both', required - 1), run('both', 50, 400)]).kind).toBe('collecting')
  })

  it('decide the spacing prediction only with enough detections at both energies and the same separation', () => {
    const spacing = prediction('spacing')
    const low = requiredFor(200, 270, 'both')
    const high = requiredForSpacing(270)
    expect(spacing.evidence([run('both', 5000, 200)]).kind).toBe('collecting')
    expect(spacing.evidence([run('both', low, 200), run('both', high, 800, 300)]).kind).toBe('collecting')
    expect(spacing.evidence([run('both', low, 200), run('both', high, 800)])).toEqual({ kind: 'decided' })
    expect(spacing.hint?.([run('both', 10, 200), run('both', 10, 800, 300)])).toBe('Keep the same slit separation at both energies.')
    expect(spacing.hint?.([run('both', 10, 400)])).toMatch(/^Set the energy/)
  })

  it('nudge the learner to the setting a prediction needs only when they are sending electrons elsewhere', () => {
    expect(prediction('stripes').hint?.([])).toBeNull()
    expect(prediction('stripes').hint?.([run('left', 10)])).toMatch(/^Open both slits/)
    expect(prediction('which-path').hint?.([run('both', 10)])).toMatch(/^Choose/)
    expect(prediction('which-path').hint?.([run('which-path', 10)])).toBeNull()
  })

  it('agree with a long seeded run: stripes with both slits open, none with which-path information', () => {
    // Stripes: the sample’s chi-squared against the coherent pattern is acceptable, against the incoherent one far too large.
    const counts = histogram(run('both', 20000, 200, 270, 7).positions)
    expect(chiSquare(counts, binProbabilities(200, 270, 'both'))).toBeLessThan(chiSquareCritical(BINS - 1, 3.719))
    expect(chiSquare(counts, binProbabilities(200, 270, 'which-path'))).toBeGreaterThan(10 * chiSquareCritical(BINS - 1, 3.719))
  })

  it('name a correct option that exists, with credible wrong options', () => {
    for (const p of PREDICTIONS) {
      expect(p.options.map((o) => o.id), p.id).toContain(p.correct)
      expect(p.options.length, p.id).toBeGreaterThanOrEqual(3)
    }
  })

  it('decide the Davisson–Germer prediction when their measurements are shown, and neither a simulation run nor the C₆₀ data decides it', () => {
    const davisson = prediction('davisson-germer')
    expect(davisson.minLevel).toBe('intermediate')
    expect(davisson.evidence([])).toEqual({ kind: 'none' })
    expect(davisson.evidence([run('both', 2000)])).toEqual({ kind: 'none' })
    expect(davisson.evidence([{ published: 'c60' }])).toEqual({ kind: 'none' })
    expect(davisson.evidence([run('both', 10), { published: 'davisson-germer' }])).toEqual({ kind: 'decided' })
    expect(davisson.hint?.([run('both', 10)])).toBe('Show Davisson and Germer’s measurements to test this prediction.')
    expect(davisson.hint?.([run('both', 10), { published: 'davisson-germer' }])).toBeNull()
    expect(davisson.hint?.([])).toBeNull()
  })

  it('decide the two C₆₀ predictions when the C₆₀ measurements are shown, and nothing else decides them', () => {
    expect(prediction('c60').minLevel).toBe('beginner')
    expect(prediction('c60-wavelength').minLevel).toBe('intermediate')
    for (const id of ['c60', 'c60-wavelength']) {
      const p = prediction(id)
      expect(p.evidence([]), id).toEqual({ kind: 'none' })
      expect(p.evidence([run('both', 2000), { published: 'davisson-germer' }]), id).toEqual({ kind: 'none' })
      expect(p.evidence([{ published: 'c60' }]), id).toEqual({ kind: 'decided' })
      expect(p.hint?.([run('both', 10)]), id).toBe('Show the C₆₀ measurements to test this prediction.')
      expect(p.hint?.([run('both', 10), { published: 'c60' }]), id).toBeNull()
    }
  })

  it('leave the simulation’s predictions to the runs: a look at either published data set decides none of them', () => {
    const published = new Set(['davisson-germer', 'c60', 'c60-wavelength'])
    const looks = [{ published: 'davisson-germer' }, { published: 'c60' }] as const
    for (const p of PREDICTIONS.filter((q) => !published.has(q.id))) expect(p.evidence(looks), p.id).toEqual({ kind: 'none' })
    expect(prediction('stripes').evidence([...looks, run('both', 3000)])).toEqual(prediction('stripes').evidence([run('both', 3000)]))
  })
})
