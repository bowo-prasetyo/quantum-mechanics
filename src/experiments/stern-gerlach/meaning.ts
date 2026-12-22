import type { MeaningStatement } from '@/experiments/meaning'

export const MEANING: readonly MeaningStatement[] = [
  { kind: 'observation', source: 'model', text: 'In this simulation, every atom lands in one of two spots, never in between; atoms found up along one axis are found up again along the same axis, and split about half and half along a perpendicular one.' },
  { kind: 'observation', source: 'laboratory', text: 'In the real experiment of 1922, Otto Stern and Walther Gerlach sent a beam of silver atoms through a strongly non-uniform magnetic field and found it split into two separate traces on a glass plate, rather than spread into one continuous band.' },
  { kind: 'prediction', text: 'For an atom prepared up along one axis, quantum mechanics predicts up along an axis at angle θ with probability cos²(θ/2), and a measurement result of +ħ/2 or −ħ/2 along every axis.' },
  { kind: 'postulate', text: 'The probability of each outcome is the squared magnitude of the state’s component along that outcome’s state: the Born rule.' },
  { kind: 'postulate', text: 'After a measurement, the atom is described by the state of the outcome found: an atom leaving a magnet’s upper beam is up along that magnet’s axis.' },
  { kind: 'interpretation', text: 'Whether an atom had a spin along x before the magnet along x measured it is a question of interpretation. Some interpretations say it had no such value; in others, such as pilot-wave theory, the outcome is fixed by details of the atom and the apparatus that the state does not describe. Interpretations of both kinds agree on every probability on this page. What the measurement did is open too: whether it changed something physical, or only our description of the atom. The postulate about the state after a measurement is a rule for calculating what comes next, and does not say.' },
]
