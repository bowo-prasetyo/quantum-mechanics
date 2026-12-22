import type { MeaningStatement } from '@/experiments/meaning'

export const MEANING: readonly MeaningStatement[] = [
  { kind: 'observation', source: 'model', text: 'In this simulation, light below a threshold frequency ejects no electrons at any brightness, while light above it ejects some at any brightness.' },
  { kind: 'observation', source: 'laboratory', text: 'Millikan’s 1916 laboratory measurements on sodium, shown on this page, rise in a straight line with frequency, and the slope he adopted, 4.128 × 10⁻¹⁵ V s, is within 0.2 % of h/e.' },
  { kind: 'prediction', text: 'The model predicts K_max = hf − φ, no emission below f₀ = φ/h, and a stopping voltage whose slope against frequency is h/e for every surface.' },
  { kind: 'postulate', text: 'Light of frequency f is absorbed in quanta, photons, of energy hf, and one electron absorbs one photon.' },
  { kind: 'postulate', text: 'Freeing an electron from the surface costs at least the work function φ.' },
  { kind: 'interpretation', text: 'Whether photons are particles travelling through space, or only the way light’s energy is exchanged with matter, is a question of interpretation. The photoelectric effect alone does not settle it.' },
]
