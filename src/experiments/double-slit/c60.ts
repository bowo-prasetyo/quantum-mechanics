import { ATOMIC_MASS_CONSTANT, ELECTRON_MASS, deBroglieWavelength } from '@/physics'

/**
 * Published measurements of C₆₀ interference for the double-slit page: M.
 * Arndt, O. Nairz, J. Vos-Andreae, C. Keller, G. van der Zouw and A.
 * Zeilinger, “Wave–particle duality of C₆₀ molecules”, Nature 401, 680
 * (1999). Every value is a number printed in the text, with the page it was
 * read from; docs/science/SCIENTIFIC_VALIDATION.md records how each was
 * checked. The measured pattern itself is printed only as a figure (Fig. 2,
 * p. 681), so the page describes it, in the authors’ words, and reads no
 * value from it.
 *
 * C₆₀ molecules from an oven passed two collimating slits and a grating, and
 * were counted across a line 1.25 m behind it (p. 680). From the printed
 * speed, the page calculates λ = h/(Mv) for the whole molecule and where the
 * grating’s first-order peaks should land.
 */
export const ARNDT_1999 = {
  citation: 'M. Arndt, O. Nairz, J. Vos-Andreae, C. Keller, G. van der Zouw and A. Zeilinger, Nature 401, 680 (1999)',
} as const

/** Mass of a ¹²C₆₀ molecule in atomic mass units: 60 × 12 u, exact by the definition of u. The authors use the complete mass M (p. 681). */
export const C60_MASS_U = 720
export const C60_MASS = C60_MASS_U * ATOMIC_MASS_CONSTANT

/** The most probable speed, m/s, measured by time of flight (p. 680). */
export const MOST_PROBABLE_SPEED = 220
/** The de Broglie wavelength at that speed as the authors print it, pm (p. 680). */
export const PRINTED_WAVELENGTH_PM = 2.5
/** The full width at half maximum of the speeds, as a fraction of the most probable speed: “as broad as 60%” (p. 680). */
export const PRINTED_SPEED_SPREAD = 0.6
/** The authors’ fit to the measured speeds, f(v) = v³ exp(−(v − v₀)²/v_m²), with v₀ and v_m in m/s (p. 680). */
export const SPEED_FIT = { v0: 166, vm: 92 } as const

/** Grating period d, m: a SiNₓ grating with nominally 50-nm-wide slits and a 100-nm period (p. 680). */
export const GRATING_PERIOD = 100e-9
/** Distance from the grating to the detecting laser beam, m (p. 680). */
export const GRATING_TO_DETECTOR = 1.25
/** A typical first-order diffraction angle, as printed: 25 µrad (p. 680). */
export const PRINTED_FIRST_ORDER_ANGLE_URAD = 25
/** The oven’s temperature, K: 900 to 1,000 K (p. 680). */
export const OVEN_TEMPERATURE = { from: 900, to: 1000 } as const
/** Infrared photons each molecule may emit on its way: on average 2–3, at wavelengths of 7–19 µm (p. 681). */
export const THERMAL_PHOTONS = { count: { from: 2, to: 3 }, wavelengthUm: { from: 7, to: 19 } } as const
/** The best-fit mean open slit width, nm, against the manufacturer’s 55 ± 5 nm (p. 681). */
export const FITTED_SLIT_WIDTH_NM = 38
export const SPECIFIED_SLIT_WIDTH_NM = { value: 55, uncertainty: 5 } as const
/** “Smaller than their diameter by a factor of almost 400” (p. 682). */
export const SIZE_RATIO = 400

/** λ = h/(Mv) at the most probable speed, m. */
export const WAVELENGTH = deBroglieWavelength(C60_MASS, MOST_PROBABLE_SPEED)
/** The first-order angle, rad: sin θ₁ = λ/d. */
export const FIRST_ORDER_ANGLE = Math.asin(WAVELENGTH / GRATING_PERIOD)
/** How far from the straight-through beam a first-order peak lands, m. */
export const firstOrderOffset = (speed: number) => GRATING_TO_DETECTOR * Math.tan(Math.asin(deBroglieWavelength(C60_MASS, speed) / GRATING_PERIOD))
export const FIRST_ORDER_OFFSET = firstOrderOffset(MOST_PROBABLE_SPEED)
/** The molecule’s mass in electron masses. */
export const MASS_IN_ELECTRON_MASSES = C60_MASS / ELECTRON_MASS
/** How many wavelengths fit between neighbouring slits. */
export const PERIOD_IN_WAVELENGTHS = GRATING_PERIOD / WAVELENGTH

/** The authors’ fitted speed distribution, unnormalised. */
export const speedDensity = (v: number) => (v <= 0 ? 0 : v ** 3 * Math.exp(-(((v - SPEED_FIT.v0) / SPEED_FIT.vm) ** 2)))

/**
 * Where the fitted distribution peaks, and the two speeds where it falls to
 * half its peak: d/dv ln f = 3/v − 2(v − v₀)/v_m² = 0 gives the peak in closed
 * form, and bisection on each side gives the half-maximum speeds.
 */
export const FITTED_PEAK_SPEED = (SPEED_FIT.v0 + Math.sqrt(SPEED_FIT.v0 ** 2 + 6 * SPEED_FIT.vm ** 2)) / 2
function halfMaximumSpeed(from: number, to: number): number {
  const half = speedDensity(FITTED_PEAK_SPEED) / 2
  const above = (v: number) => speedDensity(v) > half
  const rising = above(to)
  let [lo, hi] = [from, to]
  for (let i = 0; i < 80; i++) {
    const mid = (lo + hi) / 2
    if (above(mid) === rising) hi = mid
    else lo = mid
  }
  return (lo + hi) / 2
}
export const HALF_MAXIMUM_SPEEDS = {
  slow: halfMaximumSpeed(1, FITTED_PEAK_SPEED),
  fast: halfMaximumSpeed(10 * FITTED_PEAK_SPEED, FITTED_PEAK_SPEED),
} as const
export const FITTED_SPEED_SPREAD = (HALF_MAXIMUM_SPEEDS.fast - HALF_MAXIMUM_SPEEDS.slow) / FITTED_PEAK_SPEED

/** The first-order peaks from molecules at the half-maximum speeds, m: slower molecules, longer waves, farther out. */
export const FIRST_ORDER_BAND = {
  near: firstOrderOffset(HALF_MAXIMUM_SPEEDS.fast),
  far: firstOrderOffset(HALF_MAXIMUM_SPEEDS.slow),
} as const
