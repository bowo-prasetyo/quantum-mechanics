import {
  ELECTRON_HBAR_OVER_2M_NM2_PER_FS, EV_OVER_HBAR_PER_FS, arraysMoments, arraysNorm, crankNicolson, freeGaussian, freeGaussianWidth, gaussianOnGrid,
  probabilityNearEdges, uniformGrid, type ComplexArrays, type CrankNicolson, type GaussianPacket, type Grid,
} from '@/physics'

/**
 * The wave-packet page’s model: a free electron’s Gaussian wave packet,
 * evolved by the Crank–Nicolson solver (src/physics/schrodinger.ts) in nm
 * and fs. The grid and time step are the ones validated against the exact
 * free packet in schrodinger.test.ts and model.test.ts.
 */
export const D = ELECTRON_HBAR_OVER_2M_NM2_PER_FS
/** Kinetic energy of the packet’s mean momentum, eV. */
export const ENERGY = { min: 0, max: 5, step: 0.5 } as const
/** Starting width σ₀, nm: the standard deviation of the position probability. */
export const WIDTH = { min: 0.5, max: 1.5, step: 0.1 } as const
export const DEFAULTS = { energy: 1, width: 0.5 } as const
/** The grid: −10 nm to 40 nm in steps of 0.01 nm. */
export const GRID: Grid = uniformGrid(-10, 40, 5001)
export const TIME_STEP = 0.005
/** A run lasts 15 fs: 3000 steps. */
export const DURATION = 15
export const STEPS = Math.round(DURATION / TIME_STEP)
/** The run stops early if more than this probability comes within 2 nm of the grid’s ends, before the hard walls there could reflect it. */
export const EDGE_MARGIN = 2
export const EDGE_LIMIT = 1e-4
/**
 * Domain rule (scientific validation policy, dispersion): the grid must have
 * at least this many points per wavelength at the packet’s highest significant
 * wave number, k₀ + 4σₖ with σₖ = 1/(2σ₀). model.test.ts checks it at the
 * sliders’ extremes; at 30 points the solver’s dispersion error stays below 1 %.
 */
export const MIN_POINTS_PER_WAVELENGTH = 30

/** The wave number k₀ in 1/nm for a kinetic energy in eV: E/ħ = D k₀². */
export function waveNumber(energyEv: number): number {
  if (!(energyEv >= 0)) throw new RangeError('A kinetic energy cannot be negative.')
  return Math.sqrt((energyEv * EV_OVER_HBAR_PER_FS) / D)
}

/** The centre’s speed p₀/m = 2Dk₀, nm/fs. */
export function groupSpeed(energyEv: number): number {
  return 2 * D * waveNumber(energyEv)
}

export function packetFor(energyEv: number, widthNm: number): GaussianPacket {
  return { centre: 0, width: widthNm, waveNumber: waveNumber(energyEv) }
}

/** Grid points per wavelength at the packet’s highest significant wave number. */
export function pointsPerWavelength(energyEv: number, widthNm: number): number {
  const kMax = waveNumber(energyEv) + 4 / (2 * widthNm)
  const dx = GRID.x[1]! - GRID.x[0]!
  return (2 * Math.PI) / kMax / dx
}

/** The exact width σ(t) of a free packet, nm. */
export function exactWidth(widthNm: number, tFs: number): number {
  return freeGaussianWidth(widthNm, D, tFs)
}

export function exactDensity(energyEv: number, widthNm: number, xNm: number, tFs: number): number {
  const psi = freeGaussian(packetFor(energyEv, widthNm), D, xNm, tFs)
  return psi.re * psi.re + psi.im * psi.im
}

/** One sample of a run, taken every half femtosecond. */
export interface PacketSample {
  readonly time: number
  readonly mean: number
  readonly spread: number
}

/** A packet being evolved: its wave function, the solver and the samples so far. */
export interface PacketEvolution {
  readonly energy: number
  readonly width: number
  readonly psi: ComplexArrays
  readonly samples: PacketSample[]
  steps: number
  /** True once the run reached its end or stopped near the grid’s edges. */
  finished: boolean
  stoppedAtEdge: boolean
  /** Advance by up to `steps` time steps; returns true while the run continues. */
  advance(steps: number): boolean
}

const SAMPLE_EVERY = Math.round(0.5 / TIME_STEP)

export function startEvolution(energyEv: number, widthNm: number): PacketEvolution {
  const psi = gaussianOnGrid(GRID, packetFor(energyEv, widthNm))
  const solver: CrankNicolson = crankNicolson({ grid: GRID, hbarOver2m: D, dt: TIME_STEP })
  const sample = (time: number): PacketSample => ({ time, ...arraysMoments(GRID, psi) })
  const evolution: PacketEvolution = {
    energy: energyEv,
    width: widthNm,
    psi,
    samples: [sample(0)],
    steps: 0,
    finished: false,
    stoppedAtEdge: false,
    advance(count) {
      if (this.finished) return false
      for (let i = 0; i < count && this.steps < STEPS; i++) {
        solver.step(psi)
        this.steps += 1
        if (this.steps % SAMPLE_EVERY === 0) {
          this.samples.push(sample(this.steps * TIME_STEP))
          if (probabilityNearEdges(GRID, psi, EDGE_MARGIN) > EDGE_LIMIT) {
            this.stoppedAtEdge = true
            this.finished = true
            return false
          }
        }
      }
      if (this.steps >= STEPS) this.finished = true
      return !this.finished
    },
  }
  return evolution
}

export function norm(psi: ComplexArrays): number {
  return arraysNorm(GRID, psi)
}

export function edgeProbability(psi: ComplexArrays): number {
  return probabilityNearEdges(GRID, psi, EDGE_MARGIN)
}

/** A finished run, as the predictions see it. */
export interface PacketRun {
  readonly energy: number
  readonly width: number
  /** How long the run lasted, fs. */
  readonly duration: number
  readonly startMean: number
  readonly endMean: number
  /** Width at the end, nm. */
  readonly endSpread: number
}

export function runOf(evolution: PacketEvolution): PacketRun {
  const first = evolution.samples[0]!
  const last = evolution.samples[evolution.samples.length - 1]!
  return { energy: evolution.energy, width: evolution.width, duration: last.time, startMean: first.mean, endMean: last.mean, endSpread: last.spread }
}
