<script setup lang="ts">
import { computed } from 'vue'
import { LEVELS } from '@/levels'
import { useLocale } from '@/composables/useLocale'
import { getLocalizedModules } from '@/i18n/home-catalog'
import { format } from '@/i18n/messages'
import { formatNumber } from '@/i18n/formatters'

const { locale, t } = useLocale()
const modules = computed(() => getLocalizedModules(locale.value))
const availableCount = computed(() => modules.value.reduce((count, module) => count + module.experiments.filter((experiment) => experiment.path).length, 0))
const levelKeys = { beginner: 'app.level.beginner', intermediate: 'app.level.intermediate', advanced: 'app.level.advanced' } as const
const audienceKeys = { beginner: 'app.level.beginnerDetails', intermediate: 'app.level.intermediateDetails', advanced: 'app.level.advancedDetails' } as const
const method = [
  ['home.phenomenon', 'home.phenomenonDescription'],
  ['home.predict', 'home.predictDescription'],
  ['home.experiment', 'home.experimentDescription'],
  ['home.mathematics', 'home.mathematicsDescription'],
  ['home.meaning', 'home.meaningDescription'],
] as const
</script>

<template>
  <div class="home container">
    <section class="hero">
      <p class="eyebrow">{{ t('home.eyebrow') }}</p>
      <h1>{{ t('home.title') }}</h1>
      <p class="lead">{{ t('home.lead') }}</p>
      <ol class="method" :aria-label="t('home.methodLabel')">
        <li v-for="[title, description] in method" :key="title"><strong>{{ t(title) }}</strong><span>{{ t(description) }}</span></li>
      </ol>
    </section>

    <section id="experiments" class="explore" aria-labelledby="experiments-title">
      <div class="section-heading">
        <p class="eyebrow">{{ t('home.learnByDoing') }}</p>
        <h2 id="experiments-title">{{ t('home.explore') }}</h2>
        <p class="muted">{{ availableCount ? format(locale, 'home.experimentsCount', { count: formatNumber(availableCount) }) : t('home.noneYet') }}</p>
      </div>
      <div class="modules">
        <article v-for="module in modules" :key="module.number" class="module-card card">
          <div class="module-heading">
            <span class="module-number">{{ formatNumber(module.number) }}</span>
            <h3>{{ module.title }}</h3>
          </div>
          <p class="module-role">{{ module.role }}</p>
          <ul class="experiments">
            <li v-for="experiment in module.experiments" :key="experiment.id">
              <RouterLink v-if="experiment.path" :to="experiment.path" class="experiment-link">
                <span class="experiment-title">{{ experiment.title }}</span>
                <span class="experiment-summary">{{ experiment.summary }}</span>
                <span class="experiment-arrow" aria-hidden="true">→</span>
              </RouterLink>
              <div v-else class="planned-experiment">
                <span class="experiment-title">{{ experiment.title }} <span class="planned-badge">{{ t('home.planned') }}</span></span>
                <span class="experiment-summary">{{ experiment.summary }}</span>
              </div>
            </li>
          </ul>
        </article>
      </div>
    </section>

    <section class="levels-section" aria-labelledby="levels-title">
      <div>
        <p class="eyebrow">{{ t('home.depth') }}</p>
        <h2 id="levels-title">{{ t('home.levelsTitle') }}</h2>
        <p class="muted levels-intro">{{ t('home.levelsIntro') }}</p>
      </div>
      <div class="levels">
        <article v-for="level in LEVELS" :key="level" class="level-card card">
          <h3>{{ t(levelKeys[level]) }}</h3>
          <p>{{ t(audienceKeys[level]) }}</p>
        </article>
      </div>
    </section>
  </div>
</template>

<style scoped>
.home { display:flex; flex-direction:column; gap:48px; padding-top:36px; padding-bottom:56px; }
.hero { padding:8px 0 4px; }
.hero h1 { max-width:20ch; margin-bottom:12px; font-size:clamp(2.1rem,5vw,3.2rem); letter-spacing:-.035em; }
.method { display:grid; grid-template-columns:repeat(5,minmax(0,1fr)); gap:12px; margin:28px 0 0; padding:0; list-style:none; }
.method li { display:grid; gap:3px; padding:12px 14px; border-left:3px solid var(--accent); background:var(--surface); }
.method strong { font-size:.92rem; }
.method span { color:var(--text-muted); font-size:.84rem; }
.section-heading { margin-bottom:18px; }
.section-heading h2,.levels-section h2 { margin-bottom:6px; }
.section-heading p:last-child { margin-bottom:0; }
.modules { display:grid; grid-template-columns:repeat(auto-fit,minmax(min(100%,310px),1fr)); gap:14px; }
.module-card { padding:18px; }
.module-heading { display:flex; align-items:center; gap:12px; margin-bottom:12px; }
.module-number { display:grid; place-items:center; flex:0 0 40px; height:40px; border-radius:10px; background:var(--accent-soft); color:var(--accent); font-size:.9rem; font-weight:750; }
.module-role { margin:-4px 0 12px; color:var(--text-muted); font-size:.88rem; }
.module-heading h3 { margin:0; }
.experiments { display:grid; gap:8px; margin:0; padding:0; list-style:none; }
.experiment-link,.planned-experiment { position:relative; display:grid; gap:3px; padding:11px 32px 11px 12px; border:1px solid var(--border); border-radius:var(--radius-sm); text-decoration:none; }
.experiment-link { color:var(--text); background:var(--surface); }
.experiment-link:hover { border-color:var(--accent); background:var(--accent-soft); }
.experiment-title { font-weight:700; }
.experiment-summary { color:var(--text-muted); font-size:.84rem; line-height:1.4; }
.experiment-arrow { position:absolute; top:50%; right:12px; transform:translateY(-50%); color:var(--accent); font-size:1.1rem; }
.planned-experiment { padding-right:12px; background:var(--surface-2); color:var(--text-muted); }
.planned-badge { display:inline-block; margin-left:4px; padding:1px 6px; border-radius:999px; background:var(--surface); border:1px solid var(--border); color:var(--text-muted); font-size:.68rem; vertical-align:2px; }
.levels-section { display:grid; gap:16px; }
.levels-intro { max-width:75ch; margin:0; }
.levels { display:grid; grid-template-columns:repeat(auto-fit,minmax(min(100%,220px),1fr)); gap:12px; }
.level-card { padding:16px 18px; }
.level-card h3 { margin-bottom:3px; }
.level-card p { margin:0; }
@media(max-width:900px) { .method { grid-template-columns:repeat(2,minmax(0,1fr)); } }
@media(max-width:620px) { .home { gap:36px; padding-top:26px; } .method { grid-template-columns:1fr; gap:7px; margin-top:20px; } .method li { grid-template-columns:110px 1fr; align-items:baseline; } }
</style>
