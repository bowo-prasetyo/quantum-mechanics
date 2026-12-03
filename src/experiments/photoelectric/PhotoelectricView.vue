<script setup lang="ts">
import { computed, ref, shallowRef, useId, watch } from 'vue'
import { useRoute } from 'vue-router'
import ExperimentGuide from '@/components/ExperimentGuide.vue'
import MathFormula from '@/components/MathFormula.vue'
import MeaningStatements from '@/components/MeaningStatements.vue'
import PredictionCard from '@/components/PredictionCard.vue'
import ResultKind from '@/components/ResultKind.vue'
import ShareExperiment from '@/components/ShareExperiment.vue'
import { useLevel } from '@/composables/useLevel'
import { useLocale } from '@/composables/useLocale'
import { queryNumber, snapToRange, useQuerySync } from '@/composables/useQuerySync'
import { experimentEyebrow, nextExperiment } from '@/i18n/experiment-metadata'
import { localizePredictions } from '@/i18n/experiment-content'
import { fixed, formatNumber, significant, texNumber } from '@/i18n/formatters'
import { getLocalizedExperiment } from '@/i18n/home-catalog'
import { translate } from '@/i18n/messages'
import { atLeast, isLevel } from '@/levels'
import { IMPLEMENTED_EXPERIMENTS } from '@/modules'
import { STOPPING_VOLTAGE_SLOPE, thresholdFrequency } from '@/physics'
import { linePath, linearScale, ticks } from '@/experiments/plot'
import { localizePhotoelectricText } from './copy'
import { MEANING } from './meaning'
import { BRIGHTNESS, DEFAULTS, WAVELENGTH, WORK_FUNCTION, displayColour, emissionFor, isLight, type Look } from './model'
import { PREDICTIONS } from './predictions'
import { MILLIKAN_E_ESU, MILLIKAN_H_ERG_S, MILLIKAN_POINTS, MILLIKAN_SLOPE, TABLE_II, TABLE_II_PRINTED_MEAN, lineThrough } from './published'

/**
 * Light on an ideal surface: which light ejects electrons, how many, and how
 * fast, in Einstein’s model; then Millikan’s published measurements on sodium.
 */
const route = useRoute()
const level = useLevel()
const { locale } = useLocale()
const id = useId()
const tx = (value: string) => localizePhotoelectricText(value, locale.value)
const txf = (template: string, values: Record<string, string>) => tx(template).replace(/\{(\w+)\}/g, (_, key: string) => values[key] ?? `{${key}}`)
const EXPERIMENT = IMPLEMENTED_EXPERIMENTS.find((e) => e.id === 'photoelectric')!

const wavelength = ref(snapToRange(route.query.wavelength, WAVELENGTH, DEFAULTS.wavelength))
const brightness = ref(snapToRange(route.query.brightness, BRIGHTNESS, DEFAULTS.brightness))
const workFunction = ref(snapToRange(route.query.phi, WORK_FUNCTION, DEFAULTS.workFunction))
// Whether Millikan’s measurements are shown is part of what a shared link shows.
const published = ref(route.query.data === 'millikan')
if (isLevel(route.query.level)) level.value = route.query.level
useQuerySync({
  sources: [wavelength, brightness, workFunction, level, published],
  write: () => ({ level: level.value, wavelength: queryNumber(wavelength.value), brightness: queryNumber(brightness.value), phi: queryNumber(workFunction.value), ...(published.value ? { data: 'millikan' } : {}) }),
  read: (query) => {
    if (query.data === 'millikan') published.value = true
    if (isLevel(query.level)) level.value = query.level
    wavelength.value = snapToRange(query.wavelength, WAVELENGTH, wavelength.value)
    brightness.value = snapToRange(query.brightness, BRIGHTNESS, brightness.value)
    workFunction.value = snapToRange(query.phi, WORK_FUNCTION, workFunction.value)
  },
})

// Every setup the learner looks at is recorded, so the predictions can see what was tried.
const views = shallowRef<Look[]>([])
watch([wavelength, brightness, workFunction], () => {
  views.value = [...views.value, { wavelength: wavelength.value, brightness: brightness.value, workFunction: workFunction.value }]
}, { immediate: true })
watch(published, (shown) => {
  if (shown) views.value = [...views.value, { published: true }]
}, { immediate: true })

const predictions = computed(() => localizePredictions('photoelectric', PREDICTIONS, locale.value).filter((p) => atLeast(level.value, p.minLevel)))
const evidence = computed(() => Object.fromEntries(PREDICTIONS.map((p) => [p.id, p.evidence(views.value)])))
const hints = computed(() => Object.fromEntries(PREDICTIONS.map((p) => {
  const hint = p.hint?.(views.value) ?? null
  return [p.id, hint === null ? null : tx(hint)]
})))
const intermediate = computed(() => atLeast(level.value, 'intermediate'))
const advanced = computed(() => atLeast(level.value, 'advanced'))

const emission = computed(() => emissionFor({ wavelength: wavelength.value, brightness: brightness.value, workFunction: workFunction.value }))
const colour = computed(() => displayColour(wavelength.value))
const f14 = (f: number) => f / 1e14

// Energy diagram: photon energy against the work function, 0 to 6.5 eV.
const energyY = linearScale([0, 6.5], [176, 12])
const energyTicks = ticks(0, 6, 4)
// Electrons leaving: up to ten dots, one per tenth of the most the lamp can eject.
const electrons = computed(() => Math.round(emission.value.rate / 10))

// Stopping voltage against frequency for every emitting setup seen so far.
const W = 600
const freqX = linearScale([4, 15.5], [52, W - 12])
const voltY = linearScale([0, 4.5], [176, 12])
const points = computed(() => {
  const unique = new Map<string, { f: number; v: number; phi: number }>()
  for (const view of views.value.filter(isLight)) {
    const e = emissionFor(view)
    if (e.stoppingVoltage !== null) unique.set(`${view.wavelength}|${view.workFunction.toFixed(1)}`, { f: f14(e.frequency), v: e.stoppingVoltage, phi: view.workFunction })
  }
  return [...unique.values()]
})
const thresholdLine = computed(() => {
  const f0 = f14(thresholdFrequency(workFunction.value))
  return linePath([[f0, 0], [15.5, (STOPPING_VOLTAGE_SLOPE * (15.5 - f0)) * 1e14]], freqX, voltY)
})
const freqTicks = [4, 6, 8, 10, 12, 14]
const voltTicks = [0, 1, 2, 3, 4]
const surfaces = computed(() => new Set(points.value.map((p) => p.phi.toFixed(1))).size)

const energyLabel = computed(() =>
  txf('Photon energy {photon} eV beside the work function, {phi} eV', { photon: fixed(emission.value.photonEnergy, 2), phi: fixed(workFunction.value, 1) }),
)
const electronsLabel = computed(() => txf('Electrons leaving each second: {rate} % of the most this lamp can eject', { rate: formatNumber(emission.value.rate) }))
const graphLabel = computed(() => txf('Stopping voltage against frequency: {points} points from {surfaces} surfaces', { points: formatNumber(points.value.length), surfaces: formatNumber(surfaces.value) }))

// Millikan’s points, potential against frequency, with a line of slope h/e through them.
const dataX = linearScale([5, 12.5], [52, W - 12])
const dataY = linearScale([-2.5, 1], [176, 12])
const dataFreqTicks = [5, 6, 7, 8, 9, 10, 11, 12]
const dataVoltTicks = [-2, -1, 0, 1]
const hOverE = lineThrough(MILLIKAN_POINTS, STOPPING_VOLTAGE_SLOPE)
const hOverELine = linePath([5, 12.5].map((f) => [f, STOPPING_VOLTAGE_SLOPE * f * 1e14 + hOverE.offset] as [number, number]), dataX, dataY)
const slope15 = (s: number) => s / 1e-15
const difference = (MILLIKAN_SLOPE / STOPPING_VOLTAGE_SLOPE - 1) * 100
const dataLabel = computed(() =>
  txf('Millikan’s six measured potentials against frequency, with a line of slope h/e through them; the farthest point is {distance} V from the line', { distance: fixed(hOverE.largestDistance, 2) }),
)
// Table II: nine slopes measured on different days, on a strip from 3.9 to 4.3 × 10⁻¹⁵ V s.
const stripX = linearScale([3.9, 4.3], [20, W - 20])
const stripTicks = [3.9, 4.0, 4.1, 4.2, 4.3]
const tableSlopes = TABLE_II.map((row) => slope15(row.slope))
const stripLabel = computed(() =>
  txf('Nine slopes from Table II, from {min} to {max} × 10⁻¹⁵ V s, with mean {mean}; today’s h/e is {modern}', {
    min: fixed(Math.min(...tableSlopes), 2),
    max: fixed(Math.max(...tableSlopes), 2),
    mean: fixed(slope15(TABLE_II_PRINTED_MEAN), 3),
    modern: fixed(slope15(STOPPING_VOLTAGE_SLOPE), 4),
  }),
)
const title = computed(() => getLocalizedExperiment(EXPERIMENT, locale.value).title)
const next = computed(() => nextExperiment(EXPERIMENT.path, locale.value))
const section = (key: Parameters<typeof translate>[1]) => translate(locale.value, key)
</script>

<template>
  <article class="lesson container">
    <header class="lesson-head">
      <p class="eyebrow">{{ experimentEyebrow(EXPERIMENT.path, locale) }}</p>
      <h1>{{ title }}</h1>
      <p class="lead">{{ tx('Shine light on a clean surface and see whether electrons leave it, how many, and how fast. Predict what colour and brightness each do, then try them.') }}</p>
    </header>
    <ShareExperiment />
    <ExperimentGuide
      :focus="tx('Colour and brightness do different things: one decides whether electrons leave, the other how many.')"
      :prompt="tx('If light is a wave, brighter light carries more energy. What would you then expect bright red light to do?')"
      :action="tx('Lock in a prediction, then change the wavelength, the brightness and the surface’s work function.')"
      :reflect="tx('Which observation is hardest to explain if light delivers its energy continuously?')"
    />
    <section aria-labelledby="predict-title">
      <h2 id="predict-title"><span class="step-no">1</span> {{ section('experiment.section.predict') }}</h2>
      <p class="muted">{{ tx('Commit to an answer first. The model here is exact, so each explanation unlocks as soon as you have tried the setups that test it.') }}</p>
      <div class="prediction-grid">
        <PredictionCard v-for="(prediction, i) in predictions" :key="prediction.id" :prediction="prediction" :evidence="evidence[prediction.id] ?? { kind: 'none' }" :hint="hints[prediction.id]" :index="i + 1" />
      </div>
    </section>
    <section aria-labelledby="experiment-title">
      <h2 id="experiment-title"><span class="step-no">2</span> {{ section('experiment.section.experiment') }}</h2>
      <ResultKind kind="exact" />
      <div class="lab-grid">
        <div class="card results">
          <div class="lamp-row">
            <span class="lamp" :class="{ uv: !colour }" :style="colour ? { background: colour, opacity: 0.25 + 0.75 * brightness / 100 } : undefined" aria-hidden="true"></span>
            <span>{{ colour ? tx('Visible light') : tx('Ultraviolet: invisible to the eye') }}</span>
          </div>
          <div class="pair">
            <div>
              <strong>{{ tx('Energy of one photon and the work function') }}</strong>
              <svg class="lab-plot" viewBox="0 0 300 200" role="img" :aria-label="energyLabel">
                <line class="axis" x1="44" y1="12" x2="44" :y2="energyY(0)" />
                <line class="axis" x1="44" :y1="energyY(0)" x2="292" :y2="energyY(0)" />
                <text v-for="t in energyTicks" :key="t" class="tick" x="38" :y="energyY(t) + 4" text-anchor="end">{{ formatNumber(t) }}</text>
                <rect class="photon" x="70" :y="energyY(emission.photonEnergy)" width="70" :height="energyY(0) - energyY(emission.photonEnergy)" rx="3" />
                <rect class="phi" x="190" :y="energyY(workFunction)" width="70" :height="energyY(0) - energyY(workFunction)" rx="3" />
                <line class="marker" x1="60" :y1="energyY(workFunction)" x2="270" :y2="energyY(workFunction)" stroke-dasharray="4 3" />
                <text class="tick" x="105" y="194" text-anchor="middle">hf</text>
                <text class="tick" x="225" y="194" text-anchor="middle">φ</text>
              </svg>
            </div>
            <div>
              <strong>{{ tx('Electrons leaving the surface') }}</strong>
              <p class="electrons" role="img" :aria-label="electronsLabel">
                <span v-for="i in 10" :key="i" :class="i <= electrons ? 'electron on' : 'electron'" aria-hidden="true"></span>
              </p>
              <p v-if="emission.maxKinetic === null" class="lab-note" role="status">{{ tx('No electrons leave: each photon carries less energy than the work function.') }}</p>
            </div>
          </div>
          <strong>{{ tx('Stopping voltage against frequency') }}</strong>
          <svg class="lab-plot" :viewBox="`0 0 ${W} 216`" role="img" :aria-label="graphLabel">
            <line class="axis" :x1="freqX(4)" :y1="voltY(0)" :x2="freqX(15.5)" :y2="voltY(0)" />
            <line class="axis" :x1="freqX(4)" y1="12" :x2="freqX(4)" :y2="voltY(0)" />
            <path v-if="advanced" class="curve-dashed" :d="thresholdLine" />
            <circle v-for="(point, i) in points" :key="i" :class="Math.abs(point.phi - workFunction) < 1e-9 ? 'dot' : 'dot-alt'" :cx="freqX(point.f)" :cy="voltY(point.v)" r="5" />
            <text v-for="t in freqTicks" :key="t" class="tick" :x="freqX(t)" y="194" text-anchor="middle">{{ formatNumber(t) }}</text>
            <text v-for="t in voltTicks" :key="t" class="tick" x="46" :y="voltY(t) + 4" text-anchor="end">{{ formatNumber(t) }}</text>
            <text class="axis-title" :x="freqX(9.75)" y="212" text-anchor="middle">{{ tx('Frequency (10¹⁴ Hz); the vertical axis is the stopping voltage in volts') }}</text>
          </svg>
          <p class="lab-legend">
            <span><i></i>{{ tx('Setups seen with this work function') }}</span>
            <span><i class="alt"></i>{{ tx('Setups seen with other work functions') }}</span>
            <span v-if="advanced"><i class="dashed"></i>{{ tx('V_s = (hf − φ)/e for this surface') }}</span>
          </p>
          <div class="readouts" aria-live="polite">
            <div><span>{{ tx('Energy of one photon hf') }}</span><strong>{{ fixed(emission.photonEnergy, 2) }} eV</strong></div>
            <div><span>{{ tx('Frequency f') }}</span><strong>{{ significant(f14(emission.frequency), 3) }} × 10¹⁴ Hz</strong></div>
            <div><span>{{ tx('Fastest electrons K_max') }}</span><strong>{{ emission.maxKinetic === null ? tx('None leave') : `${fixed(emission.maxKinetic, 2)} eV` }}</strong></div>
            <div><span>{{ tx('Electrons leaving each second') }}</span><strong>{{ formatNumber(emission.rate) }} %</strong></div>
            <div><span>{{ tx('Longest wavelength that ejects electrons') }}</span><strong>{{ formatNumber(Math.round(emission.thresholdWavelength)) }} nm</strong></div>
            <div v-if="intermediate"><span>{{ tx('Stopping voltage V_s') }}</span><strong>{{ emission.stoppingVoltage === null ? '—' : `${fixed(emission.stoppingVoltage, 2)} V` }}</strong></div>
            <div v-if="advanced" class="wide"><span>{{ tx('Threshold frequency f₀ = φ/h') }}</span><strong>{{ significant(f14(thresholdFrequency(workFunction)), 3) }} × 10¹⁴ Hz</strong></div>
          </div>
        </div>
        <aside class="card controls">
          <label class="control-label" :for="`${id}-wavelength`"><span>{{ tx('Wavelength of the light') }}</span><strong>{{ formatNumber(wavelength) }} nm</strong></label>
          <input :id="`${id}-wavelength`" v-model.number="wavelength" type="range" v-bind="WAVELENGTH" />
          <label class="control-label" :for="`${id}-brightness`"><span>{{ tx('Brightness: photons arriving each second') }}</span><strong>{{ formatNumber(brightness) }} %</strong></label>
          <input :id="`${id}-brightness`" v-model.number="brightness" type="range" v-bind="BRIGHTNESS" />
          <label class="control-label" :for="`${id}-phi`"><span>{{ tx('Work function φ of the surface') }}</span><strong>{{ fixed(workFunction, 1) }} eV</strong></label>
          <input :id="`${id}-phi`" v-model.number="workFunction" type="range" v-bind="WORK_FUNCTION" />
          <p class="small muted">{{ tx('The surface is an idealised one with the work function you choose, not a particular metal: real work functions depend on the metal and on how its surface was prepared.') }}</p>
        </aside>
      </div>
      <div class="card published">
        <h3 id="published-title">{{ tx('Published measurements: Millikan, 1916, sodium') }}</h3>
        <ResultKind kind="published" />
        <p>{{ tx('Millikan measured the potential at which the photocurrent from a freshly cut sodium surface stopped, for light of six frequencies. Predict how his points compare with the model before you look.') }}</p>
        <button v-if="!published" type="button" class="btn btn-primary" @click="published = true">{{ tx('Show Millikan’s measurements') }}</button>
        <template v-else>
          <strong>{{ tx('Potential at which the photocurrent stopped, against frequency') }}</strong>
          <svg class="lab-plot" :viewBox="`0 0 ${W} 216`" role="img" :aria-label="dataLabel">
            <line class="axis" :x1="dataX(5)" :y1="dataY(-2.5)" :x2="dataX(12.5)" :y2="dataY(-2.5)" />
            <line class="axis" :x1="dataX(5)" y1="12" :x2="dataX(5)" :y2="dataY(-2.5)" />
            <line class="marker" :x1="dataX(5)" :y1="dataY(0)" :x2="dataX(12.5)" :y2="dataY(0)" stroke-dasharray="2 3" />
            <path class="curve-dashed" :d="hOverELine" />
            <!-- The reading uncertainty, ±0.01 V, is smaller than the dots. -->
            <circle v-for="point in MILLIKAN_POINTS" :key="point.wavelengthNm" class="dot" :cx="dataX(point.frequency / 1e14)" :cy="dataY(point.potential)" r="5" />
            <text v-for="t in dataFreqTicks" :key="t" class="tick" :x="dataX(t)" y="194" text-anchor="middle">{{ formatNumber(t) }}</text>
            <text v-for="t in dataVoltTicks" :key="t" class="tick" x="46" :y="dataY(t) + 4" text-anchor="end">{{ formatNumber(t) }}</text>
            <text class="axis-title" :x="dataX(8.75)" y="212" text-anchor="middle">{{ tx('Frequency (10¹⁴ Hz); the vertical axis is the potential in volts') }}</text>
          </svg>
          <p class="lab-legend">
            <span><i></i>{{ tx('Millikan’s points, read from his Fig. 6, ±0.01 V') }}</span>
            <span><i class="dashed"></i>{{ tx('A line of slope h/e, placed through the points') }}</span>
          </p>
          <div class="readouts">
            <div><span>{{ tx('Slope Millikan adopted (p. 375)') }}</span><strong>{{ fixed(slope15(MILLIKAN_SLOPE), 3) }} × 10⁻¹⁵ V s</strong></div>
            <div><span>{{ tx('h/e today (exact)') }}</span><strong>{{ fixed(slope15(STOPPING_VOLTAGE_SLOPE), 4) }} × 10⁻¹⁵ V s</strong></div>
            <div><span>{{ tx('Difference') }}</span><strong>{{ fixed(difference, 2) }} %</strong></div>
          </div>
          <template v-if="advanced">
            <strong>{{ tx('Nine more slopes, each measured on a different day (Table II)') }}</strong>
            <svg class="lab-plot strip" :viewBox="`0 0 ${W} 80`" role="img" :aria-label="stripLabel">
              <line class="axis" :x1="stripX(3.9)" y1="40" :x2="stripX(4.3)" y2="40" />
              <line class="marker" :x1="stripX(slope15(STOPPING_VOLTAGE_SLOPE))" y1="14" :x2="stripX(slope15(STOPPING_VOLTAGE_SLOPE))" y2="56" stroke-dasharray="4 3" />
              <circle v-for="(s, i) in tableSlopes" :key="i" class="dot-alt" :cx="stripX(s)" :cy="40 - 8 * tableSlopes.slice(0, i).filter((o) => o === s).length" r="4" />
              <text v-for="t in stripTicks" :key="t" class="tick" :x="stripX(t)" y="74" text-anchor="middle">{{ fixed(t, 1) }}</text>
            </svg>
            <p class="small muted">{{ txf('Their mean is {mean} × 10⁻¹⁵ V s; each had an estimated uncertainty of 1 to 4 %. The dashed mark is today’s h/e.', { mean: fixed(slope15(TABLE_II_PRINTED_MEAN), 3) }) }}</p>
          </template>
          <table class="data-table">
            <caption>{{ tx('Millikan’s points, read from his Fig. 6') }}</caption>
            <thead>
              <tr><th scope="col">{{ tx('Wavelength (nm)') }}</th><th scope="col">{{ tx('Frequency (10¹⁴ Hz)') }}</th><th scope="col">{{ tx('Potential (V)') }}</th></tr>
            </thead>
            <tbody>
              <tr v-for="point in MILLIKAN_POINTS" :key="point.wavelengthNm">
                <td>{{ fixed(point.wavelengthNm, 1) }}</td><td>{{ fixed(point.frequency / 1e14, 3) }}</td><td>{{ fixed(point.potential, 2) }}</td>
              </tr>
            </tbody>
          </table>
          <p class="small muted">{{ tx('Millikan’s potentials include the contact potential between the sodium and his copper collector, so the line’s position does not give sodium’s work function: only its slope is compared with the model.') }}</p>
          <p class="small muted">{{ tx('The paper prints the slopes, not these six potentials: they were read from its Fig. 6, to about ±0.01 V. The printed points lie up to 0.03 V from the line Millikan drew, although his text says 0.01 V, so the slopes above come from the numbers he printed.') }}</p>
          <p class="small muted">{{ tx('Source: R. A. Millikan, “A direct photoelectric determination of Planck’s h”, Physical Review 7, 355 (1916).') }}</p>
        </template>
      </div>
    </section>
    <details class="lesson-disclosure">
      <summary>{{ section('experiment.section.mathematicsDisclosure') }}</summary>
      <section aria-labelledby="maths-title" class="card prose">
        <h2 id="maths-title"><span class="step-no">3</span> {{ section('experiment.section.mathematics') }}</h2>
        <h3>{{ tx('Energy of a photon') }}</h3>
        <p>{{ tx('Each photon carries an energy set by its frequency alone. An electron that absorbs one leaves only if that energy exceeds the work function, and keeps the rest as kinetic energy:') }}</p>
        <MathFormula display :tex="`E = hf = \\frac{hc}{\\lambda} = ${texNumber(emission.photonEnergy, 3)}\\,\\text{eV}, \\qquad K_{\\max} = hf - \\varphi = ${texNumber(emission.photonEnergy, 3)} - ${texNumber(workFunction, 2)}\\,\\text{eV}`" />
        <p>{{ tx('Brightness changes how many photons arrive each second, so it changes how many electrons leave, not how fast.') }}</p>
        <template v-if="intermediate">
          <h3>{{ tx('Stopping voltage and threshold') }}</h3>
          <p>{{ tx('A reverse voltage V_s just stops the fastest electrons when eV_s = K_max. Below the threshold frequency no electron leaves at all:') }}</p>
          <MathFormula display tex="eV_s = hf - \varphi \;\Rightarrow\; V_s = \frac{h}{e}\,f - \frac{\varphi}{e}, \qquad f_0 = \frac{\varphi}{h}" />
        </template>
        <template v-if="advanced">
          <h3>{{ tx('Planck’s constant from the slope') }}</h3>
          <p>{{ tx('Every surface gives a line of the same slope, so the slope measures h/e without knowing the work function:') }}</p>
          <MathFormula display :tex="`\\frac{dV_s}{df} = \\frac{h}{e} = ${texNumber(STOPPING_VOLTAGE_SLOPE, 4)}\\,\\text{V s}, \\qquad f_0 = ${texNumber(thresholdFrequency(workFunction), 3)}\\,\\text{Hz}`" />
          <h3>{{ tx('Millikan’s value of h') }}</h3>
          <p>{{ tx('Millikan multiplied his slope by his own value of the electron’s charge. His slope is within 0.2 % of today’s h/e, but his charge was about 0.6 % low, so his h came out about 0.9 % low:') }}</p>
          <MathFormula display :tex="`h = e\\,\\frac{dV}{df} = \\frac{(${texNumber(MILLIKAN_E_ESU, 4)}\\,\\text{esu})(${texNumber(MILLIKAN_SLOPE, 4)}\\,\\text{V s})}{300\\,\\text{V/statvolt}} = ${texNumber(MILLIKAN_H_ERG_S, 4)}\\,\\text{erg s} = ${texNumber(MILLIKAN_H_ERG_S * 1e-7, 4)}\\,\\text{J s}`" />
        </template>
      </section>
    </details>
    <details class="lesson-disclosure">
      <summary>{{ section('experiment.section.meaningDisclosure') }}</summary>
      <section aria-labelledby="meaning-title" class="card prose">
        <h2 id="meaning-title"><span class="step-no">4</span> {{ section('experiment.section.meaning') }}</h2>
        <MeaningStatements :statements="MEANING" :translate="tx" />
        <h3 id="assumptions-title">{{ section('experiment.section.assumptions') }}</h3>
        <p>{{ tx('An ideal surface with one work function, lit by light of a single wavelength. Every absorbed photon above the threshold frees one electron with the same probability at every frequency. Contact potentials, heat, and the spread of electron energies inside a real metal are left out, so the fastest electrons have exactly hf − φ. Every number in the simulation is calculated exactly from this model; the only measured values are Millikan’s, in their own panel.') }}</p>
      </section>
    </details>
    <nav class="next card" :aria-label="section('experiment.section.nextSteps')">
      <p>{{ tx('Next, heat an object and compare the light it gives off with what classical physics predicts.') }}</p>
      <span class="nav-links">
        <RouterLink v-if="next" :to="next.path">{{ next.title }}</RouterLink>
        <RouterLink to="/">{{ tx('All modules') }}</RouterLink>
      </span>
    </nav>
  </article>
</template>

<style scoped>
.lamp-row { display: flex; align-items: center; gap: 10px; font-size: .9rem; }
.lamp { width: 36px; height: 36px; border-radius: 50%; border: 1px solid var(--border-strong); }
.lamp.uv { background: repeating-linear-gradient(45deg, var(--surface-2), var(--surface-2) 4px, var(--border) 4px, var(--border) 8px); }
.pair { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 220px), 1fr)); gap: 14px; align-items: start; }
.photon { fill: var(--accent); }
.phi { fill: var(--warn); opacity: .8; }
.electrons { display: flex; flex-wrap: wrap; gap: 8px; margin: 10px 0; }
.electron { width: 18px; height: 18px; border-radius: 50%; border: 2px dashed var(--border-strong); }
.electron.on { border: 2px solid var(--accent); background: var(--accent); }
.published { margin-top: 14px; display: grid; gap: 10px; justify-items: start; }
.published > * { width: 100%; }
.published > button { width: auto; }
.published .lab-plot { max-width: 640px; }
.published > .data-table { width: auto; min-width: min(100%, 420px); }
.published h3 { margin: 0; }
.data-table { border-collapse: collapse; font-size: .9rem; font-variant-numeric: tabular-nums; }
.data-table caption { text-align: left; font-weight: 600; padding-bottom: 4px; }
.data-table th, .data-table td { border-bottom: 1px solid var(--border); padding: 4px 10px 4px 0; text-align: right; }
.data-table th { color: var(--text-muted); font-weight: 600; }
</style>
