import { UNPOLARISED_PROBABILITY_UP, measure, probabilityUp, spinBasis, spinUp, type Ket, type Random } from '@/physics'

/**
 * The Stern–Gerlach page’s model: spin-½ atoms from an oven pass through one,
 * two or three magnets, each measuring the spin along its own axis
 * (src/physics/spin.ts). Every outcome is drawn from the Born probabilities by
 * the page’s seeded generator, so a seed and the same presses replay a run.
 *
 * - one: a single magnet along z, fed straight from the oven.
 * - two: a magnet along z whose down beam is blocked, then a magnet turned by θ.
 * - three: as two, with the second magnet’s down beam blocked too, then a third magnet along z.
 *
 * The oven’s atoms are unpolarised: each enters as up or down along z with
 * probability ½, which gives the same statistics along every axis as any
 * other description of an unpolarised beam (spin.ts).
 */
export type Setup = 'one' | 'two' | 'three'
export const SETUPS: readonly Setup[] = ['one', 'two', 'three']
export const isSetup = (value: unknown): value is Setup => typeof value === 'string' && (SETUPS as readonly string[]).includes(value)

/** The turned magnet’s angle from z, in degrees. */
export const ANGLE = { min: 0, max: 180, step: 15 } as const
export const DEFAULTS = { setup: 'two' as Setup, angle: 90 }

export type Outcome = 0 | 1

/** Where an atom lands on the screen: y along the last magnet’s axis, in units of the full deflection, and x across it. */
export interface Hit {
  readonly outcome: Outcome
  readonly x: number
  readonly y: number
}

/** One press of a Send button: a batch of atoms, all with one setup. */
export interface AtomRun {
  readonly setup: Setup
  /** Degrees; ignored by the one-magnet setup. */
  readonly angle: number
  /** Atoms that left the oven. */
  readonly sent: number
  /** Atoms stopped by a block. */
  readonly blocked: number
  /** Atoms that reached the screen. */
  readonly hits: readonly Hit[]
}

/** Spread of each spot on the screen, as a standard deviation in units of the full deflection: the beam’s own width. */
export const SPOT_SPREAD = 0.07
/** Width of the beam across the screen, in the same units. */
export const BEAM_WIDTH = 0.28

const radians = (degrees: number) => (degrees * Math.PI) / 180

interface Magnet {
  /** Degrees from z. */
  readonly axis: number
  /** True when the down beam is blocked after this magnet. */
  readonly blockDown: boolean
}

/** The magnets of a setup, in order; the last one sends atoms to the screen. */
export function magnets(setup: Setup, angle: number): readonly Magnet[] {
  if (setup === 'one') return [{ axis: 0, blockDown: false }]
  if (setup === 'two') return [{ axis: 0, blockDown: true }, { axis: angle, blockDown: false }]
  return [{ axis: 0, blockDown: true }, { axis: angle, blockDown: true }, { axis: 0, blockDown: false }]
}

/** The axis of the magnet in front of the screen, in degrees. */
export const screenAxis = (setup: Setup, angle: number) => magnets(setup, angle).at(-1)!.axis

/** Exact probability that an atom reaching the screen lands in the up spot. */
export function probabilityUpOnScreen(setup: Setup, angle: number): number {
  if (setup === 'one') return UNPOLARISED_PROBABILITY_UP
  // Two: prepared up along z, measured along θ. Three: prepared up along θ by the second block, measured along z.
  return probabilityUp(0, radians(angle))
}

/** Exact fraction of the oven’s atoms that reach the screen. */
export function fractionReachingScreen(setup: Setup, angle: number): number {
  if (setup === 'one') return 1
  if (setup === 'two') return UNPOLARISED_PROBABILITY_UP
  return UNPOLARISED_PROBABILITY_UP * probabilityUp(0, radians(angle))
}

/** A standard normal number, by the Box–Muller method, from two of the generator’s numbers. */
function normal(random: Random): number {
  const u = 1 - random.next()
  const v = random.next()
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v)
}

/** Send `count` atoms from the oven through a setup. */
export function sendAtoms(setup: Setup, angle: number, count: number, random: Random): AtomRun {
  if (!Number.isInteger(count) || count < 1) throw new RangeError('Send a positive whole number of atoms.')
  const path = magnets(setup, angle)
  const hits: Hit[] = []
  let blocked = 0
  for (let n = 0; n < count; n++) {
    let state: Ket = spinUp(random.next() < UNPOLARISED_PROBABILITY_UP ? 0 : Math.PI)
    let stopped = false
    for (let m = 0; m < path.length; m++) {
      const magnet = path[m]!
      const result = measure(state, spinBasis(radians(magnet.axis)), random)
      state = result.after
      if (m === path.length - 1) {
        const outcome = result.outcome as Outcome
        hits.push({ outcome, x: BEAM_WIDTH * normal(random), y: (outcome === 0 ? 1 : -1) + SPOT_SPREAD * normal(random) })
      } else if (magnet.blockDown && result.outcome === 1) {
        stopped = true
        break
      }
    }
    if (stopped) blocked += 1
  }
  return { setup, angle, sent: count, blocked, hits }
}

/** True when two runs used the same apparatus: the angle matters only with two or three magnets. */
export const sameApparatus = (a: { setup: Setup; angle: number }, b: { setup: Setup; angle: number }) => a.setup === b.setup && (a.setup === 'one' || Math.abs(a.angle - b.angle) < 1e-9)
