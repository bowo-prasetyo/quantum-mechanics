import type { MeaningStatement } from '@/experiments/meaning'

export const MEANING: readonly MeaningStatement[] = [
  { kind: 'observation', source: 'model', text: 'In this simulation, a free packet’s centre moves steadily while its width grows, and a narrower packet grows faster.' },
  { kind: 'observation', source: 'laboratory', text: 'Real experiments never record a wave function directly: they record detections, one particle at a time, and the spread of many detections is what |Ψ|² describes.' },
  { kind: 'prediction', text: 'The model predicts a width σ(t) = σ₀√(1 + (ħt/2mσ₀²)²) and a centre moving at p₀/m; the solver reproduces both to better than 1 % at the settings on this page.' },
  { kind: 'postulate', text: 'The wave function evolves by the time-dependent Schrödinger equation, iħ ∂Ψ/∂t = −(ħ²/2m) ∂²Ψ/∂x², for a free particle.' },
  { kind: 'postulate', text: 'The probability of finding the particle near x is |Ψ(x, t)|² dx: the Born rule.' },
  { kind: 'interpretation', text: 'Whether the spreading packet describes the electron itself, our knowledge of it, or an ensemble of identically prepared electrons is a question of interpretation. Each view predicts the same detections.' },
]
