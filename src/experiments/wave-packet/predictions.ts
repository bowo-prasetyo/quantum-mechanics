import { observedWhen, type Prediction } from '@/experiments/prediction'
import { DURATION, type PacketRun } from './model'

/**
 * The solver is deterministic, so one complete run at the right setting
 * decides each prediction (observedWhen). A run is complete when it lasts the
 * full 15 fs. The settings lie on the sliders’ steps.
 */
export const SETTINGS = {
  /** A packet this narrow or narrower grows by at least a quarter in 15 fs, enough to see at a glance. */
  clearGrowth: 1,
  narrow: 0.5,
  wide: 1.5,
  speedEnergy: 2,
} as const

/** Growth by at least a quarter: σ/σ₀ ≥ 1.25. */
export const CLEAR_GROWTH = 1.25

const same = (a: number, b: number) => Math.abs(a - b) < 1e-9
const complete = (run: PacketRun) => run.duration >= DURATION - 1e-9
const completed = (runs: readonly PacketRun[], test: (run: PacketRun) => boolean) => runs.some((run) => complete(run) && test(run))

export const PREDICTIONS: readonly Prediction<PacketRun>[] = [
  {
    id: 'width',
    minLevel: 'beginner',
    question: 'A free electron’s wave packet moves along with no force acting on it. What happens to its width as time passes?',
    task: 'Release a packet 1.0 nm wide or narrower and let the run finish. Compare its width at the end with its starting width.',
    options: [
      { id: 'grows', label: 'It grows: the packet spreads out' },
      { id: 'same', label: 'It stays the same, as a small ball would' },
      { id: 'shrinks', label: 'It shrinks as the packet moves' },
    ],
    correct: 'grows',
    explanation: 'The packet is a superposition of many wavelengths. Each travels at a speed set by its own momentum, so the faster parts pull ahead and the slower parts fall behind: the packet spreads, even with no force and no collisions. Its width follows σ(t) = σ₀√(1 + (ħt/2mσ₀²)²). The electron is not getting bigger; the range of places where it might be detected is.',
    evidence: observedWhen((runs) => completed(runs, (r) => r.endSpread / r.width >= CLEAR_GROWTH)),
    hint: (runs) => (runs.some(complete) && !completed(runs, (r) => r.endSpread / r.width >= CLEAR_GROWTH) ? 'Start with a narrower packet, 1.0 nm wide or less, so the change is easy to see.' : null),
  },
  {
    id: 'narrow',
    minLevel: 'beginner',
    question: 'One packet starts 0.5 nm wide, another 1.5 nm wide. Which one spreads faster?',
    task: 'Release a packet 0.5 nm wide and one 1.5 nm wide, letting each run finish. Compare how much each has grown.',
    options: [
      { id: 'narrow', label: 'The narrower one' },
      { id: 'wide', label: 'The wider one: there is more of it to spread' },
      { id: 'same', label: 'Both spread at the same rate' },
    ],
    correct: 'narrow',
    explanation: 'A narrow packet is built from a wide range of wavelengths, so its parts have a wide range of speeds and separate quickly. A wide packet needs only a narrow range of wavelengths and spreads slowly: in 15 fs the 0.5 nm packet grows to about 3.6 times its width, the 1.5 nm packet by about 7 %. Squeezing the position more widens the spread of momentum: Heisenberg’s uncertainty relation at work.',
    evidence: observedWhen((runs) => completed(runs, (r) => same(r.width, SETTINGS.narrow)) && completed(runs, (r) => same(r.width, SETTINGS.wide))),
    hint: (runs) => {
      if (!runs.some(complete)) return null
      if (!completed(runs, (r) => same(r.width, SETTINGS.narrow))) return 'Now release a packet 0.5 nm wide.'
      if (!completed(runs, (r) => same(r.width, SETTINGS.wide))) return 'Now release a packet 1.5 nm wide.'
      return null
    },
  },
  {
    id: 'speed',
    minLevel: 'intermediate',
    question: 'A packet has a kinetic energy of 2 eV. How fast does its centre move?',
    task: 'Set the energy to 2 eV, release the packet and let the run finish. Read the speed of its centre.',
    options: [
      { id: 'group', label: 'At p₀/m, the speed a classical electron with that energy would have' },
      { id: 'phase', label: 'At half that speed: the speed of the wave’s crests, ω/k' },
      { id: 'still', label: 'It does not move; only its width changes' },
    ],
    correct: 'group',
    explanation: 'The centre moves at the group velocity, dω/dk = ħk₀/m = p₀/m, about 0.84 nm/fs at 2 eV: the same as a classical electron, so the classical motion survives as the motion of the average position (Ehrenfest’s theorem). The crests inside the packet move at the phase velocity ω/k = ħk₀/2m, only half as fast, which is why the ripples seem to slide backwards through the packet.',
    evidence: observedWhen((runs) => completed(runs, (r) => same(r.energy, SETTINGS.speedEnergy))),
    hint: (runs) => (runs.some(complete) && !completed(runs, (r) => same(r.energy, SETTINGS.speedEnergy)) ? 'Set the energy to 2 eV to test this prediction.' : null),
  },
]
