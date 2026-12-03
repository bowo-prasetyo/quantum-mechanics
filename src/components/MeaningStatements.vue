<script setup lang="ts">
import { computed } from 'vue'
import { STATEMENT_KINDS, type MeaningStatement, type StatementKind } from '@/experiments/meaning'
import { useLocale } from '@/composables/useLocale'
import type { MessageKey } from '@/i18n/messages'

/**
 * The Meaning section's statements, grouped by kind in a fixed order:
 * observation, prediction, postulate, interpretation. Each group names its
 * kind in words (never by colour alone) and says what that kind means.
 */
const props = defineProps<{ statements: readonly MeaningStatement[]; translate: (text: string) => string }>()
const { t } = useLocale()
const LABEL: Record<StatementKind, MessageKey> = {
  observation: 'meaning.kind.observation',
  prediction: 'meaning.kind.prediction',
  postulate: 'meaning.kind.postulate',
  interpretation: 'meaning.kind.interpretation',
}
const HELP: Record<StatementKind, MessageKey> = {
  observation: 'meaning.kind.observationHelp',
  prediction: 'meaning.kind.predictionHelp',
  postulate: 'meaning.kind.postulateHelp',
  interpretation: 'meaning.kind.interpretationHelp',
}
const groups = computed(() =>
  STATEMENT_KINDS.map((kind) => ({ kind, items: props.statements.filter((s) => s.kind === kind).map((s) => props.translate(s.text)) })).filter((g) => g.items.length),
)
</script>

<template>
  <div class="meaning-statements" role="list" :aria-label="t('meaning.listLabel')">
    <section v-for="group in groups" :key="group.kind" class="statement-group" :class="group.kind" role="listitem">
      <h3 class="kind">{{ t(LABEL[group.kind]) }}</h3>
      <p class="kind-help">{{ t(HELP[group.kind]) }}</p>
      <ul>
        <li v-for="item in group.items" :key="item">{{ item }}</li>
      </ul>
    </section>
  </div>
</template>

<style scoped>
.meaning-statements { display:grid; grid-template-columns:repeat(auto-fit, minmax(min(100%, 260px), 1fr)); gap:14px; margin-bottom:16px; }
.statement-group { border-left:4px solid var(--border); background:var(--surface-2); border-radius:var(--radius-sm); padding:12px 16px; }
.statement-group ul { margin:0; padding-left:1.1em; }
.kind { margin:0 0 2px; font-size:.8rem; letter-spacing:.06em; text-transform:uppercase; }
.kind-help { margin:0 0 8px; font-size:.82rem; color:var(--text-muted); }
.observation { border-left-style:solid; border-left-color:var(--success); }
.observation .kind { color:var(--success); }
.prediction { border-left-style:solid; border-left-color:var(--accent); }
.prediction .kind { color:var(--accent); }
.postulate { border-left-style:double; border-left-width:6px; border-left-color:var(--violet); }
.postulate .kind { color:var(--violet); }
.interpretation { border-left-style:dashed; border-left-color:var(--warn); }
.interpretation .kind { color:var(--warn); }
</style>
