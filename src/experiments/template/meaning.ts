import type { MeaningStatement } from '@/experiments/meaning'

/** The template’s Meaning section: one or more statements of each kind. */
export const MEANING: readonly MeaningStatement[] = [
  { kind: 'observation', source: 'model', text: 'In this simulation, single events come out up or down in no predictable order, while the fraction of ups settles near P(up) as events accumulate.' },
  { kind: 'observation', source: 'laboratory', text: 'Real two-outcome measurements, such as a photon’s polarisation through a filter, behave the same way: single results are unpredictable, frequencies are reproducible.' },
  { kind: 'prediction', text: 'The model predicts a fraction of ups close to P(up), with a typical gap of √(P(1 − P)/N) after N events.' },
  { kind: 'postulate', text: 'The Born rule: the probability of an outcome is the squared magnitude of its amplitude. It is an assumption of quantum mechanics, not something the theory derives.' },
  { kind: 'postulate', text: 'Repeated events are independent: each one is prepared afresh in the same state.' },
  { kind: 'interpretation', text: 'Whether a single outcome is undetermined until it happens, or fixed by something the theory leaves out, is a question of interpretation. Bell tests rule out local properties fixed in advance, if the settings are chosen independently of them, but they do not decide between the interpretations that remain.' },
]
