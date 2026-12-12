<script setup lang="ts">
import LanguageSwitcher from '@/components/LanguageSwitcher.vue'
import LevelSwitcher from '@/components/LevelSwitcher.vue'
import ThemeSwitcher from '@/components/ThemeSwitcher.vue'
import ExperimentNavigation from '@/components/ExperimentNavigation.vue'
import { useLocale } from '@/composables/useLocale'
import { format } from '@/i18n/messages'
import { INSTRUMENTS, SISTER_APPS, instrumentsUrl, sisterAppUrl } from '@/family'

const { t, locale } = useLocale()
// The symbol in its simplified favicon form, drawn for 16–32 px (docs/brand/BRAND_IDENTITY.md).
// The name stays text, so it follows the theme and is read by screen readers.
const mark = `${import.meta.env.BASE_URL}favicon.svg`
</script>

<template>
  <header class="app-header">
    <div class="container header-inner">
      <RouterLink to="/" class="brand" :aria-label="t('app.brand.homeLabel')">
        <img :src="mark" alt="" width="32" height="32" />
        <span class="brand-name">Quantica</span>
      </RouterLink>
      <nav class="header-tools" :aria-label="t('app.navigation.main')">
        <LevelSwitcher />
        <ThemeSwitcher />
        <LanguageSwitcher />
      </nav>
    </div>
  </header>
  <ExperimentNavigation />
  <main>
    <RouterView />
  </main>
  <footer class="app-footer">
    <div class="container muted">
      Quantica · {{ t('app.footer.tagline') }} · MIT License
      <span class="sister-apps">
        · {{ t('app.footer.sisters') }}
        <a :href="sisterAppUrl('physica', locale)">{{ format(locale, 'app.footer.physica', { name: SISTER_APPS.physica.name }) }}</a>
        ·
        <a :href="sisterAppUrl('glassQubit', locale)">{{ format(locale, 'app.footer.glassQubit', { name: SISTER_APPS.glassQubit.name }) }}</a>
      </span>
      <span class="instruments">
        ·
        <a :href="instrumentsUrl(locale)">
          <svg class="instruments-mark" viewBox="0 0 24 24" width="14" height="14" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2" /><path d="M12 12 17 6.5" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" /><circle cx="12" cy="12" r="2" fill="currentColor" /></svg>{{ format(locale, 'app.footer.instruments', { name: INSTRUMENTS.name }) }}</a>
      </span>
    </div>
  </footer>
</template>

<style scoped>
.app-header { position: sticky; top: 0; z-index: 10; background: color-mix(in srgb, var(--bg) 88%, transparent); backdrop-filter: blur(8px); border-bottom: 1px solid var(--border); }
.header-inner { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 8px 16px; min-height: 60px; padding-top: 8px; padding-bottom: 8px; }
.brand { display: inline-flex; align-items: center; gap: 10px; text-decoration: none; flex: 0 0 auto; color: var(--text); }
.brand img { display: block; width: 32px; height: 32px; }
.brand-name { font-size: 1.05rem; font-weight: 750; letter-spacing: -0.01em; }
.header-tools { display: flex; min-width: 0; max-width: 100%; align-items: center; flex-wrap: wrap; justify-content: flex-end; gap: 16px; }
.app-footer { border-top: 1px solid var(--border); padding: 20px 0; font-size: 0.85rem; }
.instruments a { white-space: nowrap; }
.instruments-mark { display: inline-block; vertical-align: -0.15em; margin-right: 0.3em; }
@media (max-width: 480px) {
  .header-tools { gap: 8px; }
  .brand-name { font-size: 0.95rem; }
}
</style>
