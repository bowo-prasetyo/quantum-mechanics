/**
 * Far-field (Fraunhofer) two-slit diffraction, and the de Broglie wavelength
 * of the electrons sent through the slits.
 *
 * Each slit of width a, centred at ±d/2, sends an amplitude to the screen
 *   A±(θ) = sinc(π a sin θ / λ) · exp(± iπ d sin θ / λ),
 * with sinc(u) = sin(u)/u. With both slits open and no which-path information
 * the amplitudes add, |A₊ + A₋|² = 4 sinc²(β) cos²(γ), β = π a sin θ/λ,
 * γ = π d sin θ/λ. With which-path information the probabilities add instead:
 * |A₊|² + |A₋|² = 2 sinc²(β), the incoherent sum of the two single-slit
 * patterns. Positions on a flat screen at distance L are x = L tan θ.
 *
 * Model boundaries (docs/science/SCIENTIFIC_VALIDATION.md): far field,
 * monochromatic source, ideal slits and screen, no decoherence except the
 * which-path setting. Units: metres.
 */

import { ELECTRON_MASS, PLANCK, SPEED_OF_LIGHT, electronvoltsToJoules } from './constants'

/** Which openings contribute, and whether which-path information exists. */
export type SlitSetting = 'both' | 'left' | 'right' | 'which-path'

export interface TwoSlitSetup {
  /** de Broglie wavelength λ, m. */
  readonly wavelength: number
  /** Centre-to-centre slit separation d, m. */
  readonly separation: number
  /** Width of each slit a, m. */
  readonly width: number
  /** Distance from the slits to the screen L, m. */
  readonly screenDistance: number
}

function assertSetup(setup: TwoSlitSetup): void {
  const { wavelength, separation, width, screenDistance } = setup
  for (const [name, value] of Object.entries({ wavelength, separation, width, screenDistance })) {
    if (!(value > 0) || !Number.isFinite(value)) throw new RangeError(`${name} must be a positive length.`)
  }
  if (!(width < separation)) throw new RangeError('The slits must be narrower than their separation, or they overlap.')
}

/** sin(u)/u, with its limit 1 at u = 0. */
export function sinc(u: number): number {
  return Math.abs(u) < 1e-8 ? 1 - (u * u) / 6 : Math.sin(u) / u
}

/** sin θ for a point at x on a flat screen at distance L. */
function sinTheta(x: number, screenDistance: number): number {
  return x / Math.hypot(x, screenDistance)
}

/**
 * Relative detection intensity at screen position x (m), normalised so that
 * one slit alone gives 1 at the centre: both slits coherently give up to 4, and
 * which-path information gives 2 at the centre.
 */
export function twoSlitIntensity(setup: TwoSlitSetup, setting: SlitSetting, x: number): number {
  assertSetup(setup)
  const s = sinTheta(x, setup.screenDistance)
  const envelope = sinc((Math.PI * setup.width * s) / setup.wavelength) ** 2
  switch (setting) {
    case 'left':
    case 'right':
      return envelope
    case 'which-path':
      return 2 * envelope
    case 'both':
      return 4 * envelope * Math.cos((Math.PI * setup.separation * s) / setup.wavelength) ** 2
  }
}

/** Distance between neighbouring bright fringes in the small-angle limit, λL/d (m). */
export function fringeSpacing(setup: TwoSlitSetup): number {
  assertSetup(setup)
  return (setup.wavelength * setup.screenDistance) / setup.separation
}

/** Half-width of the central single-slit envelope (its first zero) in the small-angle limit, λL/a (m). */
export function envelopeHalfWidth(setup: TwoSlitSetup): number {
  assertSetup(setup)
  return (setup.wavelength * setup.screenDistance) / setup.width
}

/**
 * De Broglie wavelength λ = h/p (m) of an electron with kinetic energy K (eV),
 * using the relativistic momentum p = √(K² + 2K mc²)/c, which differs from the
 * non-relativistic √(2mK) by less than 0.05% below 1 keV.
 */
export function electronWavelength(kineticEnergyEv: number): number {
  if (!(kineticEnergyEv > 0) || !Number.isFinite(kineticEnergyEv)) throw new RangeError('The kinetic energy must be positive.')
  const k = electronvoltsToJoules(kineticEnergyEv)
  const restEnergy = ELECTRON_MASS * SPEED_OF_LIGHT ** 2
  const momentum = Math.sqrt(k * k + 2 * k * restEnergy) / SPEED_OF_LIGHT
  return PLANCK / momentum
}

/**
 * De Broglie wavelength λ = h/(Mv) (m) of a whole body of mass M (kg) moving at
 * speed v (m/s), slow enough that relativity can be neglected. For a molecule,
 * M is the mass of the whole molecule: it moves, and interferes, as one body.
 * Speeds are limited to 5 % of c, where γ − 1 < 0.13 %.
 */
export function deBroglieWavelength(mass: number, speed: number): number {
  if (!(mass > 0) || !Number.isFinite(mass)) throw new RangeError('The mass must be positive.')
  if (!(speed > 0) || !Number.isFinite(speed) || speed > 0.05 * SPEED_OF_LIGHT) throw new RangeError('The speed must be positive and at most 5 % of the speed of light.')
  return PLANCK / (mass * speed)
}

/**
 * The detection probability in each of `bins` equal bins across the screen
 * from −halfWidth to +halfWidth (m): the intensity integrated over each bin by
 * Simpson's rule on `perBin` sub-intervals, normalised to sum to 1 on this
 * finite screen.
 */
export function binnedDetectionProbabilities(setup: TwoSlitSetup, setting: SlitSetting, halfWidth: number, bins: number, perBin = 16): number[] {
  if (!(halfWidth > 0)) throw new RangeError('The screen needs a positive half-width.')
  if (!Number.isInteger(bins) || bins < 2) throw new RangeError('At least two bins are needed.')
  if (!Number.isInteger(perBin) || perBin < 2 || perBin % 2) throw new RangeError('Simpson’s rule needs an even number of sub-intervals.')
  const width = (2 * halfWidth) / bins
  const h = width / perBin
  const weights = Array.from({ length: bins }, (_, b) => {
    const start = -halfWidth + b * width
    let sum = 0
    for (let k = 0; k <= perBin; k++) sum += (k === 0 || k === perBin ? 1 : k % 2 ? 4 : 2) * twoSlitIntensity(setup, setting, start + k * h)
    return (sum * h) / 3
  })
  const total = weights.reduce((s, w) => s + w, 0)
  return weights.map((w) => w / total)
}
