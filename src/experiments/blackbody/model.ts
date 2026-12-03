import {
  fractionInBand, planckSpectralRadiance, quantisedModeEnergy, radiantExitance, rayleighJeansSpectralRadiance, stepOverKT, wienPeakWavelength,
} from '@/physics'

/**
 * The blackbody page’s model: the light from an ideal blackbody at one
 * temperature, from Planck’s law, with the classical Rayleigh–Jeans law for
 * comparison (src/physics/blackbody.ts). The page works in nm, kelvin and
 * W m⁻² sr⁻¹ nm⁻¹; the conversions from the engine’s SI units are here, in
 * tested functions.
 */

/** Temperature, in K: from room temperature to well above the hottest filaments. */
export const TEMPERATURE = { min: 300, max: 10000, step: 100 } as const
export const DEFAULT_TEMPERATURE = 3000

/** The wavelengths plotted, in nm, on a logarithmic axis: ultraviolet to far infrared. */
export const WAVELENGTHS = { from: 100, to: 100_000 } as const

/** Visible light, taken here as 380 to 750 nm: a common convention, since the eye’s limits are gradual. */
export const VISIBLE = { from: 380, to: 750 } as const

/** How the spectrum’s vertical axis is drawn. */
export type RadianceScale = 'relative' | 'log'
export const readScale = (value: unknown): RadianceScale | null => (value === 'relative' || value === 'log' ? value : null)

const NM = 1e-9

/** Planck’s spectral radiance at λ nm, in W m⁻² sr⁻¹ nm⁻¹. */
export const radiance = (wavelengthNm: number, temperature: number) => planckSpectralRadiance(wavelengthNm * NM, temperature) * NM

/** The classical (Rayleigh–Jeans) spectral radiance at λ nm, in W m⁻² sr⁻¹ nm⁻¹. */
export const classicalRadiance = (wavelengthNm: number, temperature: number) => rayleighJeansSpectralRadiance(wavelengthNm * NM, temperature) * NM

/** The wavelength of brightest emission, in nm. */
export const peakWavelength = (temperature: number) => wienPeakWavelength(temperature) / NM

/** The radiance at the peak, in W m⁻² sr⁻¹ nm⁻¹. */
export const peakRadiance = (temperature: number) => radiance(peakWavelength(temperature), temperature)

/** Total power radiated per square metre of surface, σT⁴, in kW/m². */
export const totalPower = (temperature: number) => radiantExitance(temperature) / 1000

/** The fraction of the power emitted as visible light. */
export const visibleFraction = (temperature: number) => fractionInBand(VISIBLE.from * NM, VISIBLE.to * NM, temperature)

/** One step of energy hf at λ nm, in units of kT. */
export const stepSize = (wavelengthNm: number, temperature: number) => stepOverKT(wavelengthNm * NM, temperature)

/** The average energy of a mode at λ nm, in units of kT, when energy comes in steps of hf. Classically it is 1. */
export const modeEnergy = (wavelengthNm: number, temperature: number) => quantisedModeEnergy(stepSize(wavelengthNm, temperature))

/** One look at a setup: the temperature, whether the classical prediction was shown, and which level’s readouts were on. */
export interface BlackbodyView {
  readonly temperature: number
  readonly classical: boolean
  readonly intermediate: boolean
  readonly advanced: boolean
}
