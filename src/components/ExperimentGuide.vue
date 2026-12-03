<script setup lang="ts">
import { useLocale } from '@/composables/useLocale'

/**
 * The investigation guide above Predict: what to keep in mind, a question to
 * think about first, what to try and what to ask afterwards. It never explains
 * a result; explanations belong after the evidence (layout.test.ts). The page
 * passes its four prompts already translated.
 */
defineProps<{ focus: string; prompt: string; action: string; reflect: string }>()
const { t } = useLocale()
</script>

<template>
  <section class="experiment-guide card" aria-labelledby="guide-title">
    <p class="eyebrow">{{ t('app.guide.eyebrow') }}</p>
    <h2 id="guide-title">{{ t('app.guide.title') }}</h2>
    <div class="guidance-grid">
      <div><h3>{{ t('app.guide.keepInMind') }}</h3><p>{{ focus }}</p></div>
      <div><h3>{{ t('app.guide.before') }}</h3><p>{{ prompt }}</p></div>
      <div><h3>{{ t('app.guide.try') }}</h3><p>{{ action }}</p></div>
      <div><h3>{{ t('app.guide.after') }}</h3><p>{{ reflect }}</p></div>
    </div>
  </section>
</template>

<style scoped>
.experiment-guide { display:flex; flex-direction:column; gap:10px; }
.experiment-guide .eyebrow { margin-bottom:0; }
.experiment-guide h2 { margin:0; }
.guidance-grid { display:grid; grid-template-columns:repeat(auto-fit,minmax(min(100%,230px),1fr)); gap:14px; }
.guidance-grid>div { border-left:3px solid var(--accent); padding:2px 0 2px 12px; }
.guidance-grid h3 { margin:0 0 5px; font-size:.92rem; }
.guidance-grid p { margin:0; color:var(--text-muted); }
</style>
