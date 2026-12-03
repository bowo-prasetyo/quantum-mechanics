import {
  HBAR_C_EV_NM, packetPairPositionDensity, packetPairPositionSpread, packetPairWavenumberDensity, packetPairWavenumberSpread, sampleFromTable, tabulateDensity,
  uniformGrid, type DensityTable, type PacketPair, type Random,
} from '@/physics'

/**
 * The measurement page’s model: many particles, each prepared in the same
 * state, one Gaussian packet or two (src/physics/position-momentum.ts). Each
 * particle is measured once, for its position or for its momentum, and then
 * discarded; no particle has both measured. Every result is drawn from the
 * Born-rule density, |ψ(x)|² or |φ(p)|², by the page’s seeded generator, so a
 * seed and the same presses replay a run.
 *
 * Positions are in nm and momenta in eV/c (p = ħk, ħc ≈ 197.327 eV nm).
 */
export type Packets = 'one' | 'two'
export const PACKETS: readonly Packets[] = ['one', 'two']
export const isPackets = (value: unknown): value is Packets => typeof value === 'string' && (PACKETS as readonly string[]).includes(value)

export type Quantity = 'position' | 'momentum'
export const QUANTITIES: readonly Quantity[] = ['position', 'momentum']
export const isQuantity = (value: unknown): value is Quantity => typeof value === 'string' && (QUANTITIES as readonly string[]).includes(value)

/** Each packet’s position spread σ, in nm. */
export const WIDTH = { min: 0.5, max: 2, step: 0.25 } as const
/** With two packets, their centres are at ±3 nm. */
export const HALF_SEPARATION = 3
export const DEFAULTS = { packets: 'one' as Packets, width: 1, quantity: 'position' as Quantity }

/**
 * The ranges results can fall in and the histograms show: ±10 nm and ±800 eV/c.
 * They hold all but less than 10⁻³ of the probability at every setting
 * (model.test.ts): the widest position density, two packets of 2 nm, ends
 * 3.5σ beyond its centres, and the widest momentum density, σ = 0.5 nm with
 * σ_p ≈ 197 eV/c, ends beyond 4σ_p. A result is drawn from the density inside them.
 */
export const RANGE: Record<Quantity, number> = { position: 10, momentum: 800 }
export const BINS = 50

/** A prepared state: what every particle in a run shares. */
export interface Setting {
  readonly packets: Packets
  readonly width: number
}

/** One press of a Measure button: a batch of fresh particles, all prepared alike and measured for the same quantity. */
export interface MeasurementRun extends Setting {
  readonly quantity: Quantity
  /** One result per particle: nm for position, eV/c for momentum. */
  readonly values: readonly number[]
}

export const stateFor = (setting: Setting): PacketPair => ({ width: setting.width, halfSeparation: setting.packets === 'two' ? HALF_SEPARATION : 0 })

/** Probability density of a result: per nm for position, per eV/c for momentum. */
export function density(setting: Setting, quantity: Quantity, value: number): number {
  const state = stateFor(setting)
  return quantity === 'position' ? packetPairPositionDensity(state, value) : packetPairWavenumberDensity(state, value / HBAR_C_EV_NM) / HBAR_C_EV_NM
}

/** Exact standard deviation of the results: nm for position, eV/c for momentum. */
export function exactSpread(setting: Setting, quantity: Quantity): number {
  const state = stateFor(setting)
  return quantity === 'position' ? packetPairPositionSpread(state) : HBAR_C_EV_NM * packetPairWavenumberSpread(state)
}

/** ħ/2 in nm eV/c: the least σ_x σ_p allows. */
export const HALF_HBAR = HBAR_C_EV_NM / 2

/** Points in each sampling table: spacing 0.005 nm and 0.4 eV/c, far finer than any feature of the densities. */
const TABLE_POINTS = 4001
const tables = new Map<string, DensityTable>()
function tableFor(setting: Setting, quantity: Quantity): DensityTable {
  const key = `${setting.packets}:${setting.width}:${quantity}`
  let table = tables.get(key)
  if (!table) {
    const { x } = uniformGrid(-RANGE[quantity], RANGE[quantity], TABLE_POINTS)
    table = tabulateDensity(x, x.map((v) => density(setting, quantity, v)))
    tables.set(key, table)
  }
  return table
}

/** Prepare `count` fresh particles in a setting and measure each once. */
export function measureParticles(setting: Setting, quantity: Quantity, count: number, random: Random): MeasurementRun {
  if (!Number.isInteger(count) || count < 1) throw new RangeError('Measure a positive whole number of particles.')
  const table = tableFor(setting, quantity)
  return { packets: setting.packets, width: setting.width, quantity, values: Array.from({ length: count }, () => sampleFromTable(table, random)) }
}

/** Probability that a result falls between a and b, by Simpson’s rule on 400 intervals. */
export function probabilityBetween(setting: Setting, quantity: Quantity, a: number, b: number): number {
  const n = 400
  const h = (b - a) / n
  let sum = density(setting, quantity, a) + density(setting, quantity, b)
  for (let i = 1; i < n; i++) sum += (i % 2 ? 4 : 2) * density(setting, quantity, a + i * h)
  return (sum * h) / 3
}

/** Width of one histogram bin: 0.4 nm or 32 eV/c. */
export const binWidth = (quantity: Quantity) => (2 * RANGE[quantity]) / BINS
/** The bin a result falls in, 0 to BINS − 1. */
export const binOf = (quantity: Quantity, value: number) => Math.min(BINS - 1, Math.max(0, Math.floor((value + RANGE[quantity]) / binWidth(quantity))))

export function histogram(quantity: Quantity, values: readonly number[]): number[] {
  const counts = new Array<number>(BINS).fill(0)
  for (const v of values) counts[binOf(quantity, v)]! += 1
  return counts
}

/** The probability of a result in each bin: the model’s histogram. */
export function binProbabilities(setting: Setting, quantity: Quantity): number[] {
  const w = binWidth(quantity)
  return Array.from({ length: BINS }, (_, b) => probabilityBetween(setting, quantity, -RANGE[quantity] + b * w, -RANGE[quantity] + (b + 1) * w))
}

export const sampleMean = (values: readonly number[]) => (values.length ? values.reduce((s, v) => s + v, 0) / values.length : null)

/** The sample standard deviation, with N − 1: null for fewer than two results. */
export function sampleSpread(values: readonly number[]): number | null {
  if (values.length < 2) return null
  const mean = sampleMean(values)!
  return Math.sqrt(values.reduce((s, v) => s + (v - mean) ** 2, 0) / (values.length - 1))
}

export const sameSetting = (a: Setting, b: Setting) => a.packets === b.packets && Math.abs(a.width - b.width) < 1e-9

/** Results of every run with this setting and quantity, in order. */
export const resultsAt = (runs: readonly MeasurementRun[], setting: Setting, quantity: Quantity) =>
  runs.flatMap((run) => (run.quantity === quantity && sameSetting(run, setting) ? run.values : []))
