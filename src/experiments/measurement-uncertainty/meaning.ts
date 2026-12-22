import type { MeaningStatement } from '@/experiments/meaning'

export const MEANING: readonly MeaningStatement[] = [
  { kind: 'observation', source: 'model', text: 'In this simulation, particles prepared in the same state give different results; a narrower packet gives position results that spread less and momentum results that spread more, and the product of the two spreads never falls below ħ/2.' },
  { kind: 'observation', source: 'laboratory', text: 'In real experiments, electrons, atoms and light that pass through a narrower slit spread over a wider range of directions afterwards: a smaller spread of positions at the slit comes with a larger spread of sideways momentum.' },
  { kind: 'prediction', text: 'For every state, quantum mechanics predicts σ_x σ_p ≥ ħ/2 for the spread of position results and the spread of momentum results on separate, identically prepared particles, with equality for a single Gaussian packet.' },
  { kind: 'prediction', text: 'The average of many results approaches the expectation value ⟨x⟩ = ∫ x |ψ(x)|² dx, which need not be close to any result a single measurement is likely to give.' },
  { kind: 'postulate', text: 'The probability density of finding a position x is |ψ(x)|², and of finding a momentum p is |φ(p)|², where φ is the Fourier transform of ψ: the Born rule for position and for momentum.' },
  { kind: 'interpretation', text: 'Whether a particle has a position and a momentum that the state does not describe, or has no such values until one is measured, is a question of interpretation. In pilot-wave theory every particle always has a position; in the Copenhagen interpretation neither quantity has a value until it is measured. Both predict the same spreads, and the same uncertainty relation.' },
]
