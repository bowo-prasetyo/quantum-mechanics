import { electronWavelength } from '@/physics'

/**
 * Published measurements for the double-slit page: C. Davisson and L. H.
 * Germer, “Diffraction of electrons by a crystal of nickel”, Physical Review
 * 30, 705 (1927), doi:10.1103/PhysRev.30.705. Every value names the page it
 * was read from, and docs/science/SCIENTIFIC_VALIDATION.md records how it was
 * checked.
 *
 * Electrons of a known energy met a nickel crystal at normal incidence
 * (p. 708), cut parallel to its {111} planes. The rows of atoms in the top
 * layer act as line gratings: a beam leaves where d sin θ = λ, with θ the
 * colatitude, measured from the incident beam (pp. 723–724). The beams of
 * Table II (p. 725), the “plane grating” beams found after the crystal was
 * cleaned, come mostly from that top layer near grazing (p. 724), so they
 * test d sin θ = λ directly. The page compares d sin θ with λ = h/p from each
 * voltage.
 */
export const DAVISSON_GERMER_1927 = {
  citation: 'C. Davisson and L. H. Germer, Physical Review 30, 705 (1927)',
  doi: '10.1103/PhysRev.30.705',
} as const

/** The least distance between atoms in a {111} plane of nickel, s, in ångström (p. 724). */
export const ATOM_SPACING = 2.48
/** The widest row spacing, d₁ = √3·s/2, as printed (p. 724): the gratings of the {100} and {111} azimuths. */
export const ROW_SPACING_WIDE = 2.15
/** The second widest, d₂ = s/2 (p. 726): the gratings of the {110} azimuths. */
export const ROW_SPACING_NARROW = ATOM_SPACING / 2

export type Azimuth = '100' | '111' | '110'

export interface PlaneGratingBeam {
  readonly azimuth: Azimuth
  /** Colatitude θ, degrees, after the authors’ correction for a tilt of the crystal (p. 718). */
  readonly colatitude: number
  /** Bombarding potential V, volts. */
  readonly potential: number
  /** V^½ sin θ as printed. */
  readonly printed: number
}

/** Table II, “Occurrence of ‘plane grating’ electron beams” (p. 725), row by row. */
export const TABLE_II: readonly PlaneGratingBeam[] = [
  { azimuth: '100', colatitude: 85, potential: 32.0, printed: 5.64 },
  { azimuth: '100', colatitude: 80, potential: 33.0, printed: 5.66 },
  { azimuth: '100', colatitude: 75, potential: 35.0, printed: 5.72 },
  { azimuth: '100', colatitude: 70, potential: 36.0, printed: 5.64 },
  { azimuth: '100', colatitude: 65, potential: 38.5, printed: 5.63 },
  { azimuth: '100', colatitude: 60, potential: 42.5, printed: 5.65 },
  { azimuth: '111', colatitude: 85, potential: 32.5, printed: 5.68 },
  { azimuth: '111', colatitude: 80, potential: 34.0, printed: 5.75 },
  { azimuth: '111', colatitude: 75, potential: 35.0, printed: 5.72 },
  { azimuth: '111', colatitude: 70, potential: 36.5, printed: 5.68 },
  { azimuth: '111', colatitude: 65, potential: 35.0, printed: 5.37 },
  { azimuth: '110', colatitude: 85, potential: 97.5, printed: 9.83 },
  { azimuth: '110', colatitude: 80, potential: 100.0, printed: 9.85 },
  { azimuth: '110', colatitude: 75, potential: 103.5, printed: 9.83 },
  { azimuth: '110', colatitude: 70, potential: 108.0, printed: 9.77 },
  { azimuth: '110', colatitude: 65, potential: 112.5, printed: 9.62 },
]

/** The constants the authors expected V^½ sin θ to equal: (32.5)^½ = 5.70 (p. 724) and (97.5)^½ = 9.88 (p. 726). */
export const EXPECTED_CONSTANT = { wide: 5.70, narrow: 9.88 } as const

/**
 * The “54 volt” beam: strongest at 54 V and colatitude 50° in a {111} azimuth
 * (pp. 716–717; Table I, p. 722). It is a space lattice beam, from several
 * layers, but every such beam is also a plane grating beam (p. 729).
 */
export const BEAM_54_VOLT = { potential: 54, colatitude: 50 } as const

/**
 * The wavelength column of Table I is computed from the voltage,
 * λ = (150/V)^½ Å (p. 724), not measured: 1.67 Å for the 54 volt beam.
 */
export const TABLE_I_54_VOLT_WAVELENGTH = 1.67

/**
 * Most space lattice beams lie off the plane grating lines by corrections of
 * “from zero to about four degrees” (p. 730), which the authors provisionally
 * put down to their apparatus; they are not plotted.
 */
export const SPACE_LATTICE_OFFSET_DEGREES = 4

const sin = (degrees: number) => Math.sin((degrees * Math.PI) / 180)
export const rowSpacing = (azimuth: Azimuth) => (azimuth === '110' ? ROW_SPACING_NARROW : ROW_SPACING_WIDE)

export interface ComparedBeam {
  readonly beam: PlaneGratingBeam
  /** d sin θ, Å: the wavelength the beam’s angle gives. */
  readonly measured: number
  /** h/p from the voltage, Å, with today’s exact constants. */
  readonly predicted: number
  readonly ratio: number
}

/** h/p in ångström for electrons accelerated through V volts. */
export const deBroglieAngstrom = (potential: number) => electronWavelength(potential) * 1e10

export const COMPARED: readonly ComparedBeam[] = TABLE_II.map((beam) => {
  const measured = rowSpacing(beam.azimuth) * sin(beam.colatitude)
  const predicted = deBroglieAngstrom(beam.potential)
  return { beam, measured, predicted, ratio: measured / predicted }
})

/** The 54 volt beam’s wavelength from d₁ sin θ, against h/p. */
export const COMPARED_54_VOLT = {
  measured: ROW_SPACING_WIDE * sin(BEAM_54_VOLT.colatitude),
  predicted: deBroglieAngstrom(BEAM_54_VOLT.potential),
}

/** V^½ sin θ recomputed from a row’s voltage and angle, to check the transcription against the printed column. */
export const recomputed = (beam: PlaneGratingBeam) => Math.sqrt(beam.potential) * sin(beam.colatitude)
