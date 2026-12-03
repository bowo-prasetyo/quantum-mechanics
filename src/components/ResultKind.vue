<script setup lang="ts">
import { computed } from 'vue'
import type { ResultKind } from '@/experiments/meaning'
import { useLocale } from '@/composables/useLocale'
import type { MessageKey } from '@/i18n/messages'

/**
 * Says what kind of result a view shows (vision principle 13): a simulation is
 * never presented as a measurement. Every experiment page shows at least one.
 */
const props = defineProps<{ kind: ResultKind }>()
const { t } = useLocale()
const LABEL: Record<ResultKind, MessageKey> = {
  published: 'result.kind.published',
  exact: 'result.kind.exact',
  numerical: 'result.kind.numerical',
  simulated: 'result.kind.simulated',
}
const HELP: Record<ResultKind, MessageKey> = {
  published: 'result.kind.publishedHelp',
  exact: 'result.kind.exactHelp',
  numerical: 'result.kind.numericalHelp',
  simulated: 'result.kind.simulatedHelp',
}
const label = computed(() => t(LABEL[props.kind]))
const help = computed(() => t(HELP[props.kind]))
</script>

<template>
  <p class="result-kind" :data-kind="kind">
    <span class="result-label">{{ t('result.kind.label') }}</span>
    <strong>{{ label }}</strong>
    <span class="result-help">{{ help }}</span>
  </p>
</template>

<style scoped>
.result-kind { display:flex; flex-wrap:wrap; align-items:baseline; gap:4px 8px; margin:0 0 10px; padding:6px 10px; border:1px solid var(--border); border-radius:var(--radius-sm); background:var(--surface-2); font-size:.85rem; }
.result-label { color:var(--text-muted); }
.result-help { color:var(--text-muted); }
</style>
