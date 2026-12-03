import type { MeaningStatement } from '@/experiments/meaning'

export const MEANING: readonly MeaningStatement[] = [
  { kind: 'observation', text: 'In this simulation, a confined electron has only a ladder of separate energies, and every rung rises steeply as the box gets narrower.' },
  { kind: 'observation', text: 'In real laboratories, light absorbed and emitted by semiconductor nanocrystals shifts towards the blue as the crystals are made smaller, as confinement suggests; their walls are not infinitely high, so a box is only a first model of them.' },
  { kind: 'prediction', text: 'The model predicts energies Eₙ = n²h²/(8mL²): four times as much at half the width, n − 1 nodes in the n-th state, and a density that never changes in a state of definite energy.' },
  { kind: 'postulate', text: 'The wave function obeys the Schrödinger equation; a state of definite energy changes in time only by the phase e^(−iEt/ħ).' },
  { kind: 'postulate', text: 'At an infinitely high wall, the wave function is zero.' },
  { kind: 'interpretation', text: 'Whether an electron in a stationary state is spread through the box, or is at some definite place that the wave function describes only statistically, is a question of interpretation. The predicted energies and probabilities are the same either way.' },
]
