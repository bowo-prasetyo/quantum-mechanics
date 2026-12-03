import {
  ELECTRON_HBAR2_OVER_2M_EV_NM2, ELECTRON_MASS, EV_OVER_HBAR_PER_FS, abs2, boxEnergy, boxState, boxSuperpositionAt, boxSuperpositionMeanPosition, finiteWellBoundStateCount,
  finiteWellDipole, finiteWellEnergy, finiteWellOutsideProbability, finiteWellState, joulesToElectronvolts, type BoxSuperposition, type Complex,
} from '@/physics'

/**
 * The particle-in-a-box page’s model: one electron between infinitely high
 * walls, in exact closed form (src/physics/bound-states.ts). The page works in
 * nm, fs and eV; the conversions are here, in tested functions.
 */
export const WIDTH = { min: 0.2, max: 2, step: 0.1 } as const
export const DEFAULT_WIDTH = 1
/** A single energy state, n = 1 to 5, or the equal superposition of n = 1 and n = 2. */
export type BoxStateChoice = 1 | 2 | 3 | 4 | 5 | 'mix'
export const STATE_CHOICES: readonly BoxStateChoice[] = [1, 2, 3, 4, 5, 'mix']
export const LEVELS = [1, 2, 3, 4, 5] as const

export function readStateChoice(value: unknown): BoxStateChoice | null {
  if (value === 'mix') return 'mix'
  const n = typeof value === 'string' && /^[1-5]$/.test(value) ? Number(value) : NaN
  return Number.isInteger(n) ? (n as BoxStateChoice) : null
}

const MIX: BoxSuperposition = { levels: [1, 2], firstWeight: 0.5, relativePhase: 0 }
const metres = (nm: number) => nm * 1e-9
const seconds = (fs: number) => fs * 1e-15

/** Eₙ in eV for an electron in a box of the given width in nm. */
export function levelEnergy(n: number, widthNm: number): number {
  return joulesToElectronvolts(boxEnergy(n, metres(widthNm), ELECTRON_MASS))
}

/** The wave function Ψ(x, t), in nm^(−1/2), at x nm from the left wall and t fs. */
export function amplitude(choice: BoxStateChoice, widthNm: number, xNm: number, tFs: number): Complex {
  const L = metres(widthNm)
  const scale = Math.sqrt(1e-9)
  if (choice === 'mix') {
    const psi = boxSuperpositionAt(MIX, L, ELECTRON_MASS, metres(xNm), seconds(tFs))
    return { re: psi.re * scale, im: psi.im * scale }
  }
  const phase = -levelEnergy(choice, widthNm) * EV_OVER_HBAR_PER_FS * tFs
  const value = boxState(choice, L, metres(xNm)) * scale
  return { re: value * Math.cos(phase), im: value * Math.sin(phase) }
}

/** |Ψ(x, t)|² in 1/nm. */
export function density(choice: BoxStateChoice, widthNm: number, xNm: number, tFs: number): number {
  return abs2(amplitude(choice, widthNm, xNm, tFs))
}

/** ⟨x⟩ in nm at t fs. */
export function meanPosition(choice: BoxStateChoice, widthNm: number, tFs: number): number {
  if (choice !== 'mix') return widthNm / 2
  return boxSuperpositionMeanPosition(MIX, metres(widthNm), ELECTRON_MASS, seconds(tFs)) * 1e9
}

/**
 * The time in fs over which the picture repeats: for a single state, the
 * period h/Eₙ of its phase (its density never changes); for the
 * superposition, the period h/(E₂ − E₁) of its density.
 */
export function cycleTime(choice: BoxStateChoice, widthNm: number): number {
  const energy = choice === 'mix' ? levelEnergy(2, widthNm) - levelEnergy(1, widthNm) : levelEnergy(choice, widthNm)
  return (2 * Math.PI) / (energy * EV_OVER_HBAR_PER_FS)
}

/*
 * Finite walls (roadmap rank 6): the same box, with walls of height V₀ instead
 * of infinitely high ones, in exact form from src/physics/finite-well.ts. The
 * well runs from 0 to L as before; the engine measures ξ from its centre in
 * units of the half-width a = L/2.
 */

/** Infinitely high walls, or walls of a finite height V₀. */
export type Walls = 'infinite' | 'finite'
export const readWalls = (value: unknown): Walls | null => (value === 'infinite' || value === 'finite' ? value : null)

/** Wall height V₀, in eV. */
export const HEIGHT = { min: 0.5, max: 10, step: 0.5 } as const
export const DEFAULT_HEIGHT = 2

/** The well’s strength z₀ = a√(2mV₀)/ħ, with a = L/2: it alone sets how many states are bound and their shapes. */
export const wellStrength = (widthNm: number, heightEv: number) => (widthNm / 2) * Math.sqrt(heightEv / ELECTRON_HBAR2_OVER_2M_EV_NM2)

/** ħ²/(2ma²) in eV: the engine’s unit of energy for this width. */
const energyUnit = (widthNm: number) => ELECTRON_HBAR2_OVER_2M_EV_NM2 / (widthNm / 2) ** 2

/** How many states the finite well holds: at least one. */
export const boundStateCount = (widthNm: number, heightEv: number) => finiteWellBoundStateCount(wellStrength(widthNm, heightEv))

/** Eₙ in eV with finite walls, or null if the well holds fewer than n states. */
export function finiteLevelEnergy(n: number, widthNm: number, heightEv: number): number | null {
  const z2 = finiteWellEnergy(n, wellStrength(widthNm, heightEv))
  return z2 === null ? null : z2 * energyUnit(widthNm)
}

/** Whether a state choice exists with these walls: the superposition needs two bound states. */
export function isBound(choice: BoxStateChoice, widthNm: number, heightEv: number): boolean {
  return (choice === 'mix' ? 2 : choice) <= boundStateCount(widthNm, heightEv)
}

/**
 * ψₙ in nm^(−1/2) with finite walls, signed to match the infinite box’s
 * sin(nπx/L), which starts positive at the left wall, so that switching the
 * walls never flips the picture. Measured from the centre that sine is
 * cos(πξ/2), −sin(πξ), −cos(3πξ/2), sin(2πξ), …: the sign (−1)^⌊n/2⌋.
 */
const finiteReal = (n: number, widthNm: number, heightEv: number, xNm: number) =>
  (Math.floor(n / 2) % 2 === 0 ? 1 : -1) * finiteWellState(n, wellStrength(widthNm, heightEv), (xNm - widthNm / 2) / (widthNm / 2)) / Math.sqrt(widthNm / 2)

/** Ψ(x, t) with finite walls, in nm^(−1/2), at x nm from the left wall (negative or beyond L inside the walls) and t fs. */
export function finiteAmplitude(choice: BoxStateChoice, widthNm: number, heightEv: number, xNm: number, tFs: number): Complex {
  const levels = choice === 'mix' ? [1, 2] : [choice]
  const weight = choice === 'mix' ? Math.SQRT1_2 : 1
  let re = 0
  let im = 0
  for (const n of levels) {
    const phase = -finiteLevelEnergy(n, widthNm, heightEv)! * EV_OVER_HBAR_PER_FS * tFs
    const value = weight * finiteReal(n, widthNm, heightEv, xNm)
    re += value * Math.cos(phase)
    im += value * Math.sin(phase)
  }
  return { re, im }
}

/** |Ψ(x, t)|² in 1/nm with finite walls. */
export function finiteDensity(choice: BoxStateChoice, widthNm: number, heightEv: number, xNm: number, tFs: number): number {
  return abs2(finiteAmplitude(choice, widthNm, heightEv, xNm, tFs))
}

/** The repeat time in fs with finite walls: h/Eₙ for a single state, h/(E₂ − E₁) for the superposition. */
export function finiteCycleTime(choice: BoxStateChoice, widthNm: number, heightEv: number): number {
  const e = (n: number) => finiteLevelEnergy(n, widthNm, heightEv)!
  const energy = choice === 'mix' ? e(2) - e(1) : e(choice)
  return (2 * Math.PI) / (energy * EV_OVER_HBAR_PER_FS)
}

/** ⟨x⟩ in nm with finite walls: the centre for a single state; for the superposition it swings by a⟨1|ξ|2⟩, starting on the left as with infinite walls. */
export function finiteMeanPosition(choice: BoxStateChoice, widthNm: number, heightEv: number, tFs: number): number {
  if (choice !== 'mix') return widthNm / 2
  const swing = (widthNm / 2) * finiteWellDipole(wellStrength(widthNm, heightEv))
  return widthNm / 2 - swing * Math.cos((2 * Math.PI * tFs) / finiteCycleTime('mix', widthNm, heightEv))
}

/** The probability of finding state n inside the walls, where its energy is below V₀. */
export const probabilityInWalls = (n: number, widthNm: number, heightEv: number) => finiteWellOutsideProbability(n, wellStrength(widthNm, heightEv))

/**
 * One look at a setup: the width, the walls and their height, the state, how
 * long time has been played with it in fs, and whether Intermediate readouts
 * were on.
 */
export interface BoxView {
  readonly width: number
  readonly state: BoxStateChoice
  readonly played: number
  readonly walls: Walls
  readonly height: number
  readonly intermediate: boolean
}
