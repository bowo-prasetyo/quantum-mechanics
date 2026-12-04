import { describe, expect, it } from 'vitest'
import { createRandom } from './random'
import { sampleCounts } from './sampling'
import { chiSquare, chiSquareCritical, eventsToDistinguishDistributions } from './statistics'
import { ATOMIC_MASS_CONSTANT, ELECTRON_MASS, ELEMENTARY_CHARGE } from './constants'
import {
  binnedDetectionProbabilities, deBroglieWavelength, electronWavelength, envelopeHalfWidth, fringeSpacing, sinc, twoSlitIntensity, type TwoSlitSetup,
} from './diffraction'

const setup: TwoSlitSetup = { wavelength: 50e-12, separation: 270e-9, width: 60e-9, screenDistance: 1 }
const Z_4 = 3.719

describe('two-slit far-field intensity (benchmarks from the validation policy)', () => {
  it('rejects slits that overlap and lengths that are not positive', () => {
    expect(() => twoSlitIntensity({ ...setup, width: 300e-9 }, 'both', 0)).toThrow(RangeError)
    expect(() => twoSlitIntensity({ ...setup, wavelength: 0 }, 'both', 0)).toThrow(RangeError)
  })

  it('is 4 sinc²(β) cos²(γ) with both slits open, from the sum of the two slits’ amplitudes', () => {
    for (const x of [0, 1e-5, 1.3e-4, -4.2e-4, 9e-4]) {
      const s = x / Math.hypot(x, 1)
      const beta = (Math.PI * setup.width * s) / setup.wavelength
      const gamma = (Math.PI * setup.separation * s) / setup.wavelength
      // |e^{iγ} + e^{−iγ}|² sinc²β, written independently.
      const sum = { re: 2 * Math.cos(gamma), im: 0 }
      expect(twoSlitIntensity(setup, 'both', x)).toBeCloseTo((sum.re ** 2 + sum.im ** 2) * sinc(beta) ** 2, 12)
    }
  })

  it('gives the single-slit pattern with one slit closed, the same for either slit', () => {
    for (const x of [0, 2e-4, -6e-4]) {
      expect(twoSlitIntensity(setup, 'left', x)).toBe(twoSlitIntensity(setup, 'right', x))
      expect(twoSlitIntensity(setup, 'left', x)).toBeCloseTo(twoSlitIntensity(setup, 'both', x) / (4 * Math.cos((Math.PI * setup.separation * (x / Math.hypot(x, 1))) / setup.wavelength) ** 2), 10)
    }
  })

  it('gives the incoherent sum of the two single-slit patterns with which-path information', () => {
    for (const x of [0, 1.7e-4, -5e-4]) expect(twoSlitIntensity(setup, 'which-path', x)).toBeCloseTo(twoSlitIntensity(setup, 'left', x) + twoSlitIntensity(setup, 'right', x), 14)
  })

  it('puts bright fringes λL/d apart at small angles', () => {
    const spacing = fringeSpacing(setup)
    expect(spacing).toBeCloseTo(50e-12 / 270e-9, 15)
    // Maxima of cos² sit at x ≈ mλL/d; check the first few against the exact cos² factor.
    for (const m of [1, 2, 3]) {
      const s = (m * spacing) / Math.hypot(m * spacing, 1)
      expect(Math.cos((Math.PI * setup.separation * s) / setup.wavelength) ** 2).toBeGreaterThan(1 - 1e-6)
    }
    expect(envelopeHalfWidth(setup)).toBeCloseTo(50e-12 / 60e-9, 15)
  })

  it('tends to pure cos² fringes as the slits become very narrow', () => {
    const narrow = { ...setup, width: 1e-12 }
    for (const x of [3e-4, 7e-4]) {
      const s = x / Math.hypot(x, 1)
      expect(twoSlitIntensity(narrow, 'both', x)).toBeCloseTo(4 * Math.cos((Math.PI * setup.separation * s) / setup.wavelength) ** 2, 6)
    }
  })

  it('bins a normalised distribution on the finite screen, symmetric about the centre', () => {
    const p = binnedDetectionProbabilities(setup, 'both', 1.5e-3, 60)
    expect(p.reduce((s, v) => s + v, 0)).toBeCloseTo(1, 12)
    for (let b = 0; b < 30; b++) expect(p[b]).toBeCloseTo(p[59 - b]!, 12)
  })

  it('converges in its quadrature: doubling Simpson’s sub-intervals changes the bins by less than 1e-7', () => {
    // 1e-7 is far below the sampling spread of any run the page draws (about 1/√N ≈ 1e-3 per bin for 10⁶ detections).
    const coarse = binnedDetectionProbabilities(setup, 'both', 1.5e-3, 60, 16)
    const fine = binnedDetectionProbabilities(setup, 'both', 1.5e-3, 60, 32)
    expect(Math.max(...coarse.map((c, i) => Math.abs(c - fine[i]!)))).toBeLessThan(1e-7)
  })

  it('draws detections whose histogram converges to the binned intensity (safeguard 4)', () => {
    const p = binnedDetectionProbabilities(setup, 'both', 1.5e-3, 60)
    for (const seed of [1, 2, 3]) {
      const counts = sampleCounts(p, 50000, createRandom(seed))
      // Bins with tiny expected counts are merged into their neighbour so the χ² approximation holds.
      expect(chiSquare(counts, p), `seed ${seed}`).toBeLessThan(chiSquareCritical(59, Z_4))
    }
  })
})

describe('electron wavelength', () => {
  it('matches h/√(2mK) closely at low energy, and the relativistic value at higher energy', () => {
    // Non-relativistic λ for 100 eV is 0.122643 nm; the relativistic factor (1 + K/2mc²)^(−1/2) lowers it to 0.122637 nm.
    expect(electronWavelength(100) * 1e9).toBeCloseTo(0.122637, 5)
    expect(Math.abs(electronWavelength(100) * 1e9 / 0.122643 - 1)).toBeLessThan(1e-4)
    // At 50 keV: 5.4847 pm non-relativistic, divided by √(1 + 50 keV / 1021.998 keV) gives 5.3553 pm.
    expect(electronWavelength(50000) * 1e12).toBeCloseTo(5.3553, 3)
    expect(() => electronWavelength(0)).toThrow(RangeError)
  })

  it('gives h/(Mv) for a whole body, and agrees with the electron’s wavelength at low speed', () => {
    // An electron of 100 eV moves at 5.931 × 10⁶ m/s; h/(m v) is the non-relativistic 0.122643 nm.
    const v = Math.sqrt((2 * 100 * ELEMENTARY_CHARGE) / ELECTRON_MASS)
    expect(deBroglieWavelength(ELECTRON_MASS, v) * 1e9).toBeCloseTo(0.122643, 6)
    // A C₆₀ molecule of 720 u at 220 m/s: 2.519 pm, the 2.5 pm of Arndt et al. (1999).
    expect(deBroglieWavelength(720 * ATOMIC_MASS_CONSTANT, 220) * 1e12).toBeCloseTo(2.519, 3)
    expect(() => deBroglieWavelength(0, 220)).toThrow(RangeError)
    expect(() => deBroglieWavelength(1e-24, 0)).toThrow(RangeError)
    expect(() => deBroglieWavelength(1e-24, 2e7)).toThrow(RangeError)
  })
})

describe('telling two distributions apart', () => {
  it('needs enough detections that most samples from the interference pattern reject the no-interference pattern', () => {
    const both = binnedDetectionProbabilities(setup, 'both', 1.5e-3, 60)
    const incoherent = binnedDetectionProbabilities(setup, 'which-path', 1.5e-3, 60)
    const n = eventsToDistinguishDistributions(both, incoherent)
    expect(n).toBeGreaterThan(20)
    expect(n).toBeLessThan(2000)
    let rejected = 0
    for (let seed = 1; seed <= 40; seed++) {
      const counts = sampleCounts(both, n, createRandom(seed))
      if (chiSquare(counts, incoherent) > chiSquareCritical(59, 1.6448536269514722)) rejected++
    }
    // Designed for about 95% of samples; a fixed set of 40 seeds must reject in at least 34 (85%).
    expect(rejected).toBeGreaterThanOrEqual(34)
  })

  it('rejects identical distributions and impossible outcomes', () => {
    expect(() => eventsToDistinguishDistributions([0.5, 0.5], [0.5, 0.5])).toThrow(RangeError)
    expect(() => eventsToDistinguishDistributions([0.5, 0.5], [1, 0])).toThrow(RangeError)
  })

  it('needs more events the closer the distributions are', () => {
    expect(eventsToDistinguishDistributions([0.6, 0.4], [0.5, 0.5])).toBeGreaterThan(eventsToDistinguishDistributions([0.8, 0.2], [0.5, 0.5]))
  })
})
