import type { MeaningStatement } from '@/experiments/meaning'

export const MEANING: readonly MeaningStatement[] = [
  { kind: 'observation', text: 'In this simulation, entangled pairs give opposite results whenever the two analysers point the same way, a score |S| near 2.8 at the best angles, and, for each side alone, up about half the time whatever the other side chose; the hidden-direction model and every answer card stay at or below 2.' },
  { kind: 'observation', text: 'In the real experiment of 2015, Hensen and colleagues measured S = 2.42 ± 0.20 from 245 trials with electron spins 1.3 km apart, counting every trial and choosing each setting too late for a signal at light speed to reach the other side.' },
  { kind: 'prediction', text: 'For the singlet, quantum mechanics predicts the correlation E(a, b) = −cos(a − b), which gives |S| up to 2√2 ≈ 2.83, and each side’s results alone are up with probability ½ whatever the other side measures.' },
  { kind: 'prediction', text: 'Any model in which each particle carries answers fixed before the measurement, and neither answer depends on the setting chosen on the other side, gives |S| ≤ 2: the CHSH inequality.' },
  { kind: 'postulate', text: 'Two particles can share one state, such as the singlet, that is not a pair of states, one for each particle; the Born rule gives the probabilities of their joint outcomes from it.' },
  { kind: 'interpretation', text: 'What the violation tells us about nature is a question of interpretation. Some interpretations give up the idea that results exist before they are measured; pilot-wave theory keeps definite results but lets a setting on one side influence the other instantly; others question an assumption of the inequality, such as the free choice of settings. They all agree on every probability on this page, and none of them lets the correlations carry a message.' },
]
