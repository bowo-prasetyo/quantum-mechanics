import type { MeaningStatement } from '@/experiments/meaning'

export const MEANING: readonly MeaningStatement[] = [
  { kind: 'observation', source: 'model', text: 'In this simulation, each electron arrives as a single dot at one place, and the dots build up stripes only with both slits open and no record of the slit.' },
  { kind: 'observation', source: 'laboratory', text: 'Real laboratory experiments that send electrons one at a time report the same gradual build-up: single dots first, stripes after thousands.' },
  { kind: 'observation', source: 'laboratory', text: 'Davisson and Germer’s 1927 laboratory measurements, shown on this page, give wavelengths from the angles of electron beams scattered by a nickel crystal that agree with λ = h/p within 3 % for 15 of 16 beams.' },
  { kind: 'observation', source: 'laboratory', text: 'Arndt and colleagues’ 1999 laboratory measurements, described on this page, record an interference pattern from C₆₀ molecules of 60 carbon atoms passing a grating with slits 100 nm apart, which diffraction theory reproduces with λ = h/(Mv) for the whole molecule.' },
  { kind: 'prediction', text: 'The model predicts bright stripes λL/d apart inside an envelope set by the width of each slit, and one smooth band when the slit each electron passes is recorded.' },
  { kind: 'postulate', text: 'The amplitudes of alternatives that leave no record add, and the probability is the squared magnitude of the sum: the Born rule.' },
  { kind: 'postulate', text: 'A free electron of momentum p has a wavelength λ = h/p, de Broglie’s relation.' },
  { kind: 'interpretation', text: 'Whether each electron goes through both slits, follows one path guided by a wave, or has no path at all until it is detected is a question of interpretation. Interpretations that reproduce the predictions of quantum mechanics, as these three do, predict the same pattern.' },
]
