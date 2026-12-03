import { BOLTZMANN, PLANCK, SPEED_OF_LIGHT } from './constants'

/**
 * Thermal radiation from an ideal blackbody, in SI units: Planck's law, the
 * classical Rayleigh–Jeans law it replaces, and what follows from Planck's law
 * (Wien's displacement law, the Stefan–Boltzmann law and the fraction emitted
 * in a band of wavelengths). Everything comes from the exact SI constants h, c
 * and k; nothing is measured.
 *
 * Both laws are the number of standing-wave modes per unit volume and
 * wavelength, 8π/λ⁴, times the average energy of one mode: kT classically
 * (equipartition), or hf/(e^(hf/kT) − 1) when a mode can gain or lose energy
 * only in steps of hf.
 */

/** The second radiation constant c₂ = hc/k, in m K. */
export const SECOND_RADIATION_CONSTANT = (PLANCK * SPEED_OF_LIGHT) / BOLTZMANN

/** x = hc/(λkT) = hf/kT: the size of one step of energy compared with kT. */
export function stepOverKT(wavelength: number, temperature: number): number {
  if (!(wavelength > 0) || !(temperature > 0)) throw new RangeError('Wavelength and temperature must be positive.')
  return SECOND_RADIATION_CONSTANT / (wavelength * temperature)
}

/** Planck's spectral radiance B_λ(λ, T), in W sr⁻¹ m⁻³ (per metre of wavelength). */
export function planckSpectralRadiance(wavelength: number, temperature: number): number {
  const x = stepOverKT(wavelength, temperature)
  return (2 * PLANCK * SPEED_OF_LIGHT ** 2) / wavelength ** 5 / Math.expm1(x)
}

/** The classical (Rayleigh–Jeans) spectral radiance 2ckT/λ⁴, in W sr⁻¹ m⁻³. It grows without limit as λ → 0. */
export function rayleighJeansSpectralRadiance(wavelength: number, temperature: number): number {
  stepOverKT(wavelength, temperature)
  return (2 * SPEED_OF_LIGHT * BOLTZMANN * temperature) / wavelength ** 4
}

/**
 * The average energy of one mode, in units of kT, when its energy comes only in
 * steps of hf: x/(e^x − 1) with x = hf/kT. It tends to 1, the classical kT, as
 * x → 0, and falls exponentially when one step is much larger than kT.
 */
export function quantisedModeEnergy(x: number): number {
  if (!(x >= 0)) throw new RangeError('x = hf/kT must be zero or positive.')
  return x === 0 ? 1 : x / Math.expm1(x)
}

/**
 * The x at which B_λ peaks: the root of x = 5(1 − e^(−x)), found by iterating
 * that equation, which converges because its derivative there is 5e^(−x) ≈ 0.035.
 */
export const WIEN_PEAK_X = (() => {
  let x = 5
  for (let i = 0; i < 60; i++) x = 5 * -Math.expm1(-x)
  return x
})()

/** Wien's displacement constant b = c₂/x_peak, in m K. */
export const WIEN_DISPLACEMENT = SECOND_RADIATION_CONSTANT / WIEN_PEAK_X

/** The wavelength at which B_λ peaks, b/T, in m. */
export function wienPeakWavelength(temperature: number): number {
  if (!(temperature > 0)) throw new RangeError('Temperature must be positive.')
  return WIEN_DISPLACEMENT / temperature
}

/** The Stefan–Boltzmann constant σ = 2π⁵k⁴/(15c²h³), in W m⁻² K⁻⁴. */
export const STEFAN_BOLTZMANN = (2 * Math.PI ** 5 * BOLTZMANN ** 4) / (15 * SPEED_OF_LIGHT ** 2 * PLANCK ** 3)

/** Total power radiated per unit area of the surface, σT⁴, in W/m². */
export function radiantExitance(temperature: number): number {
  if (!(temperature > 0)) throw new RangeError('Temperature must be positive.')
  return STEFAN_BOLTZMANN * temperature ** 4
}

const NORMALISATION = 15 / Math.PI ** 4
const integrand = (t: number) => (t === 0 ? 0 : t ** 3 / Math.expm1(t))

/**
 * The fraction of the total power emitted at wavelengths shorter than λ:
 * (15/π⁴) ∫ₓ^∞ t³/(e^t − 1) dt with x = hc/(λkT). For x ≥ 2 the exact series
 * Σₙ e^(−nx)(x³/n + 3x²/n² + 6x/n³ + 6/n⁴) is summed, which keeps full relative
 * precision for the tiny fractions at large x; below 2, one minus the integral
 * from 0 to x by Simpson's rule, whose integrand is smooth (≈ t² near 0).
 */
export function fractionBelowWavelength(wavelength: number, temperature: number): number {
  const x = stepOverKT(wavelength, temperature)
  if (x >= 2) {
    let sum = 0
    for (let n = 1; n <= 200; n++) {
      const term = Math.exp(-n * x) * (x ** 3 / n + (3 * x ** 2) / n ** 2 + (6 * x) / n ** 3 + 6 / n ** 4)
      sum += term
      if (term < 1e-17 * sum) break
    }
    return NORMALISATION * sum
  }
  const intervals = 400
  const h = x / intervals
  let simpson = integrand(0) + integrand(x)
  for (let i = 1; i < intervals; i++) simpson += (i % 2 === 1 ? 4 : 2) * integrand(i * h)
  return 1 - NORMALISATION * (simpson * h) / 3
}

/** The fraction of the total power emitted between two wavelengths, in m. */
export function fractionInBand(shorter: number, longer: number, temperature: number): number {
  if (!(longer > shorter)) throw new RangeError('The band’s longer wavelength must exceed its shorter one.')
  return fractionBelowWavelength(longer, temperature) - fractionBelowWavelength(shorter, temperature)
}
