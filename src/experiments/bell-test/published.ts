/**
 * The published loophole-free Bell test for the Bell test page: B. Hensen et
 * al., “Loophole-free Bell inequality violation using electron spins
 * separated by 1.3 kilometres”, Nature 526, 682 (2015). Every value was read
 * from the copy the product owner supplied, the authors’ preprint
 * “Experimental loophole-free violation of a Bell inequality using entangled
 * electron spins separated by 1.3 km”, arXiv:1508.05949v1 (24 August 2015),
 * and is a number printed in its text; the page each value is on is given.
 * docs/science/SCIENTIFIC_VALIDATION.md records how each was checked. The
 * counts for each combination of settings are printed only in a figure
 * (Fig. 4a), so the page uses none of them.
 *
 * Two electron spins in diamond, in laboratories 1280 m apart, were entangled
 * in the singlet; for each trial a fast random number generator on each side
 * chose one of two readout bases, and each spin was read out as +1 or −1
 * (pp. 1–3).
 */
export const HENSEN_2015 = {
  citation: 'B. Hensen et al., Nature 526, 682 (2015); preprint arXiv:1508.05949v1',
} as const

/** Trials of the Bell test, and the total measurement time in hours (p. 6). */
export const TRIALS = 245
export const MEASUREMENT_HOURS = 220
/** The measured S and its standard deviation in the “conventional” analysis (p. 1 and p. 6). */
export const MEASURED_S = 2.42
export const MEASURED_S_SD = 0.2
/** Trials in which (−1)^(a·b) x·y = 1, out of 245 (Fig. 4 caption, p. 6). */
export const AGREEING_TRIALS = 196
/**
 * p-values for the hypothesis that a local realist model of space-like
 * separated sites produced data with a violation at least as large: 0.039 in
 * the “complete” analysis, allowing memory and the imperfect random number
 * generators, and 0.019 in the “conventional” one, assuming independent
 * Gaussian trials (p. 6).
 */
export const P_VALUE_COMPLETE = 0.039
export const P_VALUE_CONVENTIONAL = 0.019
/** The distance between the spins, m, and the time window in which events at the two ends are space-like separated, µs (p. 3). */
export const SEPARATION_M = 1280
export const SPACELIKE_WINDOW_US = 4.27
/** The S expected from the entangled state’s fidelity, 0.92 ± 0.03, and the readout fidelities (p. 5). */
export const EXPECTED_S = { value: 2.3, uncertainty: 0.07 } as const
export const STATE_FIDELITY = { value: 0.92, uncertainty: 0.03 } as const

/** The authors’ I = 8(k/n − ½), which equals S for equal numbers of trials in each combination (Fig. 4 caption). */
export const iValue = (k: number, n: number) => 8 * (k / n - 0.5)
/** How many standard deviations the measured S lies above the local bound 2. */
export const SIGMAS_ABOVE_LOCAL = (MEASURED_S - 2) / MEASURED_S_SD
