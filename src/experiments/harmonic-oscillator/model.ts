import {
  ELECTRON_MASS, ELEMENTARY_CHARGE, EV_OVER_HBAR_PER_FS, HBAR, coherentDensity, coherentMeanEnergy, coherentMeanPosition, oscillatorEnergy, oscillatorState,
  oscillatorSuperpositionDensity, oscillatorSuperpositionMeanPosition, oscillatorTurningPoint, probabilityBeyondTurningPoints,
} from '@/physics'

/**
 * The harmonic-oscillator page’s model: one electron held by a spring-like
 * force, V = ½kx², in exact closed form (src/physics/oscillator.ts). The page
 * works in nm, fs and eV; the conversions from the engine’s units (x₀, ħω,
 * θ = ωt) are here, in tested functions.
 */

/** Spring stiffness k, in eV/nm². */
export const STIFFNESS = { min: 0.25, max: 4, step: 0.25 } as const
export const DEFAULT_STIFFNESS = 1

/** A single energy state, n = 0 to 5, the equal superposition of n = 0 and 1, or a coherent state. */
export type OscillatorChoice = 0 | 1 | 2 | 3 | 4 | 5 | 'mix' | 'coherent'
export const LEVELS = [0, 1, 2, 3, 4, 5] as const
export const STATE_CHOICES: readonly OscillatorChoice[] = [...LEVELS, 'mix', 'coherent']

export function readStateChoice(value: unknown): OscillatorChoice | null {
  if (value === 'mix' || value === 'coherent') return value
  return typeof value === 'string' && /^[0-5]$/.test(value) ? (Number(value) as OscillatorChoice) : null
}

/** The coherent state is the ground state released from rest two x₀ from the centre. */
export const COHERENT_DISPLACEMENT = 2

/** ħ²/m for an electron, in eV nm². */
export const HBAR2_OVER_M_EV_NM2 = (HBAR ** 2 / ELECTRON_MASS / ELEMENTARY_CHARGE) * 1e18

/** ħω = ħ√(k/m), in eV, for a stiffness in eV/nm². */
export const quantum = (stiffness: number) => Math.sqrt(stiffness * HBAR2_OVER_M_EV_NM2)
/** The oscillator length x₀ = √(ħ/mω), in nm. */
export const lengthScale = (stiffness: number) => Math.sqrt(HBAR2_OVER_M_EV_NM2 / quantum(stiffness))
/** The classical period 2π/ω, in fs. */
export const period = (stiffness: number) => (2 * Math.PI) / (quantum(stiffness) * EV_OVER_HBAR_PER_FS)

/** Eₙ in eV. */
export const levelEnergy = (n: number, stiffness: number) => oscillatorEnergy(n) * quantum(stiffness)

/** Mean energy of a choice, in eV: Eₙ, the average of E₀ and E₁, or the coherent state’s. */
export function meanEnergy(choice: OscillatorChoice, stiffness: number): number {
  if (choice === 'mix') return quantum(stiffness)
  if (choice === 'coherent') return coherentMeanEnergy(COHERENT_DISPLACEMENT) * quantum(stiffness)
  return levelEnergy(choice, stiffness)
}

const theta = (stiffness: number, tFs: number) => (2 * Math.PI * tFs) / period(stiffness)

/** |Ψ(x, t)|² in 1/nm, at x nm from the centre and t fs. */
export function density(choice: OscillatorChoice, stiffness: number, xNm: number, tFs: number): number {
  const x0 = lengthScale(stiffness)
  const xi = xNm / x0
  if (choice === 'mix') return oscillatorSuperpositionDensity([0, 1], theta(stiffness, tFs), xi) / x0
  if (choice === 'coherent') return coherentDensity(COHERENT_DISPLACEMENT, theta(stiffness, tFs), xi) / x0
  return oscillatorState(choice, xi) ** 2 / x0
}

/** ⟨x⟩ in nm at t fs. */
export function meanPosition(choice: OscillatorChoice, stiffness: number, tFs: number): number {
  const x0 = lengthScale(stiffness)
  if (choice === 'mix') return oscillatorSuperpositionMeanPosition([0, 1], theta(stiffness, tFs)) * x0
  if (choice === 'coherent') return coherentMeanPosition(COHERENT_DISPLACEMENT, theta(stiffness, tFs)) * x0
  return 0
}

/** The classical turning point of level n, in nm: where ½kx² = Eₙ. */
export const turningPoint = (n: number, stiffness: number) => oscillatorTurningPoint(n) * lengthScale(stiffness)

/** Probability of finding level n beyond its classical turning points. */
export const beyondTurningPoints = (n: number) => probabilityBeyondTurningPoints(n)

/** The potential ½kx², in eV. */
export const potential = (stiffness: number, xNm: number) => 0.5 * stiffness * xNm * xNm

/** One look at a setup: the stiffness, the state, the time played with it in fs, and whether Advanced readouts were shown. */
export interface OscillatorView {
  readonly stiffness: number
  readonly state: OscillatorChoice
  readonly played: number
  readonly advanced: boolean
}
