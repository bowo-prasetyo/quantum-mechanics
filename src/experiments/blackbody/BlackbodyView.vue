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
import { linePath, linearScale, ticks } from '@/experiments/plot'
import { localizeBlackbodyText } from './copy'
import { MEANING } from './meaning'
import {
  DEFAULT_TEMPERATURE, TEMPERATURE, VISIBLE, WAVELENGTHS, classicalRadiance, modeEnergy, peakRadiance, peakWavelength, radiance, readScale, stepSize,
  totalPower, visibleFraction, type BlackbodyView, type RadianceScale,
} from './model'
import { PREDICTIONS } from './predictions'

/** The glow of an ideal blackbody at one temperature: Planck’s law against the classical prediction. */
const route = useRoute()
const level = useLevel()
const { locale } = useLocale()
const id = useId()
const tx = (value: string) => localizeBlackbodyText(value, locale.value)
const txf = (template: string, values: Record<string, string>) => tx(template).replace(/\{(\w+)\}/g, (_, key: string) => values[key] ?? `{${key}}`)
const EXPERIMENT = IMPLEMENTED_EXPERIMENTS.find((e) => e.id === 'blackbody')!

const temperature = ref(snapToRange(route.query.T, TEMPERATURE, DEFAULT_TEMPERATURE))
const classical = ref(route.query.classical === '1')
const scale = ref<RadianceScale>(readScale(route.query.scale) ?? 'relative')
if (isLevel(route.query.level)) level.value = route.query.level
useQuerySync({
  sources: [temperature, classical, scale, level],
  write: () => ({ level: level.value, T: queryNumber(temperature.value), classical: classical.value ? '1' : '0', scale: scale.value }),
  read: (query) => {
    if (isLevel(query.level)) level.value = query.level
    temperature.value = snapToRange(query.T, TEMPERATURE, temperature.value)
    if (query.classical === '1' || query.classical === '0') classical.value = query.classical === '1'
    scale.value = readScale(query.scale) ?? scale.value
  },
})

const intermediate = computed(() => atLeast(level.value, 'intermediate'))
const advanced = computed(() => atLeast(level.value, 'advanced'))

// Every setup the learner looks at is a view.
const views = shallowRef<BlackbodyView[]>([])
watch([temperature, classical, intermediate, advanced], () => {
  views.value = [...views.value, { temperature: temperature.value, classical: classical.value, intermediate: intermediate.value, advanced: advanced.value }]
}, { immediate: true })

const predictions = computed(() => localizePredictions('blackbody', PREDICTIONS, locale.value).filter((p) => atLeast(level.value, p.minLevel)))
const evidence = computed(() => Object.fromEntries(PREDICTIONS.map((p) => [p.id, p.evidence(views.value)])))
const hints = computed(() => Object.fromEntries(PREDICTIONS.map((p) => {
  const hint = p.hint?.(views.value) ?? null
  return [p.id, hint === null ? null : tx(hint)]
})))

const peak = computed(() => peakWavelength(temperature.value))
const peakValue = computed(() => peakRadiance(temperature.value))
const power = computed(() => totalPower(temperature.value))
const visible = computed(() => visibleFraction(temperature.value))

const SUPERSCRIPTS = '⁰¹²³⁴⁵⁶⁷⁸⁹'
function superscript(n: number): string {
  return (n < 0 ? '⁻' : '') + [...String(Math.abs(n))].map((d) => SUPERSCRIPTS[Number(d)]).join('')
}
/** A fraction as a percentage, or in scientific notation when it is below 0.1 %. */
function share(p: number): string {
  if (p >= 0.001) return `${fixed(p * 100, 1)} %`
  let exponent = Math.floor(Math.log10(p))
  let mantissa = Math.round((p / 10 ** exponent) * 10) / 10
  if (mantissa >= 10) {
    mantissa /= 10
    exponent += 1
  }
  return `${fixed(mantissa, 1)} × 10${superscript(exponent)}`
}

// The spectrum, on a logarithmic wavelength axis from the ultraviolet to the far infrared.
const W = 600
const LOG_FROM = Math.log10(WAVELENGTHS.from)
const LOG_TO = Math.log10(WAVELENGTHS.to)
const us = ticks(LOG_FROM, LOG_TO, 481)
const plotX = linearScale([LOG_FROM, LOG_TO], [64, W - 12])
const xAt = (wavelength: number) => plotX(Math.log10(wavelength))
const DECADES = [2, 3, 4, 5]
const BOTTOM = 236
/** The top of the spectrum’s plotting area; the band’s label sits above it. */
const TOP = 34
// Relative: the peak at this temperature is 1. Logarithmic: a fixed axis, so heating raises the whole curve.
const RELATIVE_TOP = 1.15
const LOG_RANGE = { from: -6, to: 6 }
const logTicks = ticks(LOG_RANGE.from, LOG_RANGE.to, 7)
const plotY = computed(() => (scale.value === 'relative'
  ? linearScale([0, RELATIVE_TOP], [BOTTOM, TOP])
  : linearScale([LOG_RANGE.from, LOG_RANGE.to], [BOTTOM, TOP])))
/** The vertical coordinate of a radiance, or NaN where it leaves the plot. */
function yValue(value: number): number {
  if (scale.value === 'relative') {
    const r = value / peakValue.value
    return r <= RELATIVE_TOP ? r : Number.NaN
  }
  const l = Math.log10(value)
  return l >= LOG_RANGE.from && l <= LOG_RANGE.to ? l : Number.NaN
}
const planckPath = computed(() => linePath(us.map((u) => [u, yValue(radiance(10 ** u, temperature.value))] as const), plotX, plotY.value))
const classicalPath = computed(() => linePath(us.map((u) => [u, yValue(classicalRadiance(10 ** u, temperature.value))] as const), plotX, plotY.value))
/** Where the classical curve leaves the top of the plot, going to shorter wavelengths. */
const classicalExit = computed(() => {
  for (let i = us.length - 1; i >= 0; i--) if (Number.isNaN(yValue(classicalRadiance(10 ** us[i]!, temperature.value)))) return us[i]!
  return LOG_FROM
})
// Its label goes to the left of that point, where the curve is off the plot, or, when there is no room, to the right where the curve has dropped clear of it.
const exitAnchor = computed(() => (classicalExit.value > LOG_FROM + 1.5 ? 'end' : 'start'))
const exitLabelX = computed(() => {
  if (exitAnchor.value === 'end') return plotX(classicalExit.value) - 6
  const clear = us.find((u) => u > classicalExit.value && plotY.value(yValue(classicalRadiance(10 ** u, temperature.value))) > TOP + 24)
  return plotX(clear ?? classicalExit.value) + 6
})

// The average energy of one standing wave, in units of kT, on the same wavelength axis.
const modeY = linearScale([0, 1.2], [136, 12])
const modePath = computed(() => linePath(us.map((u) => [u, modeEnergy(10 ** u, temperature.value)] as const), plotX, modeY))

const peakLabel = computed(() => significant(peak.value, 3))
const spectrumLabel = computed(() => {
  const values = { T: formatNumber(temperature.value), peak: peakLabel.value }
  return classical.value
    ? txf('Spectrum of a blackbody at {T} K against wavelength from 100 nm to 100 μm: Planck’s curve peaks at {peak} nm; the classical prediction rises without limit at short wavelengths', values)
    : txf('Spectrum of a blackbody at {T} K against wavelength from 100 nm to 100 μm: Planck’s curve peaks at {peak} nm', values)
})
const modeLabel = computed(() => {
  const values = { T: formatNumber(temperature.value) }
  return classical.value
    ? txf('Average energy of one standing wave at {T} K, in units of kT, against wavelength: near zero at short wavelengths and approaching 1 at long ones; the classical value is 1 everywhere', values)
    : txf('Average energy of one standing wave at {T} K, in units of kT, against wavelength: near zero at short wavelengths and approaching 1 at long ones', values)
})
const title = computed(() => getLocalizedExperiment(EXPERIMENT, locale.value).title)
const next = computed(() => nextExperiment(EXPERIMENT.path, locale.value))
const section = (key: Parameters<typeof translate>[1]) => translate(locale.value, key)
</script>

<template>
  <article class="lesson container">
    <header class="lesson-head">
      <p class="eyebrow">{{ experimentEyebrow(EXPERIMENT.path, locale) }}</p>
      <h1>{{ title }}</h1>
      <p class="lead">{{ tx('Heat an ideal object that absorbs all light, and look at the light it gives off. Predict how its colour and brightness change with temperature, and what classical physics expects, then compare.') }}</p>
    </header>
    <ShareExperiment />
    <ExperimentGuide
      :focus="tx('Classical physics predicts an infinite glow at short wavelengths; energy exchanged in steps of hf gives the spectrum that is seen.')"
      :prompt="tx('A stove ring glows red when hot, and a lamp filament glows yellow-white. Why does the colour change with temperature?')"
      :action="tx('Lock in a prediction, change the temperature, and show the classical prediction beside Planck’s.')"
      :reflect="tx('Why does giving every standing wave the same energy fail, and how do steps of hf fix it?')"
    />
    <section aria-labelledby="predict-title">
      <h2 id="predict-title"><span class="step-no">1</span> {{ section('experiment.section.predict') }}</h2>
      <p class="muted">{{ tx('Commit to an answer first. The model here is exact, so each explanation unlocks as soon as you have looked at the setup that tests it.') }}</p>
      <div class="prediction-grid">
        <PredictionCard v-for="(prediction, i) in predictions" :key="prediction.id" :prediction="prediction" :evidence="evidence[prediction.id] ?? { kind: 'none' }" :hint="hints[prediction.id]" :index="i + 1" />
      </div>
    </section>
    <section aria-labelledby="experiment-title">
      <h2 id="experiment-title"><span class="step-no">2</span> {{ section('experiment.section.experiment') }}</h2>
      <ResultKind kind="exact" />
      <div class="lab-grid">
        <div class="card results">
          <strong>{{ tx('The spectrum: how bright the glow is at each wavelength') }}</strong>
          <svg class="lab-plot" :viewBox="`0 0 ${W} 284`" role="img" :aria-label="spectrumLabel">
            <defs>
              <linearGradient :id="`${id}-visible`" x1="0" x2="1" y1="0" y2="0">
                <stop offset="0" stop-color="#7a3cff" />
                <stop offset="0.25" stop-color="#2f6bff" />
                <stop offset="0.45" stop-color="#22b04b" />
                <stop offset="0.65" stop-color="#f2d22e" />
                <stop offset="0.82" stop-color="#ff8a1f" />
                <stop offset="1" stop-color="#e3261c" />
              </linearGradient>
            </defs>
            <rect class="visible-band" :x="xAt(VISIBLE.from)" :y="TOP" :width="xAt(VISIBLE.to) - xAt(VISIBLE.from)" :height="BOTTOM - TOP" :fill="`url(#${id}-visible)`" />
            <text class="tick" :x="(xAt(VISIBLE.from) + xAt(VISIBLE.to)) / 2" :y="TOP - 10" text-anchor="middle">{{ tx('Visible') }}</text>
            <line class="axis" :x1="plotX(LOG_FROM)" :y1="BOTTOM" :x2="plotX(LOG_TO)" :y2="BOTTOM" />
            <line class="axis" :x1="plotX(LOG_FROM)" :y1="TOP" :x2="plotX(LOG_FROM)" :y2="BOTTOM" />
            <line class="peak-line" :x1="xAt(peak)" :y1="TOP" :x2="xAt(peak)" :y2="BOTTOM" />
            <path v-if="classical" class="classical" :d="classicalPath" />
            <text v-if="classical" class="tick classical-label" :x="exitLabelX" :y="TOP + 16" :text-anchor="exitAnchor">{{ tx('Classical: rises without limit') }}</text>
            <path class="curve" :d="planckPath" />
            <text v-for="d in DECADES" :key="d" class="tick" :x="plotX(d)" y="256" text-anchor="middle">{{ formatNumber(10 ** d) }}</text>
            <template v-if="scale === 'relative'">
              <text v-for="t in [0, 0.5, 1]" :key="t" class="tick" x="58" :y="plotY(t) + 4" text-anchor="end">{{ fixed(t, 1) }}</text>
            </template>
            <template v-else>
              <text v-for="t in logTicks" :key="t" class="tick" x="58" :y="plotY(t) + 4" text-anchor="end">10{{ superscript(t) }}</text>
            </template>
            <text class="axis-title" :x="(plotX(LOG_FROM) + plotX(LOG_TO)) / 2" y="278" text-anchor="middle">{{ tx('Wavelength, in nm (logarithmic axis)') }}</text>
          </svg>
          <p class="lab-legend">
            <span><i></i>{{ tx('Planck’s law: energy exchanged in steps of hf') }}</span>
            <span v-if="classical"><i class="classical-key"></i>{{ tx('Classical prediction: every standing wave has energy kT') }}</span>
            <span><i class="peak-key"></i>{{ tx('Peak wavelength') }}</span>
          </p>
          <p class="small muted">{{ scale === 'relative' ? tx('Vertical axis: radiance relative to the peak at this temperature.') : tx('Vertical axis: radiance in W m⁻² sr⁻¹ nm⁻¹, on a logarithmic scale that stays fixed as the temperature changes.') }}</p>
          <template v-if="intermediate">
            <strong>{{ tx('Average energy of one standing wave, in units of kT') }}</strong>
            <svg class="lab-plot" :viewBox="`0 0 ${W} 186`" role="img" :aria-label="modeLabel">
              <line class="axis" :x1="plotX(LOG_FROM)" :y1="modeY(0)" :x2="plotX(LOG_TO)" :y2="modeY(0)" />
              <line class="axis" :x1="plotX(LOG_FROM)" y1="12" :x2="plotX(LOG_FROM)" :y2="modeY(0)" />
              <line v-if="classical" class="classical" :x1="plotX(LOG_FROM)" :y1="modeY(1)" :x2="plotX(LOG_TO)" :y2="modeY(1)" />
              <path class="curve" :d="modePath" />
              <text v-for="d in DECADES" :key="d" class="tick" :x="plotX(d)" y="162" text-anchor="middle">{{ formatNumber(10 ** d) }}</text>
              <text v-for="t in [0, 0.5, 1]" :key="t" class="tick" x="58" :y="modeY(t) + 4" text-anchor="end">{{ fixed(t, 1) }}</text>
              <text class="axis-title" :x="(plotX(LOG_FROM) + plotX(LOG_TO)) / 2" y="182" text-anchor="middle">{{ tx('Wavelength, in nm (logarithmic axis)') }}</text>
            </svg>
          </template>
          <div class="readouts" aria-live="polite">
            <div><span>{{ tx('Peak wavelength λₘₐₓ') }}</span><strong>{{ peakLabel }} nm</strong></div>
            <div><span>{{ tx('Total power per square metre') }}</span><strong>{{ significant(power, 3) }} kW/m²</strong></div>
            <div v-if="classical"><span>{{ tx('Classical total power') }}</span><strong>{{ tx('Infinite') }}</strong></div>
            <div v-if="intermediate"><span>{{ tx('Radiance at the peak') }}</span><strong>{{ significant(peakValue, 3) }} W m⁻² sr⁻¹ nm⁻¹</strong></div>
            <div v-if="intermediate"><span>{{ tx('Step hf at 500 nm, compared with kT') }}</span><strong>{{ significant(stepSize(500, temperature), 3) }} kT</strong></div>
            <div v-if="advanced" class="wide"><span>{{ tx('Fraction of the power that is visible light (380–750 nm)') }}</span><strong>{{ share(visible) }}</strong></div>
          </div>
        </div>
        <aside class="card controls">
          <label class="control-label" :for="`${id}-T`"><span>{{ tx('Temperature T') }}</span><strong>{{ formatNumber(temperature) }} K</strong></label>
          <input :id="`${id}-T`" v-model.number="temperature" type="range" v-bind="TEMPERATURE" />
          <label class="check"><input v-model="classical" type="checkbox" /> {{ tx('Show the classical prediction') }}</label>
          <strong :id="`${id}-scale`">{{ tx('Vertical axis') }}</strong>
          <div class="toggle-group" role="group" :aria-labelledby="`${id}-scale`">
            <button type="button" class="btn btn-small" :aria-pressed="scale === 'relative'" @click="scale = 'relative'">{{ tx('Relative to the peak') }}</button>
            <button type="button" class="btn btn-small" :aria-pressed="scale === 'log'" @click="scale = 'log'">{{ tx('Logarithmic') }}</button>
          </div>
          <p class="small muted">{{ tx('The object is ideal: it absorbs every wavelength that falls on it, so the light it gives off depends only on its temperature.') }}</p>
        </aside>
      </div>
    </section>
    <details class="lesson-disclosure">
      <summary>{{ section('experiment.section.mathematicsDisclosure') }}</summary>
      <section aria-labelledby="maths-title" class="card prose">
        <h2 id="maths-title"><span class="step-no">3</span> {{ section('experiment.section.mathematics') }}</h2>
        <h3>{{ tx('Peak and total power') }}</h3>
        <p>{{ tx('The peak wavelength is inversely proportional to the temperature (Wien’s law), and the total power grows as the fourth power of the temperature (the Stefan–Boltzmann law):') }}</p>
        <MathFormula display :tex="`\\lambda_{\\max} = \\frac{b}{T} = ${texNumber(peak, 4)}\\ \\mathrm{nm}, \\qquad P = \\sigma T^4 = ${texNumber(power, 3)}\\ \\mathrm{kW/m^2}`" />
        <MathFormula display tex="b = 2.898 \times 10^{-3}\ \mathrm{m\,K}, \qquad \sigma = 5.670 \times 10^{-8}\ \mathrm{W\,m^{-2}\,K^{-4}}" />
        <template v-if="intermediate">
          <h3>{{ tx('Standing waves times average energy') }}</h3>
          <p>{{ tx('Both laws count the standing waves in a cavity, 8π/λ⁴ per unit volume and wavelength, and give each an average energy. Classically that energy is kT, which gives the Rayleigh–Jeans law; with steps of hf it is hf/(e^(hf/kT) − 1), which gives Planck’s law:') }}</p>
          <MathFormula display tex="B_\lambda^{\text{classical}} = \frac{2ckT}{\lambda^4}, \qquad B_\lambda = \frac{2hc^2}{\lambda^5}\,\frac{1}{e^{hc/\lambda kT} - 1}" />
          <p>{{ tx('When hf is much smaller than kT, e^(hf/kT) − 1 ≈ hf/kT and Planck’s law becomes the classical one. When hf is much larger, the exponential cuts the radiance off.') }}</p>
        </template>
        <template v-if="advanced">
          <h3>{{ tx('Where the average energy comes from') }}</h3>
          <p>{{ tx('A standing wave with energies nhf is in level n with probability proportional to e^(−nhf/kT). Summing the geometric series gives its average energy:') }}</p>
          <MathFormula display tex="\langle E\rangle = \frac{\sum_n nhf\,e^{-nhf/kT}}{\sum_n e^{-nhf/kT}} = \frac{hf}{e^{hf/kT} - 1} \;\to\; kT \ \text{ as } \ hf \ll kT" />
          <p>{{ tx('Integrating Planck’s law over every wavelength gives the Stefan–Boltzmann law, with a constant built from h, c and k:') }}</p>
          <MathFormula display tex="P = \pi\int_0^\infty B_\lambda\,d\lambda = \frac{2\pi^5 k^4}{15c^2h^3}\,T^4, \qquad \int_0^\infty \frac{x^3}{e^x - 1}\,dx = \frac{\pi^4}{15}" />
        </template>
      </section>
    </details>
    <details class="lesson-disclosure">
      <summary>{{ section('experiment.section.meaningDisclosure') }}</summary>
      <section aria-labelledby="meaning-title" class="card prose">
        <h2 id="meaning-title"><span class="step-no">4</span> {{ section('experiment.section.meaning') }}</h2>
        <MeaningStatements :statements="MEANING" :translate="tx" />
        <h3 id="assumptions-title">{{ section('experiment.section.assumptions') }}</h3>
        <p>{{ tx('An ideal blackbody in thermal equilibrium: it absorbs all light that falls on it and emits only because of its temperature. Real surfaces emit less at some wavelengths than a blackbody does. Every curve and number is calculated exactly from Planck’s law and the exact constants h, c and k; nothing is sampled or measured.') }}</p>
      </section>
    </details>
    <nav class="next card" :aria-label="section('experiment.section.nextSteps')">
      <p>{{ tx('Next, send electrons through two slits, one at a time, and see what pattern they build.') }}</p>
      <span class="nav-links">
        <RouterLink v-if="next" :to="next.path">{{ next.title }}</RouterLink>
        <RouterLink to="/">{{ tx('All modules') }}</RouterLink>
      </span>
    </nav>
  </article>
</template>

<style scoped>
.visible-band { opacity: .18; }
.peak-line { stroke: var(--text-muted); stroke-width: 1.5; stroke-dasharray: 2 3; }
.classical { fill: none; stroke: var(--warn); stroke-width: 2.5; stroke-dasharray: 7 4; }
.classical-label { fill: var(--warn); }
.lab-legend i.classical-key { border-top: 3px dashed var(--warn); }
.lab-legend i.peak-key { border-top: 2px dotted var(--text-muted); }
.small { font-size: .85rem; margin: 0; }
.nav-links { display: inline-flex; flex-wrap: wrap; gap: 16px; }
@media (max-width: 760px) {
  /* The plots are 600 units wide, so on a phone their text needs larger units to stay readable. */
  .lab-plot .tick, .lab-plot .axis-title { font-size: 18px; }
}
</style>
