import { frequencyFromWavelength } from '@/physics'

/**
 * Published measurements for the photoelectric page: R. A. Millikan, “A direct
 * photoelectric determination of Planck’s h”, Physical Review 7, 355 (1916),
 * doi:10.1103/PhysRev.7.355. Every value names the page it was read from, and
 * docs/science/SCIENTIFIC_VALIDATION.md records how it was checked.
 *
 * Millikan measured, for a freshly cut sodium surface in vacuum, the potential
 * at which the photocurrent stops, for several spectral lines. His potentials
 * include the contact potential between the sodium and his copper collector
 * (p. 372), so the line’s position does not give sodium’s work function: only
 * its slope, h/e, is compared with the model. Units: his “volt-frequencies”
 * (volts per hertz) are V s.
 */
export const MILLIKAN_1916 = {
  citation: 'R. A. Millikan, Physical Review 7, 355 (1916)',
  doi: '10.1103/PhysRev.7.355',
} as const

/** Slope of the line through the six points of Fig. 6, V s (p. 374), with his estimated maximum uncertainty of 0.5 %. */
export const FIG6_SLOPE = 4.124e-15
export const FIG6_SLOPE_UNCERTAINTY = 0.005

/**
 * Table II (p. 375): nine further slopes, each found on a different day from
 * line 546.1 nm and one other line (wavelength in ångström as printed), with
 * estimated uncertainties of 1–4 % each. Millikan printed their mean, 4.131.
 */
export const TABLE_II: readonly { readonly comparedWith: number; readonly slope: number }[] = [
  { comparedWith: 3126, slope: 4.11e-15 },
  { comparedWith: 3650, slope: 4.14e-15 },
  { comparedWith: 3126, slope: 4.10e-15 },
  { comparedWith: 3650, slope: 4.12e-15 },
  { comparedWith: 3126, slope: 4.24e-15 },
  { comparedWith: 4047, slope: 3.98e-15 },
  { comparedWith: 2535, slope: 4.04e-15 },
  { comparedWith: 3126, slope: 4.24e-15 },
  { comparedWith: 4047, slope: 4.21e-15 },
]
export const TABLE_II_PRINTED_MEAN = 4.131e-15

/** The slope Millikan adopted, the mean of Fig. 6’s and Table II’s, V s (p. 375). */
export const MILLIKAN_SLOPE = 4.128e-15

/** Planck’s constant Millikan derived from it, erg s, with his electron charge in esu (pp. 374–375). */
export const MILLIKAN_H_ERG_S = 6.569e-27
export const MILLIKAN_E_ESU = 4.774e-10

/**
 * The six points of Fig. 6 (p. 373). The paper does not print them as numbers:
 * these were read from the figure, scanned at 400 dpi, by locating each
 * circle’s centre against the neighbouring grid lines, which are 1/30 V apart.
 * Reading uncertainty about ±0.01 V. The printed circles lie up to 0.03 V from
 * the line Millikan drew, although his text (p. 372) says no point misses it by
 * more than about 0.01 V; the slope is therefore taken from the printed
 * numbers above, and these points illustrate it. Wavelengths in ångström as
 * printed in Table I (p. 372), frequencies from c/λ.
 */
export const FIG6_READING_UNCERTAINTY = 0.01
export const FIG6_POINTS: readonly { readonly wavelengthAngstrom: number; readonly potential: number }[] = [
  { wavelengthAngstrom: 5461, potential: -2.05 },
  { wavelengthAngstrom: 4339, potential: -1.49 },
  { wavelengthAngstrom: 4047, potential: -1.30 },
  { wavelengthAngstrom: 3650, potential: -0.92 },
  { wavelengthAngstrom: 3126, potential: -0.39 },
  { wavelengthAngstrom: 2535, potential: 0.52 },
]

export interface MeasuredPoint {
  readonly wavelengthNm: number
  /** Hz */
  readonly frequency: number
  /** V, including the contact potential */
  readonly potential: number
}

export const MILLIKAN_POINTS: readonly MeasuredPoint[] = FIG6_POINTS.map((p) => ({
  wavelengthNm: p.wavelengthAngstrom / 10,
  frequency: frequencyFromWavelength(p.wavelengthAngstrom / 10),
  potential: p.potential,
}))

export const mean = (values: readonly number[]) => values.reduce((s, v) => s + v, 0) / values.length

/**
 * A line of the given slope through the points: the offset that minimises the
 * squared distances, and the largest distance left. Used to draw h/e through
 * Millikan’s points, whose offset (contact potential and work function
 * together) the model cannot predict.
 */
export function lineThrough(points: readonly MeasuredPoint[], slope: number): { offset: number; largestDistance: number } {
  const offset = mean(points.map((p) => p.potential - slope * p.frequency))
  const largestDistance = Math.max(...points.map((p) => Math.abs(p.potential - (slope * p.frequency + offset))))
  return { offset, largestDistance }
}

/** Least-squares slope and offset, for checking the readings against the slope Millikan printed. */
export function fittedLine(points: readonly MeasuredPoint[]): { slope: number; offset: number } {
  const f = mean(points.map((p) => p.frequency))
  const v = mean(points.map((p) => p.potential))
  const slope = points.reduce((s, p) => s + (p.frequency - f) * (p.potential - v), 0) / points.reduce((s, p) => s + (p.frequency - f) ** 2, 0)
  return { slope, offset: v - slope * f }
}
