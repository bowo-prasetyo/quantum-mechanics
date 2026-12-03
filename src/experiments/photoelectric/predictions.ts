import { observedWhen, type Prediction } from '@/experiments/prediction'
import { emissionFor, isLight, type LightView, type Look } from './model'

/**
 * The photoelectric model is exact and deterministic, so one look at the
 * right setups decides each prediction (observedWhen). The settings lie on
 * the sliders’ steps. With φ = 2.3 eV the threshold is 539 nm: 400 nm violet
 * photons carry 3.10 eV, 650 nm red ones 1.91 eV. The Millikan prediction is
 * decided by showing his published measurements, which do not change.
 */
export const SETTINGS = {
  surface: 2.3,
  violet: 400,
  red: 650,
  dim: 10,
  bright: 100,
  /** The intensity prediction doubles the brightness from 40 % to 80 %. */
  before: 40,
  after: 80,
} as const

const same = (a: number, b: number) => Math.abs(a - b) < 1e-9
const lights = (looks: readonly Look[]) => looks.filter(isLight)
const seen = (looks: readonly Look[], test: (view: LightView) => boolean) => lights(looks).some(test)
const emits = (view: LightView) => emissionFor(view).maxKinetic !== null
const dimViolet = (v: LightView) => same(v.workFunction, SETTINGS.surface) && v.wavelength === SETTINGS.violet && v.brightness === SETTINGS.dim
const brightRed = (v: LightView) => same(v.workFunction, SETTINGS.surface) && v.wavelength === SETTINGS.red && v.brightness === SETTINGS.bright

/** Surfaces for which emitting setups were seen at two or more frequencies. */
function surfacesWithTwoFrequencies(looks: readonly Look[]): number {
  const frequencies = new Map<string, Set<number>>()
  for (const view of lights(looks).filter(emits)) {
    const key = view.workFunction.toFixed(1)
    frequencies.set(key, (frequencies.get(key) ?? new Set()).add(view.wavelength))
  }
  return [...frequencies.values()].filter((set) => set.size >= 2).length
}

/** The same surface and wavelength, with electrons leaving, at both brightnesses. */
const doubledBrightness = (looks: readonly Look[]) => {
  const views = lights(looks)
  return views.some((a) => a.wavelength === SETTINGS.violet && a.brightness === SETTINGS.before && emits(a) && views.some((b) => b.wavelength === SETTINGS.violet && b.brightness === SETTINGS.after && same(b.workFunction, a.workFunction)))
}

export const PREDICTIONS: readonly Prediction<Look>[] = [
  {
    id: 'colour',
    minLevel: 'beginner',
    question: 'A surface with work function 2.3 eV is lit by dim violet light (400 nm, 10 % brightness), and then by bright red light (650 nm, 100 % brightness). Which light ejects electrons?',
    task: 'With the work function at 2.3 eV, shine 400 nm light at 10 % brightness, then 650 nm light at 100 %.',
    options: [
      { id: 'violet', label: 'Only the dim violet light' },
      { id: 'red', label: 'Only the bright red light: it delivers more energy each second' },
      { id: 'both', label: 'Both, but the bright red light ejects more electrons' },
    ],
    correct: 'violet',
    explanation: 'Light delivers its energy in photons of energy hf, and one electron absorbs one photon. A 400 nm photon carries 3.10 eV, more than the 2.3 eV needed to free an electron, so even dim violet light ejects some. A 650 nm photon carries only 1.91 eV: however many arrive, none frees an electron. A classical wave would deliver energy continuously, so bright red light should eventually work; it never does.',
    evidence: observedWhen((views) => seen(views, dimViolet) && seen(views, brightRed)),
    hint: (views) => {
      if (lights(views).length < 2) return null
      if (!seen(views, (v) => same(v.workFunction, SETTINGS.surface))) return 'Set the work function to 2.3 eV to test this prediction.'
      if (!seen(views, dimViolet)) return 'Now try 400 nm at 10 % brightness.'
      if (!seen(views, brightRed)) return 'Now try 650 nm at 100 % brightness.'
      return null
    },
  },
  {
    id: 'intensity',
    minLevel: 'beginner',
    question: 'Violet light (400 nm) ejects electrons. If its brightness is doubled from 40 % to 80 %, what happens?',
    task: 'Choose a surface that emits at 400 nm. Shine 400 nm light at 40 % brightness, then at 80 %, and compare.',
    options: [
      { id: 'rate', label: 'Twice as many electrons leave each second, with the same maximum energy' },
      { id: 'energy', label: 'The same number leave, but faster' },
      { id: 'both', label: 'Twice as many leave, and faster' },
    ],
    correct: 'rate',
    explanation: 'Doubling the brightness doubles the number of photons arriving each second, so twice as many electrons are freed. Each photon still carries the same energy hf, so the fastest electrons leave with the same K_max = hf − φ. In a classical wave picture, a brighter wave would shake the electrons harder and eject them faster; experiments show it does not.',
    evidence: observedWhen(doubledBrightness),
    hint: (views) => (seen(views, (v) => v.wavelength === SETTINGS.violet && !emits(v)) ? 'At 400 nm no electrons leave this surface: lower the work function below 3.1 eV.' : null),
  },
  {
    id: 'slope',
    minLevel: 'intermediate',
    question: 'The stopping voltage V_s is the voltage that just stops the fastest electrons. Plotted against the light’s frequency for two different surfaces, how do the two lines compare?',
    task: 'For one surface, shine light of two or more wavelengths that eject electrons. Then change the work function and do it again. Compare the points on the graph.',
    options: [
      { id: 'parallel', label: 'Parallel lines with the same slope, shifted sideways' },
      { id: 'steeper', label: 'The surface with the larger work function gives a steeper line' },
      { id: 'same', label: 'The same line for both surfaces' },
    ],
    correct: 'parallel',
    explanation: 'V_s = (hf − φ)/e: the slope h/e is the same for every surface, and only the starting point, the threshold frequency f₀ = φ/h, depends on the surface. That is how Millikan measured Planck’s constant from the slope, independent of the metal.',
    evidence: observedWhen((views) => surfacesWithTwoFrequencies(views) >= 2),
    hint: (views) => (surfacesWithTwoFrequencies(views) === 1 ? 'Now change the work function and try two wavelengths again.' : null),
  },
  {
    id: 'millikan',
    minLevel: 'intermediate',
    question: 'In 1916 Millikan measured, for sodium, the potential at which the photocurrent stops, using light of six frequencies. How do you expect his points to compare with Einstein’s V_s = (h/e) f − φ/e?',
    task: 'Show Millikan’s measurements below the simulation and compare his points with a line of slope h/e.',
    options: [
      { id: 'line', label: 'On a straight line whose slope matches h/e within his uncertainty of 0.5 %' },
      { id: 'curve', label: 'On a curve that bends upward: higher frequencies give the electrons disproportionately more energy' },
      { id: 'offset', label: 'On a straight line, but with a slope well away from h/e, because a real metal is not the model’s ideal surface' },
    ],
    correct: 'line',
    explanation: 'Millikan reports that no point misses his straight line by more than about a hundredth of a volt, and the slope he adopted, 4.128 × 10⁻¹⁵ V s, is within 0.2 % of today’s exact h/e, 4.1357 × 10⁻¹⁵ V s. His line sits away from the model’s because his potentials include the contact potential between the sodium and his copper collector; that shifts the line but leaves its slope unchanged. In the same paper Millikan called Einstein’s photon hypothesis “reckless”, yet his measurements confirmed Einstein’s equation.',
    evidence: observedWhen((looks) => looks.some((look) => !isLight(look))),
  },
]
