<script setup lang="ts">
import { computed, ref, shallowRef, useId } from 'vue'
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
import { fixed, formatNumber, texNumber } from '@/i18n/formatters'
import { getLocalizedExperiment } from '@/i18n/home-catalog'
import { translate } from '@/i18n/messages'
import { atLeast, isLevel } from '@/levels'
import { IMPLEMENTED_EXPERIMENTS } from '@/modules'
import { binomialStandardError, createRandom, eventsToDistinguish, freshSeed, isSeed } from '@/physics'
import { localizeSternGerlachText } from './copy'
import { MEANING } from './meaning'
import { SISTER_APPS, glassQubitLessonUrl } from '@/family'
import {
  ANGLE, DEFAULTS, SETUPS, fractionReachingScreen, isSetup, magnets, probabilityUpOnScreen, sameApparatus, screenAxis, sendAtoms, type AtomRun, type Setup,
} from './model'
import { PREDICTIONS, predictionsAt } from './predictions'
import { modelMayShow, openPredictions } from '@/experiments/prediction'

/**
 * The Stern–Gerlach experiment: spin-½ atoms through one, two or three
 * magnets, each outcome drawn from the Born probabilities by a seeded
 * generator (model.ts, src/physics/spin.ts).
 */
const EXPERIMENT = IMPLEMENTED_EXPERIMENTS.find((experiment) => experiment.id === 'stern-gerlach')!
const route = useRoute()
const level = useLevel()
const { locale } = useLocale()
const id = useId()
const tx = (value: string) => localizeSternGerlachText(value, locale.value)
/** A translated sentence with {name} slots, filled with values already formatted for the learner’s language. */
const txf = (template: string, values: Record<string, string>) => tx(template).replace(/\{(\w+)\}/g, (_, key: string) => values[key] ?? `{${key}}`)
// The sister app's lesson where the spin's two levels continue as a qubit (docs/product/FAMILY.md)
const blochLessonUrl = computed(() => glassQubitLessonUrl('bloch-sphere', locale.value))

const setup = ref<Setup>(isSetup(route.query.setup) ? route.query.setup : DEFAULTS.setup)
const angle = ref(snapToRange(route.query.angle, ANGLE, DEFAULTS.angle))
const readSeed = (value: unknown): number | null => (typeof value === 'string' && /^\d+$/.test(value) && isSeed(Number(value)) ? Number(value) : null)
const seed = ref(readSeed(route.query.seed) ?? freshSeed())
if (isLevel(route.query.level)) level.value = route.query.level

// One generator per seed: the same seed and the same presses replay the same atoms.
let random = createRandom(seed.value)
const runs = shallowRef<AtomRun[]>([])
function startAgain(next: number): void {
  seed.value = next
  random = createRandom(next)
  runs.value = []
}
useQuerySync({
  sources: [setup, angle, seed, level],
  write: () => ({ level: level.value, setup: setup.value, angle: queryNumber(angle.value), seed: String(seed.value) }),
  read: (query) => {
    if (isLevel(query.level)) level.value = query.level
    if (isSetup(query.setup)) setup.value = query.setup
    angle.value = snapToRange(query.angle, ANGLE, angle.value)
    const next = readSeed(query.seed)
    if (next !== null && next !== seed.value) startAgain(next)
  },
})

function send(count: number): void {
  runs.value = [...runs.value, sendAtoms(setup.value, angle.value, count, random)]
}

const predictions = computed(() => localizePredictions('stern-gerlach', PREDICTIONS, locale.value).filter((prediction) => atLeast(level.value, prediction.minLevel)))
const evidence = computed(() => Object.fromEntries(PREDICTIONS.map((prediction) => [prediction.id, prediction.evidence(runs.value)])))
const hints = computed(() => Object.fromEntries(PREDICTIONS.map((prediction) => {
  const hint = prediction.hint?.(runs.value) ?? null
  return [prediction.id, hint === null ? null : tx(hint)]
})))
const intermediate = computed(() => atLeast(level.value, 'intermediate'))
const advanced = computed(() => atLeast(level.value, 'advanced'))

// What the learner sees: the atoms sent with the apparatus as it is now.
const apparatus = computed(() => ({ setup: setup.value, angle: angle.value }))
const here = computed(() => runs.value.filter((run) => sameApparatus(run, apparatus.value)))
const hits = computed(() => here.value.flatMap((run) => run.hits))
const sent = computed(() => here.value.reduce((sum, run) => sum + run.sent, 0))
const blocked = computed(() => here.value.reduce((sum, run) => sum + run.blocked, 0))
const atoms = computed(() => hits.value.length)
const ups = computed(() => hits.value.filter((hit) => hit.outcome === 0).length)
const fraction = computed(() => (atoms.value ? ups.value / atoms.value : null))
const total = computed(() => runs.value.reduce((sum, run) => sum + run.hits.length, 0))
const model = computed(() => probabilityUpOnScreen(setup.value, angle.value))
const reaching = computed(() => fractionReachingScreen(setup.value, angle.value))
const spread = computed(() => (atoms.value ? binomialStandardError(model.value, atoms.value) : null))
const toTellFromHalf = computed(() => (Math.abs(model.value - 0.5) < 1e-9 ? null : eventsToDistinguish(model.value, 0.5)))
// Model values wait for the evidence: hidden while a prediction about this apparatus is open.
const open = computed(() => openPredictions(PREDICTIONS, runs.value, level.value))
const modelShown = computed(() => modelMayShow(open.value, predictionsAt(apparatus.value)))
const lastAxis = computed(() => screenAxis(setup.value, angle.value))

// The apparatus diagram: oven, magnets and blocks along the beam, then the screen.
const stages = computed(() => magnets(setup.value, angle.value))
const magnetX = (index: number) => 120 + index * (360 / stages.value.length)
const axisName = (degrees: number) => (degrees === 0 ? 'z' : degrees === 90 ? 'x' : `${formatNumber(degrees)}°`)
const setupLabels = computed<Record<Setup, string>>(() => ({ one: tx('One magnet'), two: tx('Two magnets'), three: tx('Three magnets') }))
const apparatusLabel = computed(() => {
  if (setup.value === 'one') return tx('Atoms from an oven pass through one magnet along z and land on a screen.')
  if (setup.value === 'two') return txf('Atoms from an oven pass through a magnet along z, whose lower beam is blocked, then through a magnet turned to {angle}°, and land on a screen.', { angle: formatNumber(angle.value) })
  return txf('Atoms from an oven pass through a magnet along z and a magnet turned to {angle}°, each with its lower beam blocked, then through a magnet along z, and land on a screen.', { angle: formatNumber(angle.value) })
})

// The screen: the latest hits, up along the last magnet’s axis at the top.
const SHOWN = 600
const shown = computed(() => hits.value.slice(-SHOWN))
// The newest atom is drawn in the brand's amber, the one point to watch.
const newest = computed(() => shown.value.at(-1) ?? null)
const SCALE = 82
const screenX = (x: number) => 130 + SCALE * x
const screenY = (y: number) => 130 - SCALE * y
const screenLabel = computed(() => {
  if (!atoms.value || !newest.value) return tx('Screen: no atoms have arrived yet with this apparatus')
  const counts = { atoms: formatNumber(atoms.value), up: formatNumber(ups.value), down: formatNumber(atoms.value - ups.value) }
  return newest.value.outcome === 0
    ? txf('Screen after {atoms} atoms: {up} in the upper spot and {down} in the lower spot, none in between. The newest atom, ringed in amber, is in the upper spot', counts)
    : txf('Screen after {atoms} atoms: {up} in the upper spot and {down} in the lower spot, none in between. The newest atom, ringed in amber, is in the lower spot', counts)
})

const title = computed(() => getLocalizedExperiment(EXPERIMENT, locale.value).title)
const next = computed(() => nextExperiment(EXPERIMENT.path, locale.value))
const seedText = computed(() => formatNumber(seed.value, { useGrouping: false }))
const section = (key: Parameters<typeof translate>[1]) => translate(locale.value, key)
const halfAngle = computed(() => angle.value / 2)
</script>

<template>
  <article class="lesson container sg-lab">
    <header class="lesson-head">
      <p class="eyebrow">{{ experimentEyebrow(EXPERIMENT.path, locale) }}</p>
      <h1>{{ title }}</h1>
      <p class="lead">{{ tx('Send silver atoms, one at a time, through magnets that sort them by their spin. Predict how many spots appear and how atoms already sorted along one axis behave along another, then send enough atoms to find out.') }}</p>
    </header>
    <ShareExperiment />
    <ExperimentGuide
      :focus="tx('A spin measured along any axis gives one of only two results, and one measurement can wipe out the result of another.')"
      :prompt="tx('If a compass needle can point any way, why should a tiny magnet like an atom be any different?')"
      :action="tx('Lock in a prediction, choose the magnets and the turned magnet’s angle, and send atoms in batches. Watch the screen and the fraction in the upper spot.')"
      :reflect="tx('What does the third magnet’s result say about whether the first magnet’s answer was still there?')"
    />
    <section aria-labelledby="predict-title">
      <h2 id="predict-title"><span class="step-no">1</span> {{ section('experiment.section.predict') }}</h2>
      <p class="muted">{{ tx('Commit to an answer first. Each atom’s outcome is random, so each explanation unlocks only when enough atoms have reached the screen to tell the options apart.') }}</p>
      <div class="prediction-grid">
        <PredictionCard v-for="(prediction, i) in predictions" :key="prediction.id" :prediction="prediction" :evidence="evidence[prediction.id] ?? { kind: 'none' }" :hint="hints[prediction.id]" :index="i + 1" />
      </div>
    </section>
    <section aria-labelledby="experiment-title">
      <h2 id="experiment-title"><span class="step-no">2</span> {{ section('experiment.section.experiment') }}</h2>
      <ResultKind kind="simulated" />
      <div class="experiment-grid">
        <div class="card results">
          <strong>{{ tx('The apparatus') }}</strong>
          <svg class="apparatus" viewBox="0 0 600 134" role="img" :aria-label="apparatusLabel">
            <rect class="oven" x="12" y="45" width="56" height="40" rx="6" />
            <text class="part-label" x="40" y="104" text-anchor="middle">{{ tx('Oven') }}</text>
            <line class="beam" x1="68" y1="65" :x2="magnetX(0) - 30" y2="65" />
            <g v-for="(magnet, i) in stages" :key="i">
              <rect class="magnet" :x="magnetX(i) - 30" y="40" width="60" height="50" rx="5" />
              <text class="magnet-axis" :x="magnetX(i)" y="72" text-anchor="middle">{{ axisName(magnet.axis) }}</text>
              <template v-if="i < stages.length - 1">
                <line class="beam" :x1="magnetX(i) + 30" y1="62" :x2="magnetX(i + 1) - 30" y2="65" />
                <line class="beam" :x1="magnetX(i) + 30" y1="68" :x2="magnetX(i) + 52" y2="84" />
                <rect class="block" :x="magnetX(i) + 52" y="78" width="7" height="14" rx="1" />
              </template>
              <template v-else>
                <line class="beam" :x1="magnetX(i) + 30" y1="62" x2="560" y2="30" />
                <line class="beam" :x1="magnetX(i) + 30" y1="68" x2="560" y2="100" />
              </template>
            </g>
            <rect class="screen-edge" x="560" y="14" width="10" height="102" rx="2" />
            <text class="part-label" x="560" y="129" text-anchor="middle">{{ tx('Screen') }}</text>
          </svg>
          <p class="small muted">{{ tx('Each magnet is labelled with its axis. A block stops the lower beam of every magnet but the last.') }}</p>
          <div class="screen-row">
            <svg class="screen" viewBox="0 0 260 260" role="img" :aria-label="screenLabel">
              <rect class="screen-face" x="4" y="4" width="252" height="252" rx="8" />
              <line class="centre" x1="12" y1="130" x2="248" y2="130" />
              <circle v-for="(hit, i) in shown" :key="i" class="hit" :class="hit.outcome === 0 ? 'up' : 'down'" :cx="screenX(hit.x)" :cy="screenY(hit.y)" r="2.6" />
              <g v-if="newest" class="newest">
                <circle class="newest-ring" :cx="screenX(newest.x)" :cy="screenY(newest.y)" r="8" />
                <circle class="newest-detection" :cx="screenX(newest.x)" :cy="screenY(newest.y)" r="4" />
              </g>
              <text class="tick" x="250" y="26" text-anchor="end">{{ tx('up') }}</text>
              <text class="tick" x="250" y="246" text-anchor="end">{{ tx('down') }}</text>
            </svg>
            <div class="screen-note">
              <p class="small muted">{{ txf('Up and down are along the last magnet’s axis, {axis}. The screen shows the latest {count} atoms.', { axis: axisName(lastAxis), count: formatNumber(SHOWN) }) }}</p>
              <p v-if="newest" class="lab-legend"><span><i class="newest"></i>{{ tx('Newest atom') }}</span></p>
            </div>
          </div>
          <div class="readouts" aria-live="polite">
            <div><span>{{ tx('Atoms on the screen with this apparatus') }}</span><strong>{{ formatNumber(atoms) }}</strong></div>
            <div><span>{{ tx('In the upper spot') }}</span><strong>{{ formatNumber(ups) }}</strong></div>
            <div><span>{{ tx('Fraction in the upper spot') }}</span><strong>{{ fraction === null ? '—' : fixed(fraction, 3) }}</strong></div>
            <div><span>{{ tx('Atoms sent, and stopped by a block') }}</span><strong>{{ formatNumber(sent) }}, {{ formatNumber(blocked) }}</strong></div>
            <template v-if="intermediate">
              <div><span>{{ tx('Model probability of up on the screen') }}</span><strong>{{ modelShown ? fixed(model, 3) : '—' }}</strong></div>
              <div><span>{{ tx('Expected spread, σ = √(P(1 − P)/N)') }}</span><strong>{{ spread === null || !modelShown ? '—' : fixed(spread, 3) }}</strong></div>
            </template>
            <template v-if="advanced">
              <div><span>{{ tx('Model fraction of atoms reaching the screen') }}</span><strong>{{ fixed(reaching, 3) }}</strong></div>
              <div><span>{{ tx('Atoms needed to tell this probability from ½') }}</span><strong>{{ toTellFromHalf === null || !modelShown ? '—' : formatNumber(toTellFromHalf) }}</strong></div>
            </template>
            <div class="wide"><span>{{ tx('Atoms on the screen with every apparatus') }}</span><strong>{{ formatNumber(total) }}</strong></div>
          </div>
          <p v-if="intermediate && !modelShown" class="small muted">{{ section('experiment.modelWaits') }}</p>
        </div>
        <aside class="card controls">
          <strong :id="`${id}-magnets`">{{ tx('Magnets') }}</strong>
          <div class="toggle-group" role="group" :aria-labelledby="`${id}-magnets`">
            <button v-for="option in SETUPS" :key="option" type="button" class="btn btn-small" :aria-pressed="setup === option" @click="setup = option">{{ setupLabels[option] }}</button>
          </div>
          <label class="control-label" :for="`${id}-angle`">
            <span>{{ setup === 'three' ? tx('Middle magnet’s angle from z') : tx('Second magnet’s angle from z') }}</span>
            <strong>{{ formatNumber(angle) }}°</strong>
          </label>
          <input :id="`${id}-angle`" v-model.number="angle" type="range" v-bind="ANGLE" :disabled="setup === 'one'" />
          <p v-if="setup === 'one'" class="small muted">{{ tx('With one magnet there is no turned magnet: the angle applies to two or three magnets.') }}</p>
          <div class="run-buttons">
            <button class="btn btn-primary" type="button" @click="send(1)">{{ tx('Send 1 atom') }}</button>
            <button class="btn btn-primary" type="button" @click="send(10)">{{ tx('Send 10 atoms') }}</button>
            <button class="btn btn-primary" type="button" @click="send(100)">{{ tx('Send 100 atoms') }}</button>
          </div>
          <button class="btn" type="button" @click="startAgain(freshSeed())">{{ tx('Start again with a new random seed') }}</button>
          <p class="small muted"><span>{{ tx('Random seed') }}</span> <strong class="seed">{{ seedText }}</strong></p>
          <p class="small muted">{{ tx('The same seed and the same presses give the same atoms. A shared link carries the seed, so a class can replay one sample together.') }}</p>
        </aside>
      </div>
    </section>
    <details class="lesson-disclosure">
      <summary>{{ section('experiment.section.mathematicsDisclosure') }}</summary>
      <section aria-labelledby="maths-title" class="card prose">
        <h2 id="maths-title"><span class="step-no">3</span> {{ section('experiment.section.mathematics') }}</h2>
        <h3>{{ tx('Two outcomes, and their probabilities') }}</h3>
        <p>{{ tx('Along any axis, the spin is found up or down, never anything in between. For an atom found up along z and then sent into a magnet turned by θ, the probability of up is:') }}</p>
        <MathFormula display :tex="`P(\\uparrow_\\theta) = \\cos^2\\frac{\\theta}{2} = \\cos^2 ${texNumber(halfAngle, 1)}^\\circ = ${texNumber(probabilityUpOnScreen('two', angle), 3)}`" />
        <p>{{ tx('The fraction in the upper spot approaches this probability as more atoms arrive; its typical gap from it shrinks as 1/√N.') }}</p>
        <template v-if="intermediate">
          <h3>{{ tx('States along an axis') }}</h3>
          <p>{{ tx('Up and down along z form a basis. Up along an axis at θ from z is a superposition of them, and the Born rule turns its amplitudes into probabilities:') }}</p>
          <MathFormula display tex="|{\uparrow_\theta}\rangle = \cos\tfrac{\theta}{2}\,|{\uparrow}\rangle + \sin\tfrac{\theta}{2}\,|{\downarrow}\rangle, \qquad P(\uparrow_\theta) = |\langle{\uparrow_\theta}|{\uparrow}\rangle|^2 = \cos^2\tfrac{\theta}{2}" />
          <p>{{ tx('After the measurement, an atom in the upper beam is in the state up along that magnet’s axis. That is why three magnets along z, x and z give ½: up along x has equal amplitudes for up and down along z.') }}</p>
          <MathFormula display tex="|{\uparrow_x}\rangle = \tfrac{1}{\sqrt{2}}\left(|{\uparrow}\rangle + |{\downarrow}\rangle\right), \qquad |\langle{\uparrow}|{\uparrow_x}\rangle|^2 = \tfrac{1}{2}" />
        </template>
        <template v-if="advanced">
          <h3>{{ tx('The spin operator and the half angle') }}</h3>
          <p>{{ tx('The spin component along the axis is an operator whose eigenvalues, ±ħ/2, are the only possible results. Its average over many atoms is the classical component:') }}</p>
          <MathFormula display tex="\hat S_\theta = \frac{\hbar}{2}\left(\cos\theta\,\sigma_z + \sin\theta\,\sigma_x\right), \qquad \hat S_\theta|{\uparrow_\theta}\rangle = +\frac{\hbar}{2}|{\uparrow_\theta}\rangle, \qquad \langle{\uparrow}|\hat S_\theta|{\uparrow}\rangle = \frac{\hbar}{2}\cos\theta" />
          <p>{{ tx('Turning the apparatus by θ turns the state by exp(−iθσ_y/2). A full turn multiplies the state by −1, a global phase that changes no probability:') }}</p>
          <MathFormula display tex="e^{-i\theta\sigma_y/2} = \begin{pmatrix} \cos\frac{\theta}{2} & -\sin\frac{\theta}{2} \\ \sin\frac{\theta}{2} & \cos\frac{\theta}{2} \end{pmatrix}, \qquad e^{-i\pi\sigma_y} = -I" />
          <p>{{ tx('Each statistical card waits for the fewest atoms N from which the observed fraction k/N lands nearer the true probability p than every other option q in at least 95 % of samples, whichever option is true, at N and at every larger number, and never for fewer than 20. The binomial distribution gives that chance exactly:') }}</p>
          <MathFormula display tex="\sum_{k:\,|k/N - p| \,<\, |k/N - q|} \binom{N}{k}\, p^{k} (1-p)^{N-k} \;\ge\; 0.95" />
        </template>
      </section>
    </details>
    <details class="lesson-disclosure">
      <summary>{{ section('experiment.section.meaningDisclosure') }}</summary>
      <section aria-labelledby="meaning-title" class="card prose">
        <h2 id="meaning-title"><span class="step-no">4</span> {{ section('experiment.section.meaning') }}</h2>
        <MeaningStatements :statements="MEANING" :translate="tx" />
        <h3 id="assumptions-title">{{ section('experiment.section.assumptions') }}</h3>
        <p>{{ tx('Each atom is treated as a spin ½ whose only effect on its path is the push of each magnet: up or down along that magnet’s axis, by the same amount. The magnets are perfect, the blocks stop every atom in the lower beam, and nothing is lost on the way. The oven’s atoms are unpolarised. The spots’ size stands for the beam’s width and is not computed. Outcomes are drawn by a seeded pseudo-random generator from the Born-rule probabilities; they are simulated, not measured.') }}</p>
        <h3>{{ tx('Beyond this module: the spin as a qubit') }}</h3>
        <p>{{ tx('A spin ½ gives one of two results along any axis, so it is a two-level system, as a qubit is. The probability of up along an axis at angle θ to the spin is cos²(θ/2), just as a qubit’s probability of 0 is cos²(θ/2) when its Bloch vector is θ from the north pole. Quantum computing is not part of Quantica’s subject, but its sister app reads the Bloch sphere with a single qubit:') }}</p>
        <ul class="bridge-links">
          <li><a :href="blochLessonUrl">{{ txf('{name} · Reading the Bloch sphere', { name: SISTER_APPS.glassQubit.name }) }}</a></li>
        </ul>
      </section>
    </details>
    <nav class="next card" :aria-label="section('experiment.section.nextSteps')">
      <p>{{ tx('Next, measure pairs of particles at angles you choose, and test whether answers fixed in advance can explain how their results agree.') }}</p>
      <span class="nav-links">
        <RouterLink v-if="next" :to="next.path">{{ next.title }}</RouterLink>
        <RouterLink to="/">{{ tx('All modules') }}</RouterLink>
      </span>
    </nav>
  </article>
</template>

<style scoped>
.experiment-grid { display: grid; grid-template-columns: minmax(0, 1.65fr) minmax(230px, .75fr); gap: 16px; align-items: start; }
.apparatus { display: block; width: 100%; margin-top: 8px; }
.oven { fill: var(--warn); opacity: .75; }
.magnet { fill: var(--accent-soft); stroke: var(--accent); stroke-width: 2; }
.magnet-axis { fill: var(--text); font-size: 19px; font-weight: 700; }
.beam { stroke: var(--text-muted); stroke-width: 2; stroke-dasharray: 5 3; }
.block { fill: var(--text); }
.screen-edge { fill: var(--border-strong); }
.part-label { fill: var(--text-muted); font-size: 15px; }
.screen-row { display: grid; grid-template-columns: minmax(0, 260px) minmax(0, 1fr); gap: 14px; align-items: center; margin-top: 10px; }
.screen { display: block; width: 100%; max-width: 260px; }
.screen-face { fill: var(--surface-2); stroke: var(--border-strong); }
.centre { stroke: var(--border); stroke-dasharray: 3 4; }
.hit.up { fill: var(--accent); }
.hit.down { fill: var(--teal); }
.tick { fill: var(--text-muted); font-size: 13px; }
.readouts { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; margin: 14px 0 0; }
.readouts div { padding: 10px; border-radius: 8px; background: var(--surface-2); }
.readouts .wide { grid-column: 1 / -1; }
.readouts span, .readouts strong { display: block; }
.readouts span { color: var(--text-muted); font-size: .78rem; }
.readouts strong { margin-top: 4px; font-variant-numeric: tabular-nums; }
.controls { display: grid; gap: 10px; }
.control-label { display: flex; justify-content: space-between; gap: 8px; font-size: .86rem; }
.control-label strong { font-variant-numeric: tabular-nums; white-space: nowrap; }
.controls input[type=range] { width: 100%; accent-color: var(--accent); }
.run-buttons { display: grid; gap: 8px; }
.seed { font-variant-numeric: tabular-nums; }
.small { font-size: .85rem; margin: 0; }
.nav-links { display: inline-flex; flex-wrap: wrap; gap: 16px; }
@media (max-width: 760px) {
  .experiment-grid { grid-template-columns: 1fr; }
  .screen-row { grid-template-columns: 1fr; }
}
</style>
