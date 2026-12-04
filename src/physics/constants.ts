/**
 * Physical constants, in SI units. The four below are exact by the definition
 * of the SI (since 20 May 2019); ħ follows from h. Measured constants, such as
 * the electron mass, are added with their CODATA version and uncertainty when
 * an experiment first needs them (docs/science/SCIENTIFIC_VALIDATION.md,
 * "Units and constants").
 */

/** Planck constant h, J s (exact). */
export const PLANCK = 6.62607015e-34

/** Reduced Planck constant ħ = h/2π, J s. */
export const HBAR = PLANCK / (2 * Math.PI)

/** Elementary charge e, C (exact). */
export const ELEMENTARY_CHARGE = 1.602176634e-19

/** Speed of light in vacuum c, m/s (exact). */
export const SPEED_OF_LIGHT = 299_792_458

/** Boltzmann constant k_B, J/K (exact). */
export const BOLTZMANN = 1.380649e-23

/**
 * Electron mass m_e, kg. Measured, not exact: CODATA 2018 recommended value
 * 9.1093837015(28) × 10⁻³¹ kg, relative standard uncertainty 3.0 × 10⁻¹⁰.
 */
export const ELECTRON_MASS = 9.1093837015e-31

/**
 * Atomic mass constant m_u = m(¹²C)/12, kg. Measured, not exact: CODATA 2018
 * recommended value 1.66053906660(50) × 10⁻²⁷ kg, relative standard
 * uncertainty 3.0 × 10⁻¹⁰.
 */
export const ATOMIC_MASS_CONSTANT = 1.6605390666e-27

/** Energy in joules for an energy in electronvolts. */
export function electronvoltsToJoules(eV: number): number {
  return eV * ELEMENTARY_CHARGE
}

/** Energy in electronvolts for an energy in joules. */
export function joulesToElectronvolts(joules: number): number {
  return joules / ELEMENTARY_CHARGE
}
