import {
  ELECTRON_MASS, EV_OVER_HBAR_PER_FS, abs2, boxEnergy, boxState, boxSuperpositionAt, boxSuperpositionMeanPosition, joulesToElectronvolts, type BoxSuperposition, type Complex,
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

/** One look at a setup: the width and state, and how long time has been played with it, in fs. */
export interface BoxView {
  readonly width: number
  readonly state: BoxStateChoice
  readonly played: number
}
