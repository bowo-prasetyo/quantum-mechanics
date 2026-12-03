import { observedWhen, type Prediction } from '@/experiments/prediction'
import type { BlackbodyView } from './model'

/**
 * Planck’s law is an exact model with no randomness, so one look at the right
 * setup decides each prediction (observedWhen). The temperatures asked for lie
 * on the slider’s 100 K steps.
 */
export const SETTINGS = { warm: 1500, hot: 3000, hotter: 6000, room: 300 } as const

const at = (views: readonly BlackbodyView[], temperature: number, test: (view: BlackbodyView) => boolean = () => true) =>
  views.some((v) => v.temperature === temperature && test(v))
const moved = (views: readonly BlackbodyView[]) => views.length > 1

const peakRead = (views: readonly BlackbodyView[]) => at(views, SETTINGS.hot) && at(views, SETTINGS.hotter)
const powerRead = (views: readonly BlackbodyView[]) => at(views, SETTINGS.warm) && at(views, SETTINGS.hot)

export const PREDICTIONS: readonly Prediction<BlackbodyView>[] = [
  {
    id: 'peak',
    minLevel: 'beginner',
    question: 'A glowing object is heated from 3000 K to 6000 K. What happens to the wavelength at which it glows brightest?',
    task: 'Set the temperature to 3000 K, then to 6000 K, and read the wavelength of the peak each time.',
    options: [
      { id: 'halves', label: 'It halves: the peak moves to shorter wavelengths, towards blue' },
      { id: 'same', label: 'It stays the same: the object only gets brighter' },
      { id: 'longer', label: 'It moves to longer wavelengths, towards red' },
    ],
    correct: 'halves',
    explanation: 'The peak moves from 966 nm, in the infrared, to 483 nm, in the middle of the visible range: doubling the temperature halves the peak wavelength. This is Wien’s displacement law, λₘₐₓT = 2.898 mm K, and it follows from Planck’s law: a hotter object can afford bigger steps of energy hf, so its brightest light has a higher frequency. That is why a heated metal glows dull red first, then orange, then white.',
    evidence: observedWhen(peakRead),
    hint: (views) => {
      if (!moved(views) || peakRead(views)) return null
      if (at(views, SETTINGS.hot)) return 'Now set the temperature to 6000 K and compare the peak.'
      return 'Set the temperature to 3000 K and read the peak, then 6000 K.'
    },
  },
  {
    id: 'classical',
    minLevel: 'beginner',
    question: 'Classical physics gives every standing wave of light inside a hot cavity the same average energy, kT. There are more and more such waves at shorter wavelengths. What does classical physics predict at short wavelengths?',
    task: 'Show the classical prediction beside Planck’s curve and compare them across the whole range.',
    options: [
      { id: 'diverges', label: 'The radiance rises without limit, so the total power would be infinite' },
      { id: 'falls', label: 'The radiance falls to zero, like Planck’s curve' },
      { id: 'everywhere', label: 'The same curve as Planck’s at every wavelength: classical physics only fails for single atoms' },
    ],
    correct: 'diverges',
    explanation: 'The classical curve, 2ckT/λ⁴, rises without limit as the wavelength shrinks, so the total power it predicts is infinite: the “ultraviolet catastrophe”. The number of standing waves per unit of wavelength grows as 1/λ⁴, and classical physics gives each the same kT. At long wavelengths the two curves agree, but near the peak the classical one is already about 29 times too high, and the real glow falls towards zero at short wavelengths. Planck’s law removes the divergence by letting each wave gain or lose energy only in steps of hf.',
    evidence: observedWhen((views) => views.some((v) => v.classical)),
    hint: (views) => (moved(views) && !views.some((v) => v.classical) ? 'Show the classical prediction to test this.' : null),
  },
  {
    id: 'power',
    minLevel: 'intermediate',
    question: 'The temperature doubles, from 1500 K to 3000 K. How does the total power radiated by each square metre of the surface change?',
    task: 'Set the temperature to 1500 K, then to 3000 K, and read the total power each time.',
    options: [
      { id: 'sixteen', label: 'It becomes 16 times as large' },
      { id: 'double', label: 'It doubles, like the temperature' },
      { id: 'four', label: 'It becomes 4 times as large' },
    ],
    correct: 'sixteen',
    explanation: 'The power rises from 287 kW/m² to 4590 kW/m², 16 times as much. The total is the area under Planck’s curve, and it grows as T⁴, the Stefan–Boltzmann law P = σT⁴: the peak moves to half the wavelength and becomes 32 times as tall, so the area grows 2⁵/2 = 16 times. Classically the area is infinite at every temperature.',
    evidence: observedWhen(powerRead),
    hint: (views) => {
      if (!moved(views) || powerRead(views)) return null
      if (at(views, SETTINGS.warm)) return 'Now set the temperature to 3000 K and compare the total power.'
      return 'Set the temperature to 1500 K and read the total power, then 3000 K.'
    },
  },
  {
    id: 'steps',
    minLevel: 'intermediate',
    question: 'In Planck’s model a standing wave of frequency f can gain or lose energy only in whole steps of hf. At short wavelengths, where one step hf is much larger than kT, what is such a wave’s average energy?',
    task: 'Show the classical prediction, and compare the two curves in the graph of a wave’s average energy.',
    options: [
      { id: 'tiny', label: 'Far less than kT: it is almost never excited at all' },
      { id: 'kT', label: 'kT, the same as classically: only the way it is counted changes' },
      { id: 'step', label: 'At least one step, hf, which is more than kT' },
    ],
    correct: 'tiny',
    explanation: 'Far less than kT. A wave with step hf is excited with relative probability e^(−hf/kT) per step, so its average energy is hf/(e^(hf/kT) − 1). At 3000 K, a 500 nm wave has a step 9.6 times kT and an average energy of only 0.00066 kT. Short waves are frozen out, which is what removes the ultraviolet catastrophe. At long wavelengths, where hf is much smaller than kT, the steps are too small to matter and the average returns to the classical kT.',
    evidence: observedWhen((views) => views.some((v) => v.classical && v.intermediate)),
    hint: (views) => (moved(views) && !views.some((v) => v.classical && v.intermediate) ? 'Show the classical prediction to compare the two average energies.' : null),
  },
  {
    id: 'room',
    minLevel: 'advanced',
    question: 'Everything at room temperature, 300 K, radiates. What fraction of that power is visible light?',
    task: 'Set the temperature to 300 K and read the fraction of the power that is visible.',
    options: [
      { id: 'none', label: 'Practically none: far less than one part in a billion' },
      { id: 'tenth', label: 'About a tenth, too faint to notice in daylight' },
      { id: 'half', label: 'About half, but too faint to see' },
    ],
    correct: 'none',
    explanation: 'About 10⁻²³ of it, practically none: a room-temperature object radiates 0.46 kW/m², but nearly all at wavelengths around 10 μm, in the infrared. Visible light at 750 nm needs steps hf about 64 times kT, and the chance of exciting them falls as e^(−hf/kT). That is why objects around us do not glow, while thermal cameras, which see infrared, show them clearly.',
    evidence: observedWhen((views) => at(views, SETTINGS.room, (v) => v.advanced)),
    hint: (views) => (moved(views) && !at(views, SETTINGS.room, (v) => v.advanced) ? 'Set the temperature to 300 K to test this prediction.' : null),
  },
]
