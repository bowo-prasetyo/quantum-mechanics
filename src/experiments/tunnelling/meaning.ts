import type { MeaningStatement } from '@/experiments/meaning'

export const MEANING: readonly MeaningStatement[] = [
  { kind: 'observation', source: 'model', text: 'In this simulation, a packet with less energy than the barrier is partly found beyond it, the part that gets through falls steeply as the barrier widens, and a packet with more energy than the barrier is partly reflected.' },
  { kind: 'observation', source: 'laboratory', text: 'Tunnelling is seen in real experiments and devices: the current between the tip of a scanning tunnelling microscope and a surface changes steeply with the gap between them, and alpha decay of nuclei is explained as tunnelling.' },
  { kind: 'prediction', text: 'The model predicts T = [1 + V₀² sinh²(κa)/(4E(V₀ − E))]⁻¹ below the barrier, falling roughly as e^(−2κa); averaged over the packet’s energies, the solver reproduces it to within 2 % at every setting on the sliders.' },
  { kind: 'postulate', text: 'The wave function evolves by the time-dependent Schrödinger equation with the barrier as a potential, iħ ∂Ψ/∂t = −(ħ²/2m) ∂²Ψ/∂x² + V(x)Ψ.' },
  { kind: 'postulate', text: 'The probability of finding the electron beyond the barrier is the integral of |Ψ|² there: the Born rule.' },
  { kind: 'interpretation', text: 'Whether the electron passes through the barrier as an object, or only the probability of detecting it beyond is meaningful, is a question of interpretation. Even how long tunnelling takes has several competing definitions.' },
]
