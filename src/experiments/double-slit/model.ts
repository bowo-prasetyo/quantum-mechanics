import {
  binnedDetectionProbabilities, electronWavelength, eventsToDistinguishDistributions, fringeSpacing, tabulateDensity, twoSlitIntensity, uniformGrid,
  type DensityTable, type SlitSetting, type TwoSlitSetup,
} from '@/physics'

/**
 * The double-slit page’s model: electrons of a chosen energy pass two slits
 * 60 nm wide and land on a screen 1 m away, in the far-field model of
 * src/physics/diffraction.ts. Lengths are in metres unless a name says otherwise.
 * The page’s only measured values are Davisson and Germer’s, in published.ts,
 * and Arndt and colleagues’ for C₆₀ molecules, in c60.ts.
 */
export const SLIT_WIDTH = 60e-9
export const SCREEN_DISTANCE = 1
/** The screen shown runs from −1.5 mm to +1.5 mm. */
export const SCREEN_HALF_WIDTH = 1.5e-3
/** Histogram bins across the screen: 30 µm each, so even the closest fringes on the sliders (72 µm apart at 800 eV and 600 nm) span more than two bins. */
export const BINS = 100
/** Electron kinetic energy, eV. */
export const ENERGY = { min: 50, max: 800, step: 50 } as const
/** Distance between the slits’ centres, nm. */
export const SEPARATION = { min: 150, max: 600, step: 30 } as const
export const DEFAULTS = { energy: 200, separation: 270 } as const

export type { SlitSetting }
export const SLIT_SETTINGS: readonly SlitSetting[] = ['both', 'left', 'right', 'which-path']

/** One press of a Send button: electrons, all with the same setup. */
export interface DetectionRun {
  readonly energy: number
  readonly separation: number
  readonly setting: SlitSetting
  /** Where each electron landed, metres from the screen’s centre, in arrival order. */
  readonly positions: readonly number[]
  /** Where each dot is drawn up the screen, 0 to 1: drawn from the same seeded generator, for display only. */
  readonly heights: readonly number[]
}

/** The published data sets the page can show: Davisson and Germer’s electrons, and Arndt and colleagues’ C₆₀ molecules. */
export const DATASETS = ['davisson-germer', 'c60'] as const
export type Dataset = (typeof DATASETS)[number]

/** The learner showed one of the published data sets. */
export interface PublishedLook {
  readonly published: Dataset
}

/** Everything the learner has done: runs of the simulation, and a look at the published data. */
export type Look = DetectionRun | PublishedLook

export const isRun = (look: Look): look is DetectionRun => !('published' in look)

export function setupFor(energy: number, separationNm: number): TwoSlitSetup {
  return { wavelength: electronWavelength(energy), separation: separationNm * 1e-9, width: SLIT_WIDTH, screenDistance: SCREEN_DISTANCE }
}

const cache = new Map<string, readonly number[]>()
/** The probability of a detection in each bin, for a setup: the model’s histogram. */
export function binProbabilities(energy: number, separationNm: number, setting: SlitSetting, wavelength?: number): readonly number[] {
  const key = `${energy}|${separationNm}|${setting}|${wavelength ?? ''}`
  let p = cache.get(key)
  if (!p) {
    const setup = { ...setupFor(energy, separationNm), ...(wavelength ? { wavelength } : {}) }
    p = binnedDetectionProbabilities(setup, setting, SCREEN_HALF_WIDTH, BINS)
    cache.set(key, p)
  }
  return p
}

/** A tabulated density on 3001 points (1 µm apart, over 100 per fringe), for drawing detections by inverse transform. */
export function detectionTable(energy: number, separationNm: number, setting: SlitSetting): DensityTable {
  const setup = setupFor(energy, separationNm)
  const grid = uniformGrid(-SCREEN_HALF_WIDTH, SCREEN_HALF_WIDTH, 3001)
  return tabulateDensity(grid.x, grid.x.map((x) => twoSlitIntensity(setup, setting, x)))
}

/** The bin a position falls in, 0 to BINS − 1. */
export function binOf(x: number): number {
  return Math.min(BINS - 1, Math.max(0, Math.floor(((x + SCREEN_HALF_WIDTH) / (2 * SCREEN_HALF_WIDTH)) * BINS)))
}

export function histogram(positions: readonly number[]): number[] {
  const counts = new Array<number>(BINS).fill(0)
  for (const x of positions) counts[binOf(x)]! += 1
  return counts
}

export function spacing(energy: number, separationNm: number): number {
  return fringeSpacing(setupFor(energy, separationNm))
}

/**
 * Detections needed for a sample from the interference pattern to tell it
 * from the pattern without interference (both slits open, no which-path
 * information, against the incoherent sum), or the other way round.
 */
export function detectionsToTellPatterns(energy: number, separationNm: number, setting: 'both' | 'which-path'): number {
  const coherent = binProbabilities(energy, separationNm, 'both')
  const incoherent = binProbabilities(energy, separationNm, 'which-path')
  return setting === 'both' ? eventsToDistinguishDistributions(coherent, incoherent) : eventsToDistinguishDistributions(incoherent, coherent)
}

const sameSetup = (run: DetectionRun, energy: number, separation: number, setting: SlitSetting) =>
  run.energy === energy && run.separation === separation && run.setting === setting

/** Detections recorded with exactly this setup, over every run. */
export function detectionsWith(runs: readonly DetectionRun[], energy: number, separation: number, setting: SlitSetting): number {
  return runs.reduce((sum, run) => sum + (sameSetup(run, energy, separation, setting) ? run.positions.length : 0), 0)
}

/** Every distinct energy and separation at which this setting has detections. */
export function setupsWith(runs: readonly DetectionRun[], setting: SlitSetting): { energy: number; separation: number; detections: number }[] {
  const groups = new Map<string, { energy: number; separation: number; detections: number }>()
  for (const run of runs) {
    if (run.setting !== setting) continue
    const key = `${run.energy}|${run.separation}`
    const group = groups.get(key) ?? { energy: run.energy, separation: run.separation, detections: 0 }
    group.detections += run.positions.length
    groups.set(key, group)
  }
  return [...groups.values()]
}
