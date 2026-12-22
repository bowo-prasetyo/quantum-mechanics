import type { MeaningStatement } from '@/experiments/meaning'

export const MEANING: readonly MeaningStatement[] = [
  { kind: 'observation', source: 'model', text: 'In this exact model, a calculation rather than an experiment, the spectrum has a single peak that moves to shorter wavelengths as the temperature rises, the total power grows as T⁴, and the classical curve agrees with it only at long wavelengths.' },
  { kind: 'observation', source: 'laboratory', text: 'In real experiments around 1900, the light escaping from a small opening in a heated cavity, the closest laboratory version of a blackbody, was measured across the infrared: it fell away at short wavelengths instead of growing without limit, and agreed with the classical law only at long wavelengths. Planck found his formula to fit those measurements.' },
  { kind: 'prediction', text: 'Planck’s law predicts the whole spectrum from the temperature alone: its peak at λₘₐₓ = b/T, its total power σT⁴, and constants b and σ that follow from h, c and k.' },
  { kind: 'postulate', text: 'Planck’s hypothesis: radiation of frequency f is exchanged with matter only in whole multiples of hf, so each standing wave in the cavity has energies 0, hf, 2hf and so on, occupied with Boltzmann probabilities.' },
  { kind: 'interpretation', text: 'Whether the steps of energy belong to the light itself, as photons, or only to the way matter emits and absorbs it, is not decided by the spectrum: both readings give the same curve. Other experiments, such as the photoelectric effect, bear on that question.' },
]
