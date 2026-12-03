/**
 * Default numerical tolerances from the scientific validation policy
 * (docs/science/SCIENTIFIC_VALIDATION.md, "The quantum safeguards"). A test or
 * function that needs a looser one states why next to it.
 */

/** Closed-form probabilities, state norms and Hermiticity checks (safeguards 1–3). */
export const CLOSED_FORM_TOLERANCE = 1e-12

/** Norm drift allowed over a full numerical run with a unitary propagator (safeguard 5). */
export const NORM_DRIFT_TOLERANCE = 1e-10
