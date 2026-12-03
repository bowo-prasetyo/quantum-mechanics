import { frequencyFromWavelength, maxKineticEnergyEv, photonEnergyEv, relativeEmissionRate, stoppingVoltage, thresholdWavelengthNm } from '@/physics'

/**
 * The photoelectric page’s model: light of one wavelength falls on an ideal
 * surface with a single work function, in Einstein’s model
 * (src/physics/photoemission.ts). The surface is not a named metal: work
 * functions depend on the surface and its preparation, so the learner chooses
 * one. The page’s only measured values are Millikan’s, in published.ts.
 */
export const WAVELENGTH = { min: 200, max: 700, step: 10 } as const
/** Brightness: photons arriving per second, as a percentage of the lamp’s maximum. */
export const BRIGHTNESS = { min: 0, max: 100, step: 10 } as const
export const WORK_FUNCTION = { min: 2, max: 5, step: 0.1 } as const
export const DEFAULTS = { wavelength: 650, brightness: 100, workFunction: 2.3 } as const

/** One setup the learner has looked at. */
export interface LightView {
  readonly wavelength: number
  readonly brightness: number
  readonly workFunction: number
}

/** The learner showed Millikan’s published measurements. */
export interface PublishedLook {
  readonly published: true
}

/** Everything the learner has looked at: setups of the model, and the published data. */
export type Look = LightView | PublishedLook

export const isLight = (look: Look): look is LightView => !('published' in look)

export interface Emission {
  readonly frequency: number
  readonly photonEnergy: number
  /** K_max in eV, or null when no electron leaves. */
  readonly maxKinetic: number | null
  readonly stoppingVoltage: number | null
  /** Electrons leaving per second, as a percentage of the most the lamp can eject. */
  readonly rate: number
  readonly thresholdWavelength: number
}

export function emissionFor(view: LightView): Emission {
  const frequency = frequencyFromWavelength(view.wavelength)
  return {
    frequency,
    photonEnergy: photonEnergyEv(frequency),
    maxKinetic: maxKineticEnergyEv(frequency, view.workFunction),
    stoppingVoltage: stoppingVoltage(frequency, view.workFunction),
    rate: relativeEmissionRate(frequency, view.workFunction, view.brightness),
    thresholdWavelength: thresholdWavelengthNm(view.workFunction),
  }
}

/**
 * An approximate display colour for a wavelength, for the lamp swatch only
 * (not physics): a piecewise-linear fit to the visible spectrum, dimmed
 * towards its ends; null outside 380–700 nm, where the eye sees nothing.
 */
export function displayColour(wavelengthNm: number): string | null {
  const w = wavelengthNm
  if (w < 380 || w > 700) return null
  let r = 0
  let g = 0
  let b = 0
  if (w < 440) { r = (440 - w) / 60; b = 1 }
  else if (w < 490) { g = (w - 440) / 50; b = 1 }
  else if (w < 510) { g = 1; b = (510 - w) / 20 }
  else if (w < 580) { r = (w - 510) / 70; g = 1 }
  else if (w < 645) { r = 1; g = (645 - w) / 65 }
  else r = 1
  const fade = w < 420 ? 0.3 + (0.7 * (w - 380)) / 40 : w > 680 ? 0.3 + (0.7 * (700 - w)) / 20 : 1
  const channel = (c: number) => Math.round(255 * c * fade)
  return `rgb(${channel(r)}, ${channel(g)}, ${channel(b)})`
}
