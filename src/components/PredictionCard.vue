<script setup lang="ts">
import { computed, ref, useId } from 'vue'
import type { EvidenceStatus, PredictionText } from '@/experiments/prediction'
import { useLocale } from '@/composables/useLocale'
import { format } from '@/i18n/messages'
import { formatNumber } from '@/i18n/formatters'

const props = defineProps<{ prediction: PredictionText; evidence: EvidenceStatus; index: number; hint?: string | null }>()
const { t, locale } = useLocale()
const id = useId()
const selected = ref<string | null>(null)
const committed = ref(false)
const stage = computed<'predict' | 'observe' | 'explain'>(() =>
  !committed.value ? 'predict' : props.evidence.kind === 'decided' ? 'explain' : 'observe',
)
const chosen = computed(() => props.prediction.options.find((o) => o.id === selected.value))
const correctOption = computed(() => props.prediction.options.find((o) => o.id === props.prediction.correct))
const wasRight = computed(() => selected.value === props.prediction.correct)
const collecting = computed(() => (props.evidence.kind === 'collecting' ? props.evidence : null))
const evidenceText = computed(() =>
  collecting.value
    ? format(locale.value, 'app.prediction.evidenceCount', { events: formatNumber(collecting.value.events), required: formatNumber(collecting.value.required) })
    : '',
)
function commit() { if (selected.value) committed.value = true }
function retry() { selected.value = null; committed.value = false }
</script>

<template>
  <article class="prediction card" :class="stage" :data-stage="stage" :aria-labelledby="`${id}-q`">
    <ol class="steps" :aria-label="t('app.prediction.progress')">
      <li :class="{ current: stage === 'predict', done: stage !== 'predict' }">{{ t('app.prediction.predict') }}</li>
      <li :class="{ current: stage === 'observe', done: stage === 'explain' }">{{ t('app.prediction.observe') }}</li>
      <li :class="{ current: stage === 'explain' }">{{ t('app.prediction.explain') }}</li>
    </ol>
    <h3 :id="`${id}-q`"><span class="muted">Q{{ index }}.</span> {{ prediction.question }}</h3>
    <form v-if="stage === 'predict'" @submit.prevent="commit">
      <fieldset>
        <legend class="sr-only">{{ t('app.prediction.yourPrediction') }}</legend>
        <label v-for="option in prediction.options" :key="option.id" class="option" :class="{ chosen: selected === option.id }">
          <input v-model="selected" type="radio" :name="id" :value="option.id" />
          <span>{{ option.label }}</span>
        </label>
      </fieldset>
      <button class="btn btn-primary" type="submit" :disabled="!selected">{{ t('app.prediction.lock') }}</button>
    </form>
    <div v-else-if="stage === 'observe'" class="observe">
      <p><strong>{{ t('app.prediction.predictionLabel') }}</strong> {{ chosen?.label }}</p>
      <p class="task"><span class="pill">{{ t('app.prediction.nowTest') }}</span> {{ prediction.task }}</p>
      <div v-if="collecting" class="evidence" role="status">
        <label class="evidence-label" :for="`${id}-evidence`">{{ t('app.prediction.evidenceLabel') }}</label>
        <progress :id="`${id}-evidence`" :value="collecting.events" :max="collecting.required"></progress>
        <p class="evidence-count">{{ evidenceText }}</p>
        <p class="not-decided">{{ t('app.prediction.notDecided') }}</p>
      </div>
      <p v-if="hint" class="hint" role="status">{{ hint }}</p>
    </div>
    <div v-else class="explain" aria-live="polite">
      <p class="verdict" :class="wasRight ? 'right' : 'wrong'">
        <span aria-hidden="true">{{ wasRight ? '✓' : '≠' }}</span>
        {{ wasRight ? t('app.prediction.matches') : t('app.prediction.differs') }}
      </p>
      <p v-if="!wasRight"><strong>{{ t('app.prediction.youPredicted') }}</strong> {{ chosen?.label }}</p>
      <p><strong>{{ t('app.prediction.observed') }}</strong> {{ correctOption?.label }}</p>
      <p v-if="evidence.kind === 'decided' && evidence.random" class="sample-note">{{ t('app.prediction.sampleNote') }}</p>
      <p>{{ prediction.explanation }}</p>
      <button class="btn" type="button" @click="retry">{{ t('app.prediction.again') }}</button>
    </div>
  </article>
</template>

<style scoped>
.prediction { display:flex; flex-direction:column; gap:4px; }
.steps { display:flex; flex-wrap:wrap; gap:6px; list-style:none; margin:0 0 8px; padding:0; font-size:.75rem; font-weight:700; letter-spacing:.04em; text-transform:uppercase; }
.steps li { padding:2px 8px; border-radius:999px; background:var(--surface-2); color:var(--text-muted); }
.steps li.current { background:var(--accent); color:var(--on-accent); }
.steps li.done { background:var(--accent-soft); color:var(--accent); }
h3 { font-size:1rem; font-weight:650; }
fieldset { border:0; margin:0 0 12px; padding:0; display:grid; gap:6px; }
.option { display:flex; align-items:flex-start; gap:10px; padding:8px 10px; border:1px solid var(--border); border-radius:var(--radius-sm); cursor:pointer; }
.option.chosen { border-color:var(--accent); background:var(--accent-soft); }
.option input { margin-top:4px; accent-color:var(--accent); }
.pill { display:inline-block; padding:1px 8px; margin-right:4px; border-radius:999px; background:var(--warn-soft); color:var(--warn); font-size:.78rem; font-weight:700; }
.evidence { display:grid; gap:4px; padding:10px 12px; border:1px dashed var(--border); border-radius:var(--radius-sm); }
.evidence-label { font-size:.8rem; font-weight:700; color:var(--text-muted); }
.evidence progress { width:100%; height:10px; accent-color:var(--accent); }
.evidence-count { margin:0; font-variant-numeric:tabular-nums; font-size:.9rem; }
.not-decided { margin:0; font-size:.88rem; color:var(--text-muted); }
.hint { border-left:3px solid var(--warn); background:var(--warn-soft); border-radius:var(--radius-sm); padding:8px 12px; font-size:.92rem; }
.verdict { font-weight:700; }
.verdict.right { color:var(--success); }
.verdict.wrong { color:var(--warn); }
.sample-note { font-size:.9rem; color:var(--text-muted); }
.explain .btn { align-self:flex-start; }
</style>
