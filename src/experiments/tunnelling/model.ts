import {
  ELECTRON_HBAR2_OVER_2M_EV_NM2, ELECTRON_HBAR_OVER_2M_NM2_PER_FS, EV_OVER_HBAR_PER_FS, arraysNorm, barrierTransmission, crankNicolson, gaussianOnGrid,
  packetTransmission, probabilityNearEdges, uniformGrid, type ComplexArrays, type GaussianPacket, type Grid,
} from '@/physics'

/**
 * The tunnelling page’s model: an electron’s Gaussian wave packet meets a
 * rectangular barrier, evolved by the Crank–Nicolson solver
 * (src/physics/schrodinger.ts) in nm and fs, and compared with the exact
 * transmission of src/physics/barrier.ts averaged over the packet’s energies.
 * model.test.ts checks the solver against that average at the sliders’
 * extremes and at every setting a prediction uses.
 */
export const D = ELECTRON_HBAR_OVER_2M_NM2_PER_FS
/** ħ²/2m for the electron, eV nm². */
export const C = ELECTRON_HBAR2_OVER_2M_EV_NM2
/** Kinetic energy of the packet’s mean momentum, eV. */
export const ENERGY = { min: 0.5, max: 3, step: 0.25 } as const
/** Barrier height V₀, eV. */
export const HEIGHT = { min: 0, max: 4, step: 0.5 } as const
/** Barrier width a, nm. */
export const BARRIER_WIDTH = { min: 0.1, max: 1, step: 0.1 } as const
export const DEFAULTS = { energy: 1, height: 2, width: 0.3 } as const
/** The packet: position spread σ = 2 nm, starting 15 nm before the barrier, which begins at x = 0. */
export const PACKET_SPREAD = 2
export const START = -15
/** The grid: −60 nm to 60 nm in steps of 0.01 nm. */
export const GRID: Grid = uniformGrid(-60, 60, 12001)
export const DX = GRID.x[1]! - GRID.x[0]!
export const TIME_STEP = 0.01
/** A run ends when less than ZONE_LIMIT of the probability is left within ZONE nm of the barrier, after the packet has arrived there. */
export const ZONE = 8
export const ZONE_LIMIT = 1e-4
/** …or stops early if more than EDGE_LIMIT comes within EDGE_MARGIN nm of the grid’s ends, before its hard walls could reflect it. */
export const EDGE_MARGIN = 2
export const EDGE_LIMIT = 1e-4
/** A safety limit no setting on the sliders reaches (model.test.ts). */
export const MAX_STEPS = 20000
/**
 * Domain rule (scientific validation policy, dispersion): at least this many
 * grid points per wavelength at the highest significant wave number,
 * k₀ + 4σₖ with σₖ = 1/(2σ). model.test.ts checks it at the highest energy.
 */
export const MIN_POINTS_PER_WAVELENGTH = 30

/** The wave number k₀ in 1/nm for a kinetic energy in eV. */
export function waveNumber(energyEv: number): number {
  if (!(energyEv >= 0)) throw new RangeError('A kinetic energy cannot be negative.')
  return Math.sqrt((energyEv * EV_OVER_HBAR_PER_FS) / D)
}

export function pointsPerWavelength(energyEv: number): number {
  return (2 * Math.PI) / (waveNumber(energyEv) + 4 / (2 * PACKET_SPREAD)) / DX
}

export function packetFor(energyEv: number): GaussianPacket {
  return { centre: START, width: PACKET_SPREAD, waveNumber: waveNumber(energyEv) }
}

/**
 * The barrier on the grid: V₀ at the nodes with 0 ≤ x < a. Each node stands
 * for a cell of width Δx, so the barrier is exactly a wide; the widths on the
 * slider are whole numbers of cells.
 */
export function barrierNodes(widthNm: number): { first: number; count: number } {
  const first = Math.round((0 - GRID.x[0]!) / DX)
  return { first, count: Math.round(widthNm / DX) }
}

export function potentialOverHbar(heightEv: number, widthNm: number): number[] {
  const v = new Array<number>(GRID.x.length).fill(0)
  const { first, count } = barrierNodes(widthNm)
  for (let k = first; k < first + count; k++) v[k] = heightEv * EV_OVER_HBAR_PER_FS
  return v
}

/** Exact transmission of a plane wave at the packet’s mean energy. */
export function planeWaveTransmission(energyEv: number, heightEv: number, widthNm: number): number {
  return barrierTransmission(energyEv, heightEv, widthNm, C)
}

/** Exact transmission averaged over the packet’s spread of energies: what a run should give. */
export function exactPacketTransmission(energyEv: number, heightEv: number, widthNm: number): number {
  return packetTransmission(waveNumber(energyEv), PACKET_SPREAD, heightEv, widthNm, C)
}

/** Where the probability is: before the barrier, within ZONE of it, and beyond it. */
export interface Split {
  readonly before: number
  readonly beyond: number
  readonly near: number
  readonly total: number
}

export function split(psi: ComplexArrays, widthNm: number): Split {
  const { first, count } = barrierNodes(widthNm)
  const nearFrom = first - Math.round(ZONE / DX)
  const nearTo = first + count + Math.round(ZONE / DX)
  let before = 0
  let beyond = 0
  let near = 0
  for (let k = 0; k < psi.re.length; k++) {
    const p = (psi.re[k]! ** 2 + psi.im[k]! ** 2) * DX
    if (k < first) before += p
    else if (k >= first + count) beyond += p
    if (k >= nearFrom && k < nearTo) near += p
  }
  return { before, beyond, near, total: arraysNorm(GRID, psi) }
}

export interface BarrierEvolution {
  readonly energy: number
  readonly height: number
  readonly width: number
  readonly psi: ComplexArrays
  steps: number
  arrived: boolean
  finished: boolean
  stoppedAtEdge: boolean
  latest: Split
  /** Advance by up to `steps` time steps; returns true while the run continues. */
  advance(steps: number): boolean
}

/** Probabilities are checked every half femtosecond. */
const CHECK_EVERY = Math.round(0.5 / TIME_STEP)

export function startEvolution(energyEv: number, heightEv: number, widthNm: number): BarrierEvolution {
  const psi = gaussianOnGrid(GRID, packetFor(energyEv))
  const solver = crankNicolson({ grid: GRID, hbarOver2m: D, dt: TIME_STEP, potentialOverHbar: potentialOverHbar(heightEv, widthNm) })
  const evolution: BarrierEvolution = {
    energy: energyEv,
    height: heightEv,
    width: widthNm,
    psi,
    steps: 0,
    arrived: false,
    finished: false,
    stoppedAtEdge: false,
    latest: split(psi, widthNm),
    advance(count) {
      if (this.finished) return false
      for (let i = 0; i < count; i++) {
        solver.step(psi)
        this.steps += 1
        if (this.steps % CHECK_EVERY !== 0) continue
        this.latest = split(psi, widthNm)
        if (this.latest.near > 0.01) this.arrived = true
        if (probabilityNearEdges(GRID, psi, EDGE_MARGIN) > EDGE_LIMIT) {
          this.stoppedAtEdge = true
          this.finished = true
          return false
        }
        if ((this.arrived && this.latest.near < ZONE_LIMIT) || this.steps >= MAX_STEPS) {
          this.finished = true
          return false
        }
      }
      return true
    },
  }
  return evolution
}

/** A finished run, as the predictions see it. */
export interface BarrierRun {
  readonly energy: number
  readonly height: number
  readonly width: number
  /** True when the packet left the barrier before the run ended. */
  readonly complete: boolean
  readonly transmitted: number
  readonly reflected: number
}

export function runOf(evolution: BarrierEvolution): BarrierRun {
  const { before, beyond } = evolution.latest
  return {
    energy: evolution.energy,
    height: evolution.height,
    width: evolution.width,
    complete: evolution.finished && !evolution.stoppedAtEdge && evolution.latest.near < ZONE_LIMIT,
    transmitted: beyond,
    reflected: before,
  }
}
