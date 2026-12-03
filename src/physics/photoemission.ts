/**
 * The photoelectric effect in Einstein’s model: each photon of frequency f
 * carries energy hf; an electron that absorbs one leaves the surface with at
 * most K_max = hf − φ, where φ is the surface’s work function. Below the
 * threshold frequency f₀ = φ/h no electron is emitted, however bright the
 * light. The stopping voltage that halts the fastest electrons is
 * V_s = (hf − φ)/e, so V_s against f is a straight line of slope h/e.
 *
 * In the model the light’s intensity sets how many photons arrive per second,
 * and so how many electrons are emitted, but never K_max. Model boundaries: an
 * ideal surface with one work function; contact potentials, thermal emission
 * and the spread of electron energies inside the metal are outside it.
 * Units: eV, Hz, nm and V, as the names say.
 */

import { ELEMENTARY_CHARGE, PLANCK, SPEED_OF_LIGHT, joulesToElectronvolts } from './constants'

function assertPositive(value: number, name: string): void {
  if (!(value > 0) || !Number.isFinite(value)) throw new RangeError(`${name} must be positive.`)
}

/** f = c/λ, Hz, for a wavelength in nm. */
export function frequencyFromWavelength(wavelengthNm: number): number {
  assertPositive(wavelengthNm, 'The wavelength')
  return SPEED_OF_LIGHT / (wavelengthNm * 1e-9)
}

/** Photon energy hf, eV. */
export function photonEnergyEv(frequencyHz: number): number {
  assertPositive(frequencyHz, 'The frequency')
  return joulesToElectronvolts(PLANCK * frequencyHz)
}

/** Threshold frequency f₀ = φ/h, Hz. */
export function thresholdFrequency(workFunctionEv: number): number {
  assertPositive(workFunctionEv, 'The work function')
  return (workFunctionEv * ELEMENTARY_CHARGE) / PLANCK
}

/** Threshold wavelength c/f₀, nm: light of longer wavelength ejects no electrons. */
export function thresholdWavelengthNm(workFunctionEv: number): number {
  return (SPEED_OF_LIGHT / thresholdFrequency(workFunctionEv)) * 1e9
}

/** K_max = hf − φ, eV, or null below the threshold, where no electron is emitted. */
export function maxKineticEnergyEv(frequencyHz: number, workFunctionEv: number): number | null {
  assertPositive(workFunctionEv, 'The work function')
  const k = photonEnergyEv(frequencyHz) - workFunctionEv
  return k > 0 ? k : null
}

/** Stopping voltage V_s = K_max/e, V, or null below the threshold. */
export function stoppingVoltage(frequencyHz: number, workFunctionEv: number): number | null {
  // K_max in eV divided by e in units of e is K_max in volts.
  return maxKineticEnergyEv(frequencyHz, workFunctionEv)
}

/** The slope of V_s against f in the model, h/e, V s. */
export const STOPPING_VOLTAGE_SLOPE = PLANCK / ELEMENTARY_CHARGE

/**
 * Relative emission rate: proportional to the intensity above threshold and
 * zero below it, whatever the intensity (the model assumes a constant
 * quantum efficiency over the frequencies used).
 */
export function relativeEmissionRate(frequencyHz: number, workFunctionEv: number, relativeIntensity: number): number {
  if (!(relativeIntensity >= 0) || !Number.isFinite(relativeIntensity)) throw new RangeError('The intensity must be zero or positive.')
  return maxKineticEnergyEv(frequencyHz, workFunctionEv) === null ? 0 : relativeIntensity
}
