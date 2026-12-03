import { observedWhen, type Prediction } from '@/experiments/prediction'
import type { BarrierRun } from './model'

/**
 * The solver is deterministic, so one complete run at the right setting
 * decides each prediction (observedWhen): complete means the packet has left
 * the barrier. The settings lie on the sliders’ steps; model.test.ts checks
 * the transmissions quoted in the explanations against the exact formula.
 */
export const SETTINGS = {
  below: { energy: 1, height: 2 },
  higher: { energy: 1, height: 4 },
  above: { energy: 3, height: 2 },
  thin: 0.3,
  thick: 0.6,
} as const

const same = (a: number, b: number) => Math.abs(a - b) < 1e-9
const completed = (runs: readonly BarrierRun[], test: (run: BarrierRun) => boolean) => runs.some((run) => run.complete && test(run))
const at = (setting: { energy: number; height: number }, width: number) => (run: BarrierRun) => same(run.energy, setting.energy) && same(run.height, setting.height) && same(run.width, width)
/** A run below the barrier in which enough gets through to see: at least 1 %. */
const visibleTunnelling = (run: BarrierRun) => run.energy < run.height && run.transmitted >= 0.01

export const PREDICTIONS: readonly Prediction<BarrierRun>[] = [
  {
    id: 'below',
    minLevel: 'beginner',
    question: 'An electron with 1 eV of kinetic energy meets a barrier 2 eV high and 0.3 nm wide. A classical particle would always bounce back. What happens to the electron’s wave packet?',
    task: 'Choose an energy below the barrier’s height, for example 1 eV against 2 eV with a 0.3 nm barrier, release the packet and let the run finish.',
    options: [
      { id: 'part', label: 'Most of it is reflected, but part of it is found beyond the barrier' },
      { id: 'none', label: 'All of it is reflected, as a classical particle would be' },
      { id: 'slowed', label: 'All of it passes, but more slowly' },
    ],
    correct: 'part',
    explanation: 'Inside the barrier the wave function does not stop at once: it decays, and if the barrier is thin enough some of it is left at the far side and travels on. For 1 eV against a 2 eV, 0.3 nm barrier about 17 % gets through. Each electron is still detected whole, either before the barrier or beyond it; the 17 % is the probability of finding it beyond. This is tunnelling: a region that is classically forbidden is not out of reach.',
    evidence: observedWhen((runs) => completed(runs, visibleTunnelling)),
    hint: (runs) => {
      if (!runs.some((r) => r.complete)) return null
      if (!runs.some((r) => r.complete && r.energy < r.height)) return 'Set the energy below the barrier’s height to test this prediction.'
      if (!completed(runs, visibleTunnelling)) return 'Too little got through to see: try a thinner or lower barrier.'
      return null
    },
  },
  {
    id: 'width',
    minLevel: 'beginner',
    question: 'With 1 eV against a 2 eV barrier, the barrier is made twice as wide, from 0.3 nm to 0.6 nm. How does the probability of getting through change?',
    task: 'With the energy at 1 eV and the barrier 2 eV high, run the packet against a 0.3 nm barrier and then a 0.6 nm one. Compare how much gets through.',
    options: [
      { id: 'steep', label: 'It falls far more than by half: to about a twentieth' },
      { id: 'half', label: 'It halves: twice the barrier, half the chance' },
      { id: 'same', label: 'It hardly changes: only the height matters' },
    ],
    correct: 'steep',
    explanation: 'The wave function decays exponentially inside the barrier, roughly as e^(−κx), so the probability falls roughly as e^(−2κa). Doubling the width from 0.3 nm to 0.6 nm takes the transmission from about 17 % to under 1 %: a factor of about 19. That steepness is what a scanning tunnelling microscope uses to sense the distance between its tip and a surface.',
    evidence: observedWhen((runs) => completed(runs, at(SETTINGS.below, SETTINGS.thin)) && completed(runs, at(SETTINGS.below, SETTINGS.thick))),
    hint: (runs) => {
      if (!runs.some((r) => r.complete)) return null
      if (!completed(runs, at(SETTINGS.below, SETTINGS.thin))) return 'Now run 1 eV against a 2 eV barrier 0.3 nm wide.'
      if (!completed(runs, at(SETTINGS.below, SETTINGS.thick))) return 'Now run 1 eV against a 2 eV barrier 0.6 nm wide.'
      return null
    },
  },
  {
    id: 'height',
    minLevel: 'beginner',
    question: 'With 1 eV against a barrier 0.3 nm wide, the barrier is made twice as high, from 2 eV to 4 eV. How does the probability of getting through change?',
    task: 'With the energy at 1 eV and the barrier 0.3 nm wide, run the packet against a 2 eV barrier and then a 4 eV one. Compare how much gets through.',
    options: [
      { id: 'steep', label: 'It falls far more than by half: to about a tenth or less' },
      { id: 'half', label: 'It halves: twice the height, half the chance' },
      { id: 'same', label: 'It hardly changes: the barrier was already too high to climb' },
    ],
    correct: 'steep',
    explanation: 'What matters inside the barrier is how far the electron falls short of its height, V₀ − E. The decay rate κ = √(2m(V₀ − E))/ħ grows with the square root of that shortfall, and the probability falls roughly as e^(−2κa). Raising the barrier from 2 eV to 4 eV triples the shortfall, from 1 eV to 3 eV, and takes the transmission from about 17 % to under 2 %: a factor of about 12. Being too high to climb is not the end of the story: how much too high still matters.',
    evidence: observedWhen((runs) => completed(runs, at(SETTINGS.below, SETTINGS.thin)) && completed(runs, at(SETTINGS.higher, SETTINGS.thin))),
    hint: (runs) => {
      if (!runs.some((r) => r.complete)) return null
      if (!completed(runs, at(SETTINGS.below, SETTINGS.thin))) return 'Now run 1 eV against a 2 eV barrier 0.3 nm wide.'
      if (!completed(runs, at(SETTINGS.higher, SETTINGS.thin))) return 'Now run 1 eV against a 4 eV barrier 0.3 nm wide.'
      return null
    },
  },
  {
    id: 'above',
    minLevel: 'intermediate',
    question: 'An electron with 3 eV meets a barrier only 2 eV high and 0.3 nm wide. A classical particle would always pass. What happens to the wave packet?',
    task: 'Set the energy to 3 eV, the barrier to 2 eV high and 0.3 nm wide, release the packet and let the run finish.',
    options: [
      { id: 'some', label: 'Most of it passes, but part of it is reflected' },
      { id: 'all', label: 'All of it passes, as a classical particle would' },
      { id: 'half', label: 'Half passes and half is reflected, as at any barrier' },
    ],
    correct: 'some',
    explanation: 'A wave is partly reflected wherever the medium it travels in changes abruptly, and the barrier’s edges are such changes, for an electron’s wave as for light at a window. For 3 eV against a 2 eV, 0.3 nm barrier about a quarter is reflected. Classically a particle with more energy than the barrier always passes; quantum mechanically, being above the barrier is not a guarantee.',
    evidence: observedWhen((runs) => completed(runs, at(SETTINGS.above, SETTINGS.thin))),
    hint: (runs) => (runs.some((r) => r.complete) && !completed(runs, at(SETTINGS.above, SETTINGS.thin)) ? 'Set 3 eV against a 2 eV barrier 0.3 nm wide to test this prediction.' : null),
  },
  {
    id: 'resonance',
    minLevel: 'advanced',
    question: 'With 3 eV against a 2 eV barrier, the barrier is widened from 0.3 nm to 0.6 nm. How does the transmitted probability change?',
    task: 'With the energy at 3 eV and the barrier 2 eV high, run the packet against a 0.3 nm barrier and then a 0.6 nm one.',
    options: [
      { id: 'rises', label: 'It rises: almost everything passes the wider barrier' },
      { id: 'falls', label: 'It falls: a wider barrier always lets less through' },
      { id: 'same', label: 'It stays the same: above the barrier the width does not matter' },
    ],
    correct: 'rises',
    explanation: 'Above the barrier the wave inside it oscillates with wave number q = √(2m(E − V₀))/ħ. The waves reflected at the two edges cancel when qa is a whole multiple of π, and then nothing is reflected: T = 1. For 3 eV against 2 eV that happens at a ≈ 0.61 nm, so the 0.6 nm barrier passes about 97 % of the packet against 75 % for 0.3 nm. The packet’s spread of energies keeps it from reaching exactly 100 %.',
    evidence: observedWhen((runs) => completed(runs, at(SETTINGS.above, SETTINGS.thin)) && completed(runs, at(SETTINGS.above, SETTINGS.thick))),
    hint: (runs) => {
      if (!runs.some((r) => r.complete)) return null
      if (!completed(runs, at(SETTINGS.above, SETTINGS.thin))) return 'Now run 3 eV against a 2 eV barrier 0.3 nm wide.'
      if (!completed(runs, at(SETTINGS.above, SETTINGS.thick))) return 'Now run 3 eV against a 2 eV barrier 0.6 nm wide.'
      return null
    },
  },
]
