import type { MeaningStatement } from '@/experiments/meaning'

export const MEANING: readonly MeaningStatement[] = [
  { kind: 'observation', source: 'model', text: 'In this exact model, a calculation rather than an experiment, the electron’s energies form a ladder of equal steps that starts half a step above the bottom of the well, and a displaced Gaussian swings without spreading.' },
  { kind: 'observation', source: 'laboratory', text: 'In real experiments, the vibrations of molecules absorb infrared light at a fundamental frequency and, much more weakly, at overtones close to whole multiples of it, as nearly equal spacing suggests; the departures grow with the overtone because a chemical bond is a spring only for small stretches.' },
  { kind: 'prediction', text: 'The model predicts energies Eₙ = (n + ½)ħω with ω = √(k/m): twice the step for four times the stiffness, a lowest energy of ½ħω, n nodes in the n-th state, and a coherent state whose mean position follows the classical motion.' },
  { kind: 'postulate', text: 'The wave function obeys the Schrödinger equation with the potential ½kx²; a state of definite energy changes in time only by the phase e^(−iEt/ħ).' },
  { kind: 'interpretation', text: 'Whether the zero-point energy means the electron is always jiggling, or only that no state has both a definite position and a definite momentum, is a question of interpretation. The predicted energies and probabilities are the same either way.' },
]
